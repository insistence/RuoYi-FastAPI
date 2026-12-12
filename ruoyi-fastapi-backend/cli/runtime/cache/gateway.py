"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    CacheInfrastructureGateway: 缓存基础设施网关。
        get_redis_error_class: 获取 Redis 异常类型。
        get_redis_init_key_config: 获取系统缓存初始化键枚举。
        get_redis_util: 获取 Redis 工具类。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module  # noqa: I001
from typing import Any


REDIS_TTL_KEY_NOT_FOUND = -2
REDIS_TTL_PERSISTENT = -1


class CacheInfrastructureGateway:
    """
    缓存基础设施网关。

    该对象负责延迟加载 Redis 相关基础设施依赖，
    供缓存运行时 facade 和其协作对象统一复用。
    """

    @staticmethod
    def get_redis_error_class() -> type[Exception]:
        """
        获取 Redis 异常类型。

        Returns:
            type[Exception]: Redis 异常类型
        """
        return import_module('redis.exceptions').RedisError

    @staticmethod
    def get_redis_init_key_config() -> Any:
        """
        获取系统缓存初始化键枚举。

        Returns:
            Any: 缓存初始化键枚举
        """
        return import_module('common.enums').RedisInitKeyConfig

    @staticmethod
    def get_redis_util() -> Any:
        """
        获取 Redis 工具类。

        Returns:
            Any: Redis 工具类
        """
        return import_module('config.get_redis').RedisUtil
