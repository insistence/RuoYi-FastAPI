"""
插件模块：route guard。

公开接口（按定义顺序）:
    PluginRouteStateGateway: 插件路由状态读取端口。
        is_plugin_enabled: 判断插件路由是否允许访问。
    UnavailablePluginRouteStateGateway: 不可用的插件路由状态读取端口。
        is_plugin_enabled: 判断插件路由是否允许访问。
    CheckPluginEnabled: 校验插件路由运行时启用状态。
    PluginEnabledDependency: 插件路由启用状态依赖。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Protocol, runtime_checkable

from fastapi import Depends, params
from sqlalchemy.ext.asyncio import AsyncSession

from common.aspect.db_session import DBSessionDependency
from exceptions.exception import PermissionException


@runtime_checkable
class PluginRouteStateGateway(Protocol):
    """插件路由状态读取端口。"""

    async def is_plugin_enabled(
        self,
        db: AsyncSession,
        plugin_id: str,
    ) -> bool:
        """
        判断插件路由是否允许访问。

        Args:
            db (AsyncSession): orm对象
            plugin_id (str): 插件ID

        Returns:
            bool: 插件是否启用
        """


class UnavailablePluginRouteStateGateway:
    """不可用的插件路由状态读取端口。"""

    @staticmethod
    async def is_plugin_enabled(db: AsyncSession, plugin_id: str) -> bool:
        """
        判断插件路由是否允许访问。

        Args:
            db (AsyncSession): orm对象
            plugin_id (str): 插件ID

        Returns:
            bool: 插件是否启用

        Raises:
            RuntimeError: 默认端口不提供状态读取能力
        """
        raise RuntimeError('插件路由状态适配器不可用')


class CheckPluginEnabled:
    """校验插件路由运行时启用状态。"""

    def __init__(
        self,
        plugin_id: str,
        state_gateway: PluginRouteStateGateway | None = None,
    ) -> None:
        """
        初始化插件路由状态校验器。

        Args:
            plugin_id (str): 插件ID
            state_gateway (PluginRouteStateGateway | None): 插件路由状态读取端口

        Returns:
            None: 无返回值。
        """
        self.plugin_id = plugin_id
        self.state_gateway = state_gateway or UnavailablePluginRouteStateGateway()

    async def __call__(self, db: AsyncSession = DBSessionDependency()) -> bool:
        """
        执行插件启用状态校验。

        Args:
            db (AsyncSession): orm对象

        Returns:
            bool: 是否通过

        Raises:
            PermissionException: 未满足当前函数显式校验的约束时抛出。
        """
        if not await self.state_gateway.is_plugin_enabled(db, self.plugin_id):
            raise PermissionException(data='', message='插件未启用，接口不可访问')
        return True


def PluginEnabledDependency(  # noqa: N802
    plugin_id: str,
    state_gateway: PluginRouteStateGateway | None = None,
) -> params.Depends:
    """
    插件路由启用状态依赖。

    Args:
        plugin_id (str): 插件ID
        state_gateway (PluginRouteStateGateway | None): 插件路由状态读取端口

    Returns:
        params.Depends: 插件启用状态依赖
    """
    return Depends(CheckPluginEnabled(plugin_id, state_gateway))
