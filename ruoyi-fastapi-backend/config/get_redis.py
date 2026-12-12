"""
应用配置模块：get redis。

公开接口（按定义顺序）:
    RedisUtil: Redis相关方法
        create_redis_pool: 应用启动时初始化redis连接
        check_redis_connection: 检查redis连接状态
        close_redis_pool: 应用关闭时关闭redis连接
        init_sys_dict: 应用启动时缓存字典表
        init_sys_config: 应用启动时缓存参数配置表
        init_zgis_table_cache: 应用启动时缓存 zgis 配置表数据（cx_fld / cx_entity / cx_sqlexp / cx_sqlpro 等）

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI
from redis import asyncio as aioredis
from redis.exceptions import AuthenticationError, RedisError
from redis.exceptions import TimeoutError as RedisTimeoutError

from config.database import DataSourceRegistry
from config.env import RedisConfig
from module_admin.service.config_service import ConfigService
from module_admin.service.dict_service import DictDataService
from module_zgis_data.service.table_cache_service import TableCacheService
from utils.log_util import logger


class RedisUtil:
    """Redis相关方法"""

    @classmethod
    async def create_redis_pool(
        cls,
        log_enabled: bool = True,
        log_start_enabled: bool | None = None,
    ) -> aioredis.Redis:
        """
        应用启动时初始化redis连接

        Args:
            log_enabled (bool): 是否输出日志
            log_start_enabled (bool | None): 是否输出开始连接日志

        Returns:
            aioredis.Redis: Redis连接对象
        """
        redis = await aioredis.from_url(
            url=f'redis://{RedisConfig.redis_host}',
            port=RedisConfig.redis_port,
            username=RedisConfig.redis_username,
            password=RedisConfig.redis_password,
            db=RedisConfig.redis_database,
            encoding='utf-8',
            decode_responses=True,
        )
        if log_start_enabled is None:
            log_start_enabled = log_enabled
        if log_enabled or log_start_enabled:
            await cls.check_redis_connection(redis, log_enabled=log_enabled, log_start_enabled=log_start_enabled)
        return redis

    @classmethod
    async def check_redis_connection(
        cls,
        redis: aioredis.Redis,
        log_enabled: bool = True,
        log_start_enabled: bool | None = None,
        log_error_enabled: bool | None = None,
    ) -> None:
        """
        检查redis连接状态

        Args:
            redis (aioredis.Redis): redis对象
            log_enabled (bool): 是否输出成功日志
            log_start_enabled (bool | None): 是否输出开始连接日志
            log_error_enabled (bool | None): 是否输出错误日志，未指定时沿用log_enabled

        Returns:
            None: None
        """
        if log_start_enabled is None:
            log_start_enabled = log_enabled
        if log_error_enabled is None:
            log_error_enabled = log_enabled
        if log_start_enabled:
            logger.info('🔎 开始连接redis...')
        try:
            connection = await redis.ping()
            if connection:
                if log_enabled:
                    logger.info('✅️ redis连接成功')
            elif log_error_enabled:
                logger.error('❌️ redis连接失败')
        except AuthenticationError as e:
            if log_error_enabled:
                logger.error(f'❌️ redis用户名或密码错误，详细错误信息：{e}')
        except RedisTimeoutError as e:
            if log_error_enabled:
                logger.error(f'❌️ redis连接超时，详细错误信息：{e}')
        except RedisError as e:
            if log_error_enabled:
                logger.error(f'❌️ redis连接错误，详细错误信息：{e}')

    @classmethod
    async def close_redis_pool(cls, app: FastAPI) -> None:
        """
        应用关闭时关闭redis连接

        Args:
            app (FastAPI): fastapi对象

        Returns:
            None:
        """
        await app.state.redis.close()
        logger.debug('✅️ 关闭redis连接成功')

    @classmethod
    async def init_sys_dict(cls, redis: FastAPI) -> None:
        """
        应用启动时缓存字典表

        Args:
            redis (FastAPI): redis对象

        Returns:
            None:
        """
        async with DataSourceRegistry.session() as session:
            await DictDataService.init_cache_sys_dict_services(session, redis)

    @classmethod
    async def init_sys_config(cls, redis: aioredis.Redis) -> None:
        """
        应用启动时缓存参数配置表

        Args:
            redis (aioredis.Redis): redis对象

        Returns:
            None:
        """
        async with DataSourceRegistry.session() as session:
            await ConfigService.init_cache_sys_config_services(session, redis)

    @classmethod
    async def init_zgis_table_cache(cls, redis: aioredis.Redis) -> None:
        """
        应用启动时缓存 zgis 配置表数据（cx_fld / cx_entity / cx_sqlexp / cx_sqlpro 等）

        对应 Java: TableCacheApplicationRunner 启动时调用 TableCacheService.loadAllTablesToCache()。
        加载失败仅记录日志，不抛出异常以免影响应用启动。

        Args:
            redis (aioredis.Redis): redis对象

        Returns:
            None:
        """
        try:
            async with DataSourceRegistry.session() as session:
                await TableCacheService.load_all_tables_to_cache(session, redis)
        except Exception as e:
            logger.error(f'❌️ zgis 表缓存初始化失败，详细错误信息：{e}')
