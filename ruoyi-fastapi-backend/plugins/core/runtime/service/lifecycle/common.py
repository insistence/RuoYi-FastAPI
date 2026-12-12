"""
插件模块：common。

公开接口（按定义顺序）:
    PluginLifecycleSessionContext: 带数据库会话的生命周期上下文。
    PluginLifecycleUseCaseSupport: 生命周期 use case 公共协作能力。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from pathlib import Path
from typing import Any, Protocol, cast

from plugins.core.discovery.scanner import DiscoveredPlugin
from plugins.core.runtime.support import PluginPrecheckContext

from ..context import PluginRuntimeContextService
from ..responses import PluginLifecycleResponse, PluginRuntimeBlockedPayloadDict


class PluginLifecycleSessionContext(Protocol):
    """带数据库会话的生命周期上下文。"""

    session_context: Any | None
    session: Any | None


class PluginLifecycleUseCaseSupport:
    """生命周期 use case 公共协作能力。"""

    context: PluginRuntimeContextService

    def _discover_plugins(self, backend_root: Path) -> list[DiscoveredPlugin]:
        """
        发现本地插件。

        Args:
            backend_root (Path): 后端项目根目录

        Returns:
            list[DiscoveredPlugin]: 已发现插件列表
        """
        return self.context.discover_plugins(backend_root)

    def _get_discovered_plugin(self, plugin_id: str) -> DiscoveredPlugin | None:
        """
        根据插件 ID 获取已发现插件。

        Args:
            plugin_id (str): 插件ID

        Returns:
            DiscoveredPlugin | None: 已发现插件对象
        """
        return self.context.get_discovered_plugin(plugin_id)

    def _get_discovered_plugin_from_list(
        self,
        discovered_plugins: list[DiscoveredPlugin],
        plugin_id: str,
    ) -> DiscoveredPlugin | None:
        """
        从已发现插件列表中查找指定插件。

        Args:
            discovered_plugins (list[DiscoveredPlugin]): 已发现插件列表
            plugin_id (str): 插件ID

        Returns:
            DiscoveredPlugin | None: 已发现插件对象
        """
        return self.context.get_discovered_plugin_from_list(discovered_plugins, plugin_id)

    def _build_operation_blocked_payload(
        self,
        discovered_plugin: DiscoveredPlugin,
        operation: str,
        *,
        dry_run: bool | None = None,
    ) -> PluginRuntimeBlockedPayloadDict | None:
        """
        构建运行模式阻断负载。

        Args:
            discovered_plugin (DiscoveredPlugin): 已发现插件
            operation (str): 操作类型
            dry_run (bool | None): 是否预演

        Returns:
            PluginRuntimeBlockedPayloadDict | None: 阻断负载，不阻断时返回 None
        """
        return self.context.build_operation_blocked_payload(discovered_plugin, operation, dry_run=dry_run)

    async def _build_precheck_context(
        self,
        backend_root: Path,
        discovered_plugin: DiscoveredPlugin,
        discovered_plugins: list[DiscoveredPlugin],
    ) -> PluginPrecheckContext:
        """
        构建插件操作预检上下文。

        Args:
            backend_root (Path): 后端项目根目录
            discovered_plugin (DiscoveredPlugin): 当前插件
            discovered_plugins (list[DiscoveredPlugin]): 已发现插件列表

        Returns:
            PluginPrecheckContext: 插件操作预检上下文
        """
        return await self.context.build_precheck_context(backend_root, discovered_plugin, discovered_plugins)

    def _with_plugin_capability(
        self,
        payload: PluginLifecycleResponse,
        discovered_plugin: DiscoveredPlugin | None,
    ) -> PluginLifecycleResponse:
        """
        为运行时响应负载附加插件操作能力。

        Args:
            payload (PluginLifecycleResponse): 运行时响应负载
            discovered_plugin (DiscoveredPlugin | None): 已发现插件

        Returns:
            PluginLifecycleResponse: 附加能力后的响应负载
        """
        return cast(
            'PluginLifecycleResponse',
            self.context.with_plugin_capability(cast('dict[str, object]', payload), discovered_plugin),
        )

    async def _close_lifecycle_session(self, context: object) -> None:
        """
        关闭生命周期上下文中的数据库会话。

        Args:
            context (object): 生命周期上下文

        Returns:
            None: None
        """
        lifecycle_context = cast('PluginLifecycleSessionContext', context)
        session_context = lifecycle_context.session_context
        if session_context is None:
            return
        await session_context.__aexit__(None, None, None)
        lifecycle_context.session_context = None
        lifecycle_context.session = None
