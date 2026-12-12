"""
表数据缓存服务。

对应 Java: com.zgis.module.db.service.TableCacheService。

说明（启动期行为）：
- Java 在应用启动时由 ``TableCacheApplicationRunner`` 调用 ``loadAllTablesToCache()``，
  按 ``TABLE_CACHE_CONFIG`` 顺序（``CxFld`` 必须最先，其余表依赖其字段类型定义）把各配置表
  写入 Redis：原始数据存于 ``cacheKey``，格式化数据（含 data/cols/types）存于
  ``cacheKey + '_formatted'``。
- 本移植在 ``load_all_tables_to_cache`` 中复刻该行为，并由 ``RedisUtil.init_zgis_table_cache``
  在应用 ``lifespan`` 初始化阶段调用；单表失败仅记录日志，不影响应用启动。
- 读取侧 ``get_cached_table_data_as_json`` 读取 ``cacheKey + '_formatted'``。

公开接口（按定义顺序）:
    TableCacheService: 表数据缓存服务，负责把配置表数据写入 Redis 及读取缓存的格式化数据。
        get_table_cache_config: 获取表缓存配置。
        load_all_tables_to_cache: 加载所有配置的表数据到 Redis。
        get_cached_table_data_as_json: 获取缓存的表数据（JSON 格式）。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from __future__ import annotations  # noqa: I001

import json
import time
from typing import TYPE_CHECKING

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.dao.common_mapper_x_dao import CommonMapperXDao
from module_zgis_data.utils.cx_map_util import CxMapUtil
from utils.log_util import logger


if TYPE_CHECKING:
    from redis import asyncio as aioredis
    from sqlalchemy.ext.asyncio import AsyncSession


class TableCacheService:
    """表数据缓存服务，负责把配置表数据写入 Redis 及读取缓存的格式化数据。"""

    # 需要缓存的表配置（保持顺序）：Key 为缓存键名，Value 为数据库表名。
    # 注意：CxFld 必须放在第一位，因为其他表需要用到它的字段定义。
    TABLE_CACHE_CONFIG: dict[str, str] = {
        'CxFld': 'cx_fld',
        'CxEntity': 'cx_entity',
        'CxSqlExp': 'cx_sqlexp',
        'CxSqlPro': 'cx_sqlpro',
        'CxFldValue': 'cx_fldvalue',
        'CxSyscfg': 'cx_syscfg',
        'CxUserSql': 'cx_usersql',
    }

    # 格式化缓存键后缀。对应 Java: TableCacheService.FORMATTED_KEY_SUFFIX。
    FORMATTED_KEY_SUFFIX = '_formatted'

    # 空数据的格式化结果。对应 Java: TableCacheService.EMPTY_RESULT。
    EMPTY_RESULT: dict = {'data': [], 'cols': '', 'types': ''}

    # cx_fld 表名。对应 Java: TableCacheService.CX_FLD_TABLE。
    CX_FLD_TABLE = 'cx_fld'

    @classmethod
    def get_table_cache_config(cls) -> dict[str, str]:
        """
        获取表缓存配置。

        对应 Java 方法：public static Map<String, String> getTableCacheConfig()。

        Returns:
            dict[str, str]: 表缓存配置 Map<缓存键名, 表名>
        """
        return cls.TABLE_CACHE_CONFIG

    @classmethod
    async def load_all_tables_to_cache(
        cls,
        db: AsyncSession,
        redis: aioredis.Redis,
    ) -> None:
        """
        加载所有配置的表数据到 Redis。

        对应 Java 方法：public void loadAllTablesToCache()。
        会先加载 ``cx_fld`` 表，然后使用其字段定义信息加载其他表；单表失败仅记录日志，
        不中断整体流程（调用方亦不应因此中断应用启动）。

        Args:
            db (AsyncSession): orm 对象
            redis (aioredis.Redis): redis 对象

        Returns:
            None: None
        """
        logger.info('[TableCacheService] 开始加载表数据到 Redis')
        start_time = time.time()
        success_count = 0
        fail_count = 0

        cx_fld_map_list: list[dict] | None = None

        for cache_key, table_name in cls.TABLE_CACHE_CONFIG.items():
            try:
                if table_name == cls.CX_FLD_TABLE:
                    cx_fld_map_list = await cls._load_cx_fld_table(db, redis, cache_key, table_name)
                    success_count += 1
                else:
                    if cx_fld_map_list is None:
                        logger.error(f'[TableCacheService] cx_fld 表未加载，无法加载表 {table_name}')
                        fail_count += 1
                        continue
                    await cls._load_table_to_cache(db, redis, cache_key, table_name, cx_fld_map_list)
                    success_count += 1
            except Exception as e:
                fail_count += 1
                logger.error(f'[TableCacheService] 加载表 {table_name} 失败：{e}')

        elapsed_ms = int((time.time() - start_time) * 1000)
        logger.info(
            f'[TableCacheService] 表数据加载完成，成功: {success_count}, 失败: {fail_count}, 耗时: {elapsed_ms}ms'
        )

    @classmethod
    async def _load_cx_fld_table(
        cls,
        db: AsyncSession,
        redis: aioredis.Redis,
        cache_key: str,
        table_name: str,
    ) -> list[dict]:
        """
        加载 cx_fld 表数据到 Redis，并返回数据用于其他表。

        对应 Java 方法：private List<Map<String, Object>> loadCxFldTable(String cacheKey, String tableName)。

        Args:
            db (AsyncSession): orm 对象
            redis (aioredis.Redis): redis 对象
            cache_key (str): Redis 缓存键名
            table_name (str): 数据库表名

        Returns:
            list[dict]: cx_fld 表的数据列表
        """
        logger.info(f'[TableCacheService] 开始加载 {table_name} 表到 Redis，缓存键: {cache_key}')

        table_data = await CommonMapperXDao.query_all(db, table_name, CxConsts.COLS_ALL, '')

        if not table_data:
            logger.warning(f'[TableCacheService] 表 {table_name} 没有数据')
            await cls._cache_empty_data(redis, cache_key)
            return []

        # 存储原始数据
        await cls._set_cache(redis, cache_key, table_data)

        # cx_fld 表使用自身的字段类型信息
        types_map = cls._get_types_from_map_list(table_name, table_data)
        formatted_data = CxMapUtil.to_data_cols_types(table_data, types_map)

        # 存储格式化数据
        await cls._set_cache(redis, cache_key + cls.FORMATTED_KEY_SUFFIX, formatted_data)
        logger.info(f'[TableCacheService] 表 {table_name} 加载成功，共 {len(table_data)} 条数据')

        return table_data

    @classmethod
    async def _load_table_to_cache(
        cls,
        db: AsyncSession,
        redis: aioredis.Redis,
        cache_key: str,
        table_name: str,
        cx_fld_map_list: list[dict],
    ) -> None:
        """
        加载单个表数据到 Redis。

        对应 Java 方法：private void loadTableToCache(String cacheKey, String tableName, List<Map<String, Object>>
        cxFldMapList)。

        Args:
            db (AsyncSession): orm 对象
            redis (aioredis.Redis): redis 对象
            cache_key (str): Redis 缓存键名
            table_name (str): 数据库表名
            cx_fld_map_list (list[dict]): 字段定义 Map 列表

        Returns:
            None: None
        """
        logger.info(f'[TableCacheService] 开始加载表 {table_name} 到 Redis，缓存键: {cache_key}')

        table_data = await CommonMapperXDao.query_all(db, table_name, CxConsts.COLS_ALL, '')

        if not table_data:
            logger.warning(f'[TableCacheService] 表 {table_name} 没有数据')
            await cls._cache_empty_data(redis, cache_key)
            return

        # 存储原始数据
        await cls._set_cache(redis, cache_key, table_data)

        # 从 cx_fld 中获取该表的字段类型信息
        types_map = cls._get_types_from_map_list(table_name, cx_fld_map_list)
        formatted_data = CxMapUtil.to_data_cols_types(table_data, types_map)

        # 存储格式化数据
        await cls._set_cache(redis, cache_key + cls.FORMATTED_KEY_SUFFIX, formatted_data)
        logger.info(f'[TableCacheService] 表 {table_name} 加载成功，共 {len(table_data)} 条数据')

    @classmethod
    async def _cache_empty_data(
        cls,
        redis: aioredis.Redis,
        cache_key: str,
    ) -> None:
        """
        缓存空数据。

        对应 Java 方法：private void cacheEmptyData(String cacheKey)。

        Args:
            redis (aioredis.Redis): redis 对象
            cache_key (str): Redis 缓存键名

        Returns:
            None: None
        """
        await cls._set_cache(redis, cache_key, [])
        await cls._set_cache(redis, cache_key + cls.FORMATTED_KEY_SUFFIX, dict(cls.EMPTY_RESULT))

    @classmethod
    def _get_types_from_map_list(
        cls,
        table_name: str,
        cx_fld_map_list: list[dict],
    ) -> dict[str, str]:
        """
        从 Map 列表中获取指定表的字段类型映射。

        对应 Java 方法：private Map<String, String> getTypesFromMapList(String tableName, List<Map<String, Object>>
        cxFldMapList)。
        重复 colname 保留首个（对应 Java Collectors.toMap 的 merge 策略）。

        Args:
            table_name (str): 表名
            cx_fld_map_list (list[dict]): 字段定义 Map 列表

        Returns:
            dict[str, str]: 字段类型映射 Map<字段名, 类型值>
        """
        types_map: dict[str, str] = {}
        for fld_map in cx_fld_map_list:
            if table_name != fld_map.get('tabname'):
                continue
            colname = fld_map.get('colname')
            if colname is None or colname in types_map:
                continue
            types_map[colname] = CxMapUtil.get_type_val(fld_map)

        return types_map

    @staticmethod
    async def _set_cache(
        redis: aioredis.Redis,
        key: str,
        value: object,
    ) -> None:
        """
        将值以 JSON 字符串写入 Redis。

        对应 Java: ``redisTemplate.opsForValue().set(key, value)``。

        Args:
            redis (aioredis.Redis): redis 对象
            key (str): 缓存键
            value (object): 待写入的值

        Returns:
            None: None
        """
        await redis.set(key, json.dumps(value, ensure_ascii=False, default=str))

    @classmethod
    async def get_cached_table_data_as_json(
        cls,
        redis: aioredis.Redis,
        cache_key: str,
    ) -> dict | None:
        """
        获取缓存的表数据（JSON 格式）。

        对应 Java 方法：public Map<String, Object> getCachedTableDataAsJson(String cacheKey)。
        读取 ``cacheKey + '_formatted'`` 对应的缓存，返回包含 data、cols、types 的 dict。

        Args:
            redis (aioredis.Redis): redis 对象
            cache_key (str): 缓存键名

        Returns:
            dict | None: 包含 data、cols、types 的 dict；失败或缺失时返回 None
        """
        formatted_key = cache_key + cls.FORMATTED_KEY_SUFFIX
        try:
            raw = await redis.get(formatted_key)
        except Exception as e:
            logger.error(f'[TableCacheService] 获取格式化缓存 {formatted_key} 失败：{e}')
            return None
        if raw is None:
            return None
        if isinstance(raw, dict):
            return raw
        if isinstance(raw, (bytes, bytearray)):
            try:
                raw = raw.decode('utf-8')
            except Exception as e:
                logger.error(f'[TableCacheService] 格式化缓存 {formatted_key} 解码失败：{e}')
                return None
        if isinstance(raw, str):
            try:
                data = json.loads(raw)
            except (TypeError, ValueError) as e:
                logger.error(f'[TableCacheService] 格式化缓存 {formatted_key} JSON 解析失败：{e}')
                return None
            return data if isinstance(data, dict) else None
        return None
