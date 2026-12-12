"""
插件模块：audit。

公开接口（按定义顺序）:
    PluginAuditUseCase: 插件操作审计和失败状态记录 use case。
        record_plugin_operation_log: 记录插件操作审计日志。
        record_plugin_failure_state: 记录插件操作失败状态。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Mapping

from plugins.core.runtime.support import PluginRuntimePayloadBuilder
from utils.log_util import logger

from .dependency_container import PluginRuntimeDependencies


class PluginAuditUseCase:
    """插件操作审计和失败状态记录 use case。"""

    def __init__(self, dependencies: PluginRuntimeDependencies) -> None:
        """
        初始化插件审计 use case。

        Args:
            dependencies (PluginRuntimeDependencies): 插件运行时依赖容器

        Returns:
            None: 无返回值。
        """
        self.dependencies = dependencies

    async def record_plugin_operation_log(
        self,
        payload: Mapping[str, object],
        *,
        dry_run: bool,
        continue_on_error: bool,
    ) -> None:
        """
        记录插件操作审计日志。

        dry-run 不调用该方法，保持预演无写入语义。

        Args:
            payload (Mapping[str, object]): 插件操作结果负载
            dry_run (bool): 是否预演
            continue_on_error (bool): 失败后是否继续执行后续插件

        Returns:
            None: None
        """
        await self.dependencies.audit_gateway.add_plugin_operation_log(
            dict(payload),
            dry_run=dry_run,
            continue_on_error=continue_on_error,
        )

    async def record_plugin_failure_state(
        self,
        payload: Mapping[str, object],
        default_message: str,
    ) -> None:
        """
        记录插件操作失败状态。

        失败状态写入仅作为可恢复运行状态提示，不改变原始操作返回结果。

        Args:
            payload (Mapping[str, object]): 插件操作返回负载
            default_message (str): 缺省失败信息

        Returns:
            None: None
        """
        if payload.get('ok') is not False:
            return
        plugin_id = payload.get('pluginId')
        if not isinstance(plugin_id, str) or not plugin_id:
            return

        error_message = PluginRuntimePayloadBuilder.build_failure_state_message(payload, default_message)
        try:
            await self.dependencies.audit_gateway.mark_plugin_error(plugin_id, error_message)
        except Exception:
            logger.exception('记录插件失败状态失败：plugin_id=%s', plugin_id)
            return
