"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    PluginRuntimeGateway: 插件 CLI 运行时网关。
        get_core_runtime_service_class: 获取插件核心运行时服务类。
        get_core_runtime_gateway_overrides_class: 获取插件核心运行时窄端口覆盖项类。
        get_management_runtime_gateway: 获取插件管理运行时适配器。
        get_core_runtime_environment: 获取插件核心运行时环境服务。
        get_core_lifecycle_lock: 获取插件核心生命周期分布式锁。
        build_exception_payload: 构建插件核心异常负载。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from typing import Any


class PluginRuntimeGateway:
    """
    插件 CLI 运行时网关。

    该对象负责延迟加载插件核心运行时与管理适配器，避免导入
    `cli.runtime.plugin` 时立即加载 `plugins.core`。
    """

    @staticmethod
    def get_core_runtime_service_class() -> Any:
        """
        获取插件核心运行时服务类。

        Returns:
            Any: 插件核心运行时服务类
        """
        return import_module('plugins.core.runtime.service').PluginRuntimeService

    @staticmethod
    def get_core_runtime_gateway_overrides_class() -> Any:
        """
        获取插件核心运行时窄端口覆盖项类。

        Returns:
            Any: 插件核心运行时窄端口覆盖项类
        """
        return import_module('plugins.core.runtime.service.dependency_container').PluginRuntimeGatewayOverrides

    @staticmethod
    def get_management_runtime_gateway() -> Any:
        """
        获取插件管理运行时适配器。

        Returns:
            Any: 插件管理运行时适配器实例
        """
        gateway_class = import_module('plugins.core.management.service.gateway').PluginManagementRuntimeGateway
        return gateway_class()

    @staticmethod
    def get_core_runtime_environment() -> Any:
        """
        获取插件核心运行时环境服务。

        Returns:
            Any: 插件核心运行时环境服务
        """
        return import_module('plugins.core.environment').PLUGIN_RUNTIME_ENVIRONMENT

    @staticmethod
    def get_core_lifecycle_lock() -> Any:
        """
        获取插件核心生命周期分布式锁。

        Returns:
            Any: 插件核心生命周期分布式锁
        """
        lock_class = import_module('plugins.core.runtime.service.lifecycle_lock').RedisPluginLifecycleLock
        return lock_class()

    @staticmethod
    def build_exception_payload(message: str, exc: Exception) -> dict[str, object]:
        """
        构建插件核心异常负载。

        Args:
            message (str): 异常场景提示
            exc (Exception): 异常对象

        Returns:
            dict[str, object]: 异常负载
        """
        payload_builder = import_module('plugins.core.runtime.support').PluginRuntimePayloadBuilder
        return payload_builder.build_exception_payload(message, exc)
