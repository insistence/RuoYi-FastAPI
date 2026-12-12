"""
插件模块：operations。

公开接口（按定义顺序）:
    PluginLifecycleRuntimeOperations: 生命周期工作流所需的运行时协作能力。
        record_plugin_operation_log: 记录插件操作审计日志。
        record_plugin_failure_state: 记录插件操作失败状态。
        install_plugin_dependencies_from_result: 根据既有依赖检查结果生成计划并执行依赖安装。
        install_plugin_dependencies_from_result_async: 根据既有依赖检查结果异步生成计划并执行依赖安装。
        refresh_dependency_checker: 刷新插件 Python/npm 依赖检查器。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Mapping
from typing import Protocol

from ..context import PluginRuntimeContextService
from ..dependency_container import PluginRuntimeDependencies
from ..responses import PluginDependencyInstallResponse


class PluginLifecycleRuntimeOperations(Protocol):
    """生命周期工作流所需的运行时协作能力。"""

    dependencies: PluginRuntimeDependencies
    context: PluginRuntimeContextService

    async def record_plugin_operation_log(
        self,
        payload: Mapping[str, object],
        *,
        dry_run: bool,
        continue_on_error: bool,
    ) -> None:
        """
        记录插件操作审计日志。

        Args:
            payload (Mapping[str, object]): 插件操作结果负载
            dry_run (bool): 是否预演
            continue_on_error (bool): 失败后是否继续

        Returns:
            None: None
        """

    async def record_plugin_failure_state(
        self,
        payload: Mapping[str, object],
        default_message: str,
    ) -> None:
        """
        记录插件操作失败状态。

        Args:
            payload (Mapping[str, object]): 插件操作返回负载
            default_message (str): 缺省失败信息

        Returns:
            None: None
        """

    def install_plugin_dependencies_from_result(
        self,
        plugin_id: str,
        dependency_result: object,
        *,
        dry_run: bool = False,
        discovered_plugin: object | None = None,
    ) -> PluginDependencyInstallResponse:
        """
        根据既有依赖检查结果生成计划并执行依赖安装。

        Args:
            plugin_id (str): 插件ID
            dependency_result (object): 依赖检查结果
            dry_run (bool): 是否仅预演
            discovered_plugin (object | None): 已发现插件

        Returns:
            PluginDependencyInstallResponse: 插件依赖安装负载
        """

    async def install_plugin_dependencies_from_result_async(
        self,
        plugin_id: str,
        dependency_result: object,
        *,
        dry_run: bool = False,
        discovered_plugin: object | None = None,
    ) -> PluginDependencyInstallResponse:
        """
        根据既有依赖检查结果异步生成计划并执行依赖安装。

        Args:
            plugin_id (str): 插件ID
            dependency_result (object): 依赖检查结果
            dry_run (bool): 是否仅预演
            discovered_plugin (object | None): 已发现插件

        Returns:
            PluginDependencyInstallResponse: 插件依赖安装负载
        """

    def refresh_dependency_checker(self) -> None:
        """
        刷新插件 Python/npm 依赖检查器。

        Returns:
            None: None
        """
