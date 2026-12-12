"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    JobInfrastructureGateway: 定时任务基础设施网关。
        get_page_model: 获取分页模型类型。
        get_async_session_local: 获取异步数据库会话工厂。
        get_redis_util: 获取 Redis 工具类。
        get_scheduler_manager: 获取调度器管理类。
        get_job_vo_module: 获取定时任务 VO 模块。
        get_job_service: 获取定时任务服务类。
        get_job_log_service: 获取定时任务日志服务类。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from typing import Any


class JobInfrastructureGateway:
    """
    定时任务基础设施网关。

    该对象负责延迟加载数据库会话、Redis、调度器和任务服务依赖，
    供定时任务运行时 facade 与其协作对象统一复用。
    """

    @staticmethod
    def get_page_model() -> Any:
        """
        获取分页模型类型。

        Returns:
            Any: 分页模型类型
        """
        return import_module('common.vo').PageModel

    @staticmethod
    def get_async_session_local() -> Any:
        """
        获取异步数据库会话工厂。

        Returns:
            Any: 异步数据库会话工厂
        """
        return import_module('config.database').DataSourceRegistry.session

    @staticmethod
    def get_redis_util() -> Any:
        """
        获取 Redis 工具类。

        Returns:
            Any: Redis 工具类
        """
        return import_module('config.get_redis').RedisUtil

    @staticmethod
    def get_scheduler_manager() -> Any:
        """
        获取调度器管理类。

        Returns:
            Any: 调度器管理类
        """
        return import_module('config.scheduler.manager').SchedulerManager

    @staticmethod
    def get_job_vo_module() -> Any:
        """
        获取定时任务 VO 模块。

        Returns:
            Any: 定时任务 VO 模块
        """
        return import_module('module_admin.entity.vo.job_vo')

    @staticmethod
    def get_job_service() -> Any:
        """
        获取定时任务服务类。

        Returns:
            Any: 定时任务服务类
        """
        return import_module('module_admin.service.job_service').JobService

    @staticmethod
    def get_job_log_service() -> Any:
        """
        获取定时任务日志服务类。

        Returns:
            Any: 定时任务日志服务类
        """
        return import_module('module_admin.service.job_log_service').JobLogService
