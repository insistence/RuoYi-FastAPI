"""
插件模块：startup gateway。

公开接口（按定义顺序）:
    PluginManagementStartupGateway: 插件启动期管理端口适配器。
        list_plugins: 获取数据库插件状态列表。
        install_plugin_resources: 在同一事务中同步单个插件菜单、配置和任务。
        mark_plugin_error: 标记插件运行时异常。
        recover_plugin_dependency_error: 恢复启动依赖检查异常的插件状态。
        upsert_discovered_plugin: 写入或更新已发现插件。
        mark_plugin_installed: 标记插件安装完成。
        get_plugin_migration: 获取插件 migration 执行历史。
        add_plugin_migration: 新增插件 migration 执行历史。
        build_migration_record: 构建插件 migration 执行历史对象。
    PluginManagementRouteStateGateway: 插件路由状态读取适配器。
        is_plugin_enabled: 判断插件是否启用。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from pathlib import Path
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from common.vo import CrudResponseModel
from plugins.core.discovery.scanner import DiscoveredPlugin
from plugins.core.management.dao.dao import PluginDao
from plugins.core.management.entity.vo.schemas import PluginMigrationModel, PluginModel
from plugins.core.management.service.gateway import PluginManagementRuntimeGateway
from plugins.core.management.service.service import PluginService
from plugins.core.state import PluginStateResolver


class PluginManagementStartupGateway:
    """插件启动期管理端口适配器。"""

    async def list_plugins(self, query_db: AsyncSession) -> list[Any]:
        """
        获取数据库插件状态列表。

        Args:
            query_db (AsyncSession): orm对象

        Returns:
            list[Any]: 插件状态列表
        """
        return await PluginService.get_plugin_list_services(query_db)

    async def install_plugin_resources(
        self,
        query_db: AsyncSession,
        discovered_plugin: DiscoveredPlugin,
        *,
        enabled: bool,
    ) -> None:
        """
        在同一事务中同步单个插件菜单、配置和任务。

        Args:
            query_db (AsyncSession): orm对象
            discovered_plugin (DiscoveredPlugin): 已发现插件对象
            enabled (bool): 插件资源是否启用

        Returns:
            None: None
        """
        await PluginService.install_plugin_menu_services(query_db, discovered_plugin, enabled=enabled)
        await PluginService.install_plugin_default_config_services(query_db, discovered_plugin)
        await PluginService.install_plugin_job_services(query_db, discovered_plugin, enabled=enabled)

    async def mark_plugin_error(
        self,
        query_db: AsyncSession,
        plugin_id: str,
        error_message: str,
    ) -> CrudResponseModel:
        """
        标记插件运行时异常。

        Args:
            query_db (AsyncSession): orm对象
            plugin_id (str): 插件ID
            error_message (str): 错误信息

        Returns:
            CrudResponseModel: 操作响应
        """
        return await PluginService.mark_plugin_error_services(query_db, plugin_id, error_message)

    async def recover_plugin_dependency_error(
        self,
        query_db: AsyncSession,
        discovered_plugin: DiscoveredPlugin,
    ) -> CrudResponseModel:
        """
        恢复启动依赖检查异常的插件状态。

        Args:
            query_db (AsyncSession): orm对象
            discovered_plugin (DiscoveredPlugin): 已发现插件对象

        Returns:
            CrudResponseModel: 操作响应
        """
        return await PluginService.recover_plugin_dependency_error_services(query_db, discovered_plugin)

    async def upsert_discovered_plugin(
        self,
        query_db: AsyncSession,
        discovered_plugin: DiscoveredPlugin,
        backend_root: Path,
        frontend_root: Path | None = None,
    ) -> PluginModel:
        """
        写入或更新已发现插件。

        Args:
            query_db (AsyncSession): orm对象
            discovered_plugin (DiscoveredPlugin): 已发现插件对象
            backend_root (Path): 后端插件根目录
            frontend_root (Path | None): 前端插件根目录

        Returns:
            PluginModel: 插件信息
        """
        return await PluginService.upsert_discovered_plugin_services(
            query_db,
            discovered_plugin,
            backend_root,
            frontend_root,
        )

    async def mark_plugin_installed(
        self,
        query_db: AsyncSession,
        discovered_plugin: DiscoveredPlugin,
    ) -> PluginModel:
        """
        标记插件安装完成。

        Args:
            query_db (AsyncSession): orm对象
            discovered_plugin (DiscoveredPlugin): 已发现插件对象

        Returns:
            PluginModel: 插件信息
        """
        return await PluginService.mark_plugin_installed_services(query_db, discovered_plugin)

    async def get_plugin_migration(
        self,
        query_db: AsyncSession,
        plugin_id: str,
        migration_path: str,
    ) -> PluginMigrationModel | None:
        """
        获取插件 migration 执行历史。

        Args:
            query_db (AsyncSession): orm对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径

        Returns:
            PluginMigrationModel | None: 插件 migration 执行历史
        """
        return await PluginService.get_plugin_migration_services(query_db, plugin_id, migration_path)

    async def add_plugin_migration(
        self,
        query_db: AsyncSession,
        plugin_migration: PluginMigrationModel,
    ) -> PluginMigrationModel:
        """
        新增插件 migration 执行历史。

        Args:
            query_db (AsyncSession): orm对象
            plugin_migration (PluginMigrationModel): 插件 migration 执行历史

        Returns:
            PluginMigrationModel: 插件 migration 执行历史
        """
        return await PluginService.add_plugin_migration_services(query_db, plugin_migration)

    def build_migration_record(
        self,
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
        status: str = 'success',
        error_message: str | None = None,
    ) -> PluginMigrationModel:
        """
        构建插件 migration 执行历史对象。

        Args:
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            checksum (str): 内容校验值
            version (str): 执行时插件版本
            statement_count (int): SQL 语句数量

        Returns:
            PluginMigrationModel: 插件 migration 执行历史对象
        """
        return PluginManagementRuntimeGateway.build_migration_record(
            plugin_id,
            migration_path,
            checksum,
            version,
            statement_count,
            status,
            error_message,
        )


class PluginManagementRouteStateGateway:
    """插件路由状态读取适配器。"""

    @staticmethod
    async def is_plugin_enabled(query_db: AsyncSession, plugin_id: str) -> bool:
        """
        判断插件是否启用。

        Args:
            query_db (AsyncSession): orm对象
            plugin_id (str): 插件ID

        Returns:
            bool: 插件是否启用
        """
        plugin = await PluginDao.get_plugin_by_id(query_db, plugin_id)
        return PluginStateResolver.is_enabled(plugin)
