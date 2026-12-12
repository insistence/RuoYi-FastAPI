"""
配置表数据访问层：Redis 缓存优先 + 数据库回退。

对应 Java:
- com.zgis.module.db.service.RedisCacheService
- com.zgis.module.db.service.impl.RedisCxEntityImpl / RedisCxFldImpl / RedisCxSqlExpImpl
- com.zgis.module.db.interfaces.ICxEntity / ICxFld / ICxSqlExp

说明：
- Java 的 Redis*Impl 仅从 Redis 读取，本移植增加了「Redis 不可用或缓存为空时回退数据库」的能力，
  回退查询的 WHERE 条件与 Redis 过滤条件保持一致（major/minor、name、tabname）。
- Redis 缓存键为固定字符串 ``CxEntity`` / ``CxFld`` / ``CxSqlExp`` / ``CxSqlPro``，值为 ``list[dict]``。

公开接口（按定义顺序）:
    RedisCxEntityDao: Redis 版本的实体管理实现。
        query_entity: 根据主子类型拿实体对象。
        query_entity_by_name: 根据实体名（表名）拿实体对象。
    RedisCxFldDao: Redis 版本的字段管理实现。
        query_fld_list: 查询指定表名的字段列表。
    RedisCxSqlExpDao: Redis 版本的 SqlExp / SqlPro 管理实现。
        query_cx_sql_exp: 根据 name 取 CxSqlExp 对象。
        query_cx_sql_pro: 根据 name 取 CxSqlPro 对象。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from __future__ import annotations  # noqa: I001

import json
from typing import TYPE_CHECKING

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.dao.common_mapper_x_dao import CommonMapperXDao
from module_zgis_data.entity.do.config_do import CxEntity, CxFld, CxSqlExp, CxSqlPro
from utils.log_util import logger


if TYPE_CHECKING:
    from redis import asyncio as aioredis
    from sqlalchemy.ext.asyncio import AsyncSession

CACHE_KEY_ENTITY = 'CxEntity'
CACHE_KEY_FLD = 'CxFld'
CACHE_KEY_SQLEXP = 'CxSqlExp'
CACHE_KEY_SQLPRO = 'CxSqlPro'


async def _read_cache_list(redis: aioredis.Redis | None, cache_key: str) -> list[dict]:
    """
    读取 Redis 缓存中的列表数据。

    对应 Java: RedisCacheService 中 ``redisTemplate.opsForValue().get(key)``。
    Redis 不可用、键缺失或内容不是列表时返回空列表，绝不抛异常。

    Args:
        redis (aioredis.Redis | None): redis 客户端对象，可为 None
        cache_key (str): 缓存键

    Returns:
        list[dict]: dict 列表
    """
    if redis is None:
        return []
    try:
        raw = await redis.get(cache_key)
    except Exception as e:
        logger.warning(f'[RedisCxConfigDao] 读取缓存 {cache_key} 失败：{e}')
        return []
    if raw is None:
        return []
    if isinstance(raw, list):
        return [item for item in raw if isinstance(item, dict)]
    if isinstance(raw, (bytes, bytearray)):
        try:
            raw = raw.decode('utf-8')
        except Exception as e:
            logger.warning(f'[RedisCxConfigDao] 缓存 {cache_key} 解码失败：{e}')
            return []
    if isinstance(raw, str):
        try:
            data = json.loads(raw)
        except (TypeError, ValueError) as e:
            logger.warning(f'[RedisCxConfigDao] 缓存 {cache_key} JSON 解析失败：{e}')
            return []
        if isinstance(data, list):
            return [item for item in data if isinstance(item, dict)]
    return []


def _get_string(data: dict, key: str) -> str | None:
    """
    取字符串值。对应 Java: RedisCacheService.getString。

    Args:
        data (dict): 数据映射
        key (str): 键

    Returns:
        str | None: 字符串值或 None
    """
    value = data.get(key)
    return None if value is None else str(value)


def _get_integer(data: dict, key: str) -> int | None:
    """
    取整数值。对应 Java: RedisCacheService.getInteger。

    Args:
        data (dict): 数据映射
        key (str): 键

    Returns:
        int | None: 整数值或 None
    """
    value = data.get(key)
    if value is None:
        return None
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value
    try:
        return int(str(value))
    except (TypeError, ValueError):
        return None


def _get_long(data: dict, key: str) -> int | None:
    """
    取长整数值。对应 Java: RedisCacheService.getLong。

    Args:
        data (dict): 数据映射
        key (str): 键

    Returns:
        int | None: 长整数值或 None
    """
    value = data.get(key)
    if value is None:
        return None
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value
    try:
        return int(str(value))
    except (TypeError, ValueError):
        return None


def _map_to_entity(data: dict) -> CxEntity:
    """
    Map 转 Entity 对象。对应 Java: RedisCacheService.mapToEntity。

    Args:
        data (dict): 数据映射

    Returns:
        CxEntity: CxEntity 对象
    """
    return CxEntity(
        id=_get_long(data, 'id'),
        name=_get_string(data, 'name'),
        namec=_get_string(data, 'namec'),
        type=_get_integer(data, 'type'),
        major=_get_integer(data, 'major'),
        minor=_get_integer(data, 'minor'),
        domains=_get_integer(data, 'domains'),
        tabgrp=_get_string(data, 'tabgrp'),
        glmaj=_get_integer(data, 'glmaj'),
        glmin=_get_integer(data, 'glmin'),
        log=_get_integer(data, 'log'),
        loc=_get_string(data, 'loc'),
    )


def _map_to_fld(data: dict) -> CxFld:
    """
    Map 转 Fld 对象。对应 Java: RedisCacheService.mapToFld。

    Args:
        data (dict): 数据映射

    Returns:
        CxFld: CxFld 对象
    """
    return CxFld(
        id=_get_long(data, 'id'),
        sys=_get_string(data, 'sys'),
        tabname=_get_string(data, 'tabname'),
        colname=_get_string(data, 'colname'),
        namec=_get_string(data, 'namec'),
        isnum=_get_integer(data, 'isnum'),
        disporder=_get_integer(data, 'disporder'),
        disptype=_get_integer(data, 'disptype'),
        newedit=_get_integer(data, 'newedit'),
        editable=_get_integer(data, 'editable'),
        nullable=_get_integer(data, 'nullable'),
        defval=_get_string(data, 'defval'),
    )


def _map_to_sql_exp(data: dict) -> CxSqlExp:
    """
    Map 转 SqlExp 对象。对应 Java: RedisCacheService.mapToSqlExp。

    Args:
        data (dict): 数据映射

    Returns:
        CxSqlExp: CxSqlExp 对象
    """
    return CxSqlExp(
        id=_get_long(data, 'id'),
        name=_get_string(data, 'name'),
        tab=_get_string(data, 'tab'),
        tables=_get_string(data, 'tables'),
        exp=_get_string(data, 'exp'),
        types=_get_string(data, 'types'),
        vals=_get_string(data, 'vals'),
        cols=_get_string(data, 'cols'),
        sep=_get_string(data, 'sep'),
        memo=_get_string(data, 'memo'),
    )


def _map_to_sql_pro(data: dict) -> CxSqlPro:
    """
    Map 转 SqlPro 对象。对应 Java: RedisCacheService.mapToSqlPro。

    Args:
        data (dict): 数据映射

    Returns:
        CxSqlPro: CxSqlPro 对象
    """
    return CxSqlPro(
        id=_get_long(data, 'id'),
        name=_get_string(data, 'name'),
        pro=_get_string(data, 'pro'),
        tab=_get_string(data, 'tab'),
        types=_get_string(data, 'types'),
        vals=_get_string(data, 'vals'),
        cols=_get_string(data, 'cols'),
        sep=_get_string(data, 'sep'),
        oper=_get_string(data, 'oper'),
    )


class RedisCxEntityDao:
    """
    Redis 版本的实体管理实现。

    对应 Java: com.zgis.module.db.service.impl.RedisCxEntityImpl（ICxEntity）。
    """

    @classmethod
    async def query_entity(
        cls,
        db: AsyncSession,
        major: str,
        minor: str,
        redis: aioredis.Redis | None = None,
    ) -> CxEntity | None:
        """
        根据主子类型拿实体对象。

        对应 Java 方法：RedisCxEntityImpl.queryEntity(String major, String minor)。
        Redis 命中则按 major/minor 过滤；缓存为空时回退 ``cx_entity`` 表查询。

        Args:
            db (AsyncSession): orm 对象
            major (str): 主类型
            minor (str): 子类型
            redis (aioredis.Redis | None): redis 对象

        Returns:
            CxEntity | None: 实体对象或 None
        """
        cache = await _read_cache_list(redis, CACHE_KEY_ENTITY)
        if cache:
            for item in cache:
                major_obj = item.get('major')
                minor_obj = item.get('minor')
                if (
                    major_obj is not None
                    and minor_obj is not None
                    and str(major_obj) == str(major)
                    and str(minor_obj) == str(minor)
                ):
                    return _map_to_entity(item)
            return None

        rows = await CommonMapperXDao.query_by_params(
            db, CxConsts.NAME_CX_ENTITY, CxConsts.COLS_ALL, {'major': major, 'minor': minor}, ''
        )

        return _map_to_entity(rows[0]) if rows else None

    @classmethod
    async def query_entity_by_name(
        cls,
        db: AsyncSession,
        name: str,
        redis: aioredis.Redis | None = None,
    ) -> CxEntity | None:
        """
        根据实体名（表名）拿实体对象。

        对应 Java 方法：RedisCxEntityImpl.queryEntity(String name)。
        Redis 命中则按 name 过滤；缓存为空时回退 ``cx_entity`` 表查询。

        Args:
            db (AsyncSession): orm 对象
            name (str): 实体名
            redis (aioredis.Redis | None): redis 对象

        Returns:
            CxEntity | None: 实体对象或 None
        """
        cache = await _read_cache_list(redis, CACHE_KEY_ENTITY)
        if cache:
            for item in cache:
                if name == item.get('name'):
                    return _map_to_entity(item)
            return None

        rows = await CommonMapperXDao.query_by_params(
            db, CxConsts.NAME_CX_ENTITY, CxConsts.COLS_ALL, {'name': name}, ''
        )

        return _map_to_entity(rows[0]) if rows else None


class RedisCxFldDao:
    """
    Redis 版本的字段管理实现。

    对应 Java: com.zgis.module.db.service.impl.RedisCxFldImpl（ICxFld）。
    """

    @classmethod
    async def query_fld_list(
        cls,
        db: AsyncSession,
        tab_name: str,
        redis: aioredis.Redis | None = None,
    ) -> list[CxFld]:
        """
        查询指定表名的字段列表。

        对应 Java 方法：RedisCxFldImpl.queryFldList(String tabName)。
        Redis 命中则按 tabname 过滤；缓存为空时回退 ``cx_fld`` 表查询。

        Args:
            db (AsyncSession): orm 对象
            tab_name (str): 表名
            redis (aioredis.Redis | None): redis 对象

        Returns:
            list[CxFld]: 字段对象列表
        """
        cache = await _read_cache_list(redis, CACHE_KEY_FLD)
        if cache:
            return [_map_to_fld(item) for item in cache if tab_name == item.get('tabname')]

        rows = await CommonMapperXDao.query_by_params(
            db, CxConsts.NAME_CX_FLD, CxConsts.COLS_ALL, {'tabname': tab_name}, ''
        )

        return [_map_to_fld(row) for row in rows]


class RedisCxSqlExpDao:
    """
    Redis 版本的 SqlExp / SqlPro 管理实现。

    对应 Java: com.zgis.module.db.service.impl.RedisCxSqlExpImpl（ICxSqlExp）。
    """

    @classmethod
    async def query_cx_sql_exp(
        cls,
        db: AsyncSession,
        name: str,
        redis: aioredis.Redis | None = None,
    ) -> CxSqlExp | None:
        """
        根据 name 取 CxSqlExp 对象。

        对应 Java 方法：RedisCxSqlExpImpl.queryCxSqlExp(String name)。
        Redis 命中则按 name 过滤；缓存为空时回退 ``cx_sqlexp`` 表查询。

        Args:
            db (AsyncSession): orm 对象
            name (str): name 号
            redis (aioredis.Redis | None): redis 对象

        Returns:
            CxSqlExp | None: CxSqlExp 对象或 None
        """
        cache = await _read_cache_list(redis, CACHE_KEY_SQLEXP)
        if cache:
            for item in cache:
                if name == item.get('name'):
                    return _map_to_sql_exp(item)
            return None

        rows = await CommonMapperXDao.query_by_params(
            db, CxConsts.NAME_CX_SQLEXP, CxConsts.COLS_ALL, {'name': name}, ''
        )

        return _map_to_sql_exp(rows[0]) if rows else None

    @classmethod
    async def query_cx_sql_pro(
        cls,
        db: AsyncSession,
        name: str,
        redis: aioredis.Redis | None = None,
    ) -> CxSqlPro | None:
        """
        根据 name 取 CxSqlPro 对象。

        对应 Java 方法：RedisCxSqlExpImpl.queryCxSqlPro(String name)。
        Redis 命中则按 name 过滤；缓存为空时回退 ``cx_sqlpro`` 表查询。

        Args:
            db (AsyncSession): orm 对象
            name (str): name 号
            redis (aioredis.Redis | None): redis 对象

        Returns:
            CxSqlPro | None: CxSqlPro 对象或 None
        """
        cache = await _read_cache_list(redis, CACHE_KEY_SQLPRO)
        if cache:
            for item in cache:
                if name == item.get('name'):
                    return _map_to_sql_pro(item)
            return None

        rows = await CommonMapperXDao.query_by_params(
            db, CxConsts.NAME_CX_SQLPRO, CxConsts.COLS_ALL, {'name': name}, ''
        )

        return _map_to_sql_pro(rows[0]) if rows else None
