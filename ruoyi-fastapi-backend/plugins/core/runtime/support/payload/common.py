"""
插件模块：common。

公开接口（按定义顺序）:
    PluginNotFoundPayload: 插件不存在 payload。
    PluginCommonPayloadMixin: 插件运行时通用 payload 构建能力。
        build_plugin_not_found_payload: 构建插件不存在负载。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import TypeAlias

from pydantic import Field

from .base import PluginPayloadModel


class PluginNotFoundPayload(PluginPayloadModel):
    """插件不存在 payload。"""

    ok: bool
    message: str
    plugin_id: str = Field(alias='pluginId')
    operation: str | None = None
    dry_run: bool | None = Field(default=None, alias='dryRun')
    enabled: bool | None = None


PluginNotFoundPayloadDict: TypeAlias = dict[str, object]


class PluginCommonPayloadMixin:
    """插件运行时通用 payload 构建能力。"""

    @staticmethod
    def build_plugin_not_found_payload(
        plugin_id: str,
        *,
        operation: str | None = None,
        dry_run: bool | None = None,
        enabled: bool | None = None,
    ) -> PluginNotFoundPayloadDict:
        """
        构建插件不存在负载。

        Args:
            plugin_id (str): 插件ID
            operation (str | None): 操作类型
            dry_run (bool | None): 是否预演
            enabled (bool | None): 是否启用

        Returns:
            PluginNotFoundPayloadDict: 插件不存在负载
        """
        return PluginNotFoundPayload(
            ok=False,
            message=f'插件不存在：{plugin_id}',
            plugin_id=plugin_id,
            operation=operation,
            dry_run=dry_run,
            enabled=enabled,
        ).to_payload(exclude_none=True)


__all__ = [
    'PluginCommonPayloadMixin',
    'PluginNotFoundPayload',
    'PluginNotFoundPayloadDict',
]
