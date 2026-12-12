"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    OperationsInfrastructureGateway: 运维基础设施网关。
        get_redis_util: 获取 Redis 工具类。
        get_redis_error_class: 获取 Redis 异常类型。
        get_scheduler_manager: 获取调度器管理类。
        get_server_service: 获取服务器监控服务类。
        get_psutil_module: 获取 `psutil` 模块。
        get_bytes2human: 获取字节数转可读文本函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from typing import Any


class OperationsInfrastructureGateway:
    """
    运维基础设施网关。

    该对象负责延迟加载 Redis、调度器、服务器监控与系统工具依赖，
    供运维运行时 facade 和其协作对象统一复用。
    """

    @staticmethod
    def get_redis_util() -> Any:
        """
        获取 Redis 工具类。

        Returns:
            Any: Redis 工具类
        """
        return import_module('config.get_redis').RedisUtil

    @staticmethod
    def get_redis_error_class() -> type[Exception]:
        """
        获取 Redis 异常类型。

        Returns:
            type[Exception]: Redis 异常类型
        """
        return import_module('redis.exceptions').RedisError

    @staticmethod
    def get_scheduler_manager() -> Any:
        """
        获取调度器管理类。

        Returns:
            Any: 调度器管理类
        """
        return import_module('config.scheduler.manager').SchedulerManager

    @staticmethod
    def get_server_service() -> Any:
        """
        获取服务器监控服务类。

        Returns:
            Any: 服务器监控服务类
        """
        return import_module('module_admin.service.server_service').ServerService

    @staticmethod
    def get_psutil_module() -> Any:
        """
        获取 `psutil` 模块。

        Returns:
            Any: `psutil` 模块
        """
        return import_module('psutil')

    @staticmethod
    def get_bytes2human() -> Any:
        """
        获取字节数转可读文本函数。

        Returns:
            Any: `bytes2human` 函数
        """
        return import_module('utils.common_util').bytes2human
