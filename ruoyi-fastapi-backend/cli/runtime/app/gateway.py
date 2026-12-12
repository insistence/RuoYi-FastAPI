"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    AppInfrastructureGateway: 应用基础设施网关。
        get_server_module: 获取应用 server 模块。
        get_env_module: 获取环境配置模块。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from types import ModuleType


class AppInfrastructureGateway:
    """
    应用基础设施网关。

    该对象负责延迟加载应用实例构建和环境配置模块，
    供应用运行时 facade 与其协作对象统一复用。
    """

    @staticmethod
    def get_server_module() -> ModuleType:
        """
        获取应用 server 模块。

        Returns:
            ModuleType: server 模块
        """
        return import_module('server')

    @staticmethod
    def get_env_module() -> ModuleType:
        """
        获取环境配置模块。

        Returns:
            ModuleType: 环境配置模块
        """
        return import_module('config.env')
