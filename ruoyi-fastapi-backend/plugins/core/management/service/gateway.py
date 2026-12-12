"""
插件模块：gateway。

公开接口（按定义顺序）:
    PluginManagementLifecycleUnitOfWork: 插件管理生命周期主事务工作单元。
        check_installed_menu_conflicts: 检查已安装菜单冲突。
        upsert_discovered_plugin: 写入或更新已发现插件。
        install_plugin_menu: 安装插件菜单。
        install_plugin_default_config: 安装插件默认配置。
        install_plugin_jobs: 同步单个插件任务。
        mark_plugin_installed: 标记插件已安装。
        build_plugin_purge_plan: 构建插件物理清理计划。
        purge_plugin_metadata: 清理插件平台元数据。
        build_plugin_purge_plan_by_id: 按插件 ID 构建孤儿元数据清理计划。
        purge_plugin_metadata_by_id: 按插件 ID 清理孤儿元数据。
        commit: 提交生命周期主事务。
    PluginManagementRuntimeGateway: 插件管理状态运行时基础设施适配器。
        get_async_session_local: 获取异步数据库会话工厂。
        get_plugin_service: 获取插件服务类。
        open_lifecycle_unit_of_work: 打开插件生命周期主事务工作单元。
        list_plugin_states: 获取插件状态列表。
        get_plugin_state: 获取插件状态。
        build_operation_log_export_query: 构建插件操作日志导出查询对象。
        build_config_update: 构建插件配置更新对象。
        get_plugin_config: 获取插件配置。
        update_plugin_config: 更新插件配置。
        set_plugin_config: 在同一事务中更新插件配置并记录审计日志。
        add_plugin_operation_log: 记录插件操作审计日志。
        list_plugin_operation_logs: 获取插件操作审计日志列表。
        mark_plugin_error: 标记插件错误状态。
        list_plugin_migrations: 查询插件 migration 历史。
        get_plugin_migration: 获取插件 migration 历史。
        mark_plugin_migration_status: 人工标记插件 migration 历史状态。
        build_plugin_purge_plan: 构建插件物理清理计划。
        set_plugin_enabled_state: 更新插件启停状态，并在启用时同步插件菜单。
        mark_plugin_uninstalled_state: 标记插件安全卸载。
        run_plugin_migrations: 使用独立执行事务运行插件 migration。
        build_migration_record: 构建插件 migration 执行历史对象。
        run_command: 执行系统命令。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import subprocess  # noqa: I001
from collections.abc import Mapping
from importlib import import_module
from typing import TYPE_CHECKING

from plugins.core.lifecycle.migration import PluginMigrationRunner
from plugins.core.runtime.service.gateway import (
    AsyncSessionFactoryProtocol,
    PluginCommandOutputCallback,
    PluginManagementServiceProtocol,
    run_plugin_command,
)
from plugins.core.runtime.service.migration_store import PluginDatabaseMigrationHistoryStore
from plugins.core.types import PluginConfigValue, PluginStateRecord


if TYPE_CHECKING:
    from plugins.core.management.entity.vo.schemas import (
        PluginConfigUpdateModel,
        PluginConfigValueModel,
        PluginMigrationModel,
        PluginOperationLogDetailModel,
        PluginOperationLogExportQueryModel,
    )


class PluginManagementLifecycleUnitOfWork:
    """插件管理生命周期主事务工作单元。"""

    def __init__(
        self,
        async_session_local: AsyncSessionFactoryProtocol,
        plugin_service: type[PluginManagementServiceProtocol],
    ) -> None:
        """
        初始化生命周期主事务工作单元。

        Args:
            async_session_local (AsyncSessionFactoryProtocol): 异步数据库会话工厂
            plugin_service (type[PluginManagementServiceProtocol]): 插件管理服务类

        Returns:
            None: None
        """
        self.async_session_local = async_session_local
        self.plugin_service = plugin_service
        self.session_context: object | None = None
        self.session: object | None = None

    async def __aenter__(self) -> 'PluginManagementLifecycleUnitOfWork':
        """
        打开生命周期主事务会话。

        Returns:
            PluginManagementLifecycleUnitOfWork: 生命周期主事务工作单元
        """
        self.session_context = self.async_session_local()
        self.session = await self.session_context.__aenter__()
        return self

    async def __aexit__(
        self,
        exc_type: object,
        exc: object,
        traceback: object,
    ) -> None:
        """
        关闭生命周期主事务会话。

        Args:
            exc_type (object): 异常类型
            exc (object): 异常对象
            traceback (object): 异常堆栈

        Returns:
            None: None
        """
        if self.session_context is None:
            return
        await self.session_context.__aexit__(exc_type, exc, traceback)
        self.session_context = None
        self.session = None

    async def check_installed_menu_conflicts(self, discovered_plugin: object) -> list[object]:
        """
        检查已安装菜单冲突。

        Args:
            discovered_plugin (object): 已发现插件

        Returns:
            list[object]: 菜单冲突列表
        """
        return await self.plugin_service.check_installed_menu_conflict_services(self.session, discovered_plugin)

    async def upsert_discovered_plugin(
        self,
        discovered_plugin: object,
        backend_root: object,
        frontend_root: object | None = None,
    ) -> object:
        """
        写入或更新已发现插件。

        Args:
            discovered_plugin (object): 已发现插件
            backend_root (object): 后端插件根目录
            frontend_root (object | None): 前端插件根目录

        Returns:
            object: 插件模型
        """
        return await self.plugin_service.upsert_discovered_plugin_services(
            self.session,
            discovered_plugin,
            backend_root,
            frontend_root,
        )

    async def install_plugin_menu(
        self,
        discovered_plugin: object,
        *,
        enabled: bool,
    ) -> None:
        """
        安装插件菜单。

        Args:
            discovered_plugin (object): 已发现插件
            enabled (bool): 是否启用菜单

        Returns:
            None: None
        """
        await self.plugin_service.install_plugin_menu_services(self.session, discovered_plugin, enabled=enabled)

    async def install_plugin_default_config(self, discovered_plugin: object) -> list[object]:
        """
        安装插件默认配置。

        Args:
            discovered_plugin (object): 已发现插件

        Returns:
            list[object]: 插件配置列表
        """
        return await self.plugin_service.install_plugin_default_config_services(self.session, discovered_plugin)

    async def install_plugin_jobs(
        self,
        discovered_plugin: object,
        *,
        enabled: bool,
    ) -> None:
        """
        同步单个插件任务。

        Args:
            discovered_plugin (object): 已发现插件
            enabled (bool): 插件任务是否启用

        Returns:
            None: None
        """
        await self.plugin_service.install_plugin_job_services(
            self.session,
            discovered_plugin,
            enabled=enabled,
        )

    async def mark_plugin_installed(self, discovered_plugin: object) -> object:
        """
        标记插件已安装。

        Args:
            discovered_plugin (object): 已发现插件

        Returns:
            object: 插件模型
        """
        return await self.plugin_service.mark_plugin_installed_services(self.session, discovered_plugin)

    async def build_plugin_purge_plan(self, discovered_plugin: object) -> object:
        """
        构建插件物理清理计划。

        Args:
            discovered_plugin (object): 已发现插件

        Returns:
            object: 插件物理清理计划
        """
        return await self.plugin_service.build_plugin_purge_plan_services(self.session, discovered_plugin)

    async def purge_plugin_metadata(self, discovered_plugin: object) -> object:
        """
        清理插件平台元数据。

        Args:
            discovered_plugin (object): 已发现插件

        Returns:
            object: 插件物理清理计划
        """
        return await self.plugin_service.purge_plugin_services(self.session, discovered_plugin)

    async def build_plugin_purge_plan_by_id(self, plugin_id: str) -> object:
        """
        按插件 ID 构建孤儿元数据清理计划。

        Args:
            plugin_id (str): 插件ID

        Returns:
            object: 插件物理清理计划
        """
        return await self.plugin_service.build_plugin_purge_plan_by_id_services(self.session, plugin_id)

    async def purge_plugin_metadata_by_id(self, plugin_id: str) -> object:
        """
        按插件 ID 清理孤儿元数据。

        Args:
            plugin_id (str): 插件ID

        Returns:
            object: 插件物理清理计划
        """
        return await self.plugin_service.purge_plugin_metadata_by_id_services(self.session, plugin_id)

    async def commit(self) -> None:
        """
        提交生命周期主事务。

        Returns:
            None: None
        """
        await self.session.commit()


class PluginManagementRuntimeGateway:
    """
    插件管理状态运行时基础设施适配器。

    该对象负责将插件运行时端口适配到平台管理状态能力，包括数据库会话、
    插件管理服务、VO 构造和系统命令执行；可被 Web 管理入口和 CLI 共同复用。
    """

    @staticmethod
    def get_async_session_local() -> AsyncSessionFactoryProtocol:
        """
        获取异步数据库会话工厂。

        Returns:
            AsyncSessionFactoryProtocol: 异步数据库会话工厂
        """
        return import_module('config.database').DataSourceRegistry.session

    @staticmethod
    def get_plugin_service() -> type[PluginManagementServiceProtocol]:
        """
        获取插件服务类。

        Returns:
            type[PluginManagementServiceProtocol]: 插件服务类
        """
        return import_module('plugins.core.management.service.service').PluginService

    def open_lifecycle_unit_of_work(self) -> PluginManagementLifecycleUnitOfWork:
        """
        打开插件生命周期主事务工作单元。

        Returns:
            PluginManagementLifecycleUnitOfWork: 插件生命周期主事务工作单元
        """
        return PluginManagementLifecycleUnitOfWork(self.get_async_session_local(), self.get_plugin_service())

    async def list_plugin_states(self) -> list[PluginStateRecord]:
        """
        获取插件状态列表。

        Returns:
            list[PluginStateRecord]: 插件状态列表
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            return await plugin_service.get_plugin_list_services(session)

    async def get_plugin_state(self, plugin_id: str) -> PluginStateRecord | None:
        """
        获取插件状态。

        Args:
            plugin_id (str): 插件ID

        Returns:
            PluginStateRecord | None: 插件状态
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            return await plugin_service.plugin_detail_services(session, plugin_id)

    @staticmethod
    def build_operation_log_export_query(export_limit: int) -> 'PluginOperationLogExportQueryModel':
        """
        构建插件操作日志导出查询对象。

        Args:
            export_limit (int): 导出数量上限

        Returns:
            PluginOperationLogExportQueryModel: 插件操作日志导出查询对象
        """
        plugin_vo = import_module('plugins.core.management.entity.vo.schemas')
        return plugin_vo.PluginOperationLogExportQueryModel(exportLimit=export_limit)

    @staticmethod
    def build_config_update(values: dict[str, PluginConfigValue]) -> 'PluginConfigUpdateModel':
        """
        构建插件配置更新对象。

        Args:
            values (dict[str, PluginConfigValue]): 配置键值

        Returns:
            PluginConfigUpdateModel: 插件配置更新对象
        """
        plugin_vo = import_module('plugins.core.management.entity.vo.schemas')
        return plugin_vo.PluginConfigUpdateModel(values=values)

    async def get_plugin_config(
        self,
        discovered_plugin: object,
        *,
        reveal_secret: bool = False,
    ) -> list['PluginConfigValueModel']:
        """
        获取插件配置。

        Args:
            discovered_plugin (object): 已发现插件
            reveal_secret (bool): 是否展示敏感配置原值

        Returns:
            list['PluginConfigValueModel']: 插件配置列表
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            configs = await plugin_service.get_plugin_config_services(
                session,
                discovered_plugin,
                reveal_secret=reveal_secret,
            )
            return configs

    async def update_plugin_config(
        self,
        discovered_plugin: object,
        values: dict[str, PluginConfigValue],
    ) -> list['PluginConfigValueModel']:
        """
        更新插件配置。

        Args:
            discovered_plugin (object): 已发现插件
            values (dict[str, PluginConfigValue]): 配置键值

        Returns:
            list['PluginConfigValueModel']: 插件配置列表
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            await self._ensure_plugin_installed(session, plugin_service, discovered_plugin.manifest.id)
            configs = await plugin_service.update_plugin_config_services(
                session,
                discovered_plugin,
                self.build_config_update(values),
            )
            await session.commit()
            return configs

    async def set_plugin_config(
        self,
        discovered_plugin: object,
        values: dict[str, PluginConfigValue],
        *,
        audit_operation: str,
        success_message: str,
    ) -> list['PluginConfigValueModel']:
        """
        在同一事务中更新插件配置并记录审计日志。

        Args:
            discovered_plugin (object): 已发现插件
            values (dict[str, PluginConfigValue]): 配置键值
            audit_operation (str): 审计操作类型
            success_message (str): 操作成功提示

        Returns:
            list['PluginConfigValueModel']: 插件配置列表
        """
        from plugins.core.runtime.support import PluginConfigPayloadBuilder  # noqa: PLC0415

        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            await self._ensure_plugin_installed(session, plugin_service, discovered_plugin.manifest.id)
            before_configs = await plugin_service.get_plugin_config_services(
                session,
                discovered_plugin,
                reveal_secret=True,
            )
            configs = await plugin_service.update_plugin_config_services(
                session,
                discovered_plugin,
                self.build_config_update(values),
            )
            audit_payload = PluginConfigPayloadBuilder.build_audit_payload(
                discovered_plugin.manifest.id,
                operation=audit_operation,
                values=values,
                before_configs=before_configs,
                after_configs=configs,
                message=success_message,
            )
            await plugin_service.add_plugin_operation_log_services(
                session,
                audit_payload,
                dry_run=False,
                continue_on_error=False,
            )
            await session.commit()
            return configs

    @staticmethod
    async def _ensure_plugin_installed(
        session: object,
        plugin_service: type[PluginManagementServiceProtocol],
        plugin_id: str,
    ) -> None:
        """
        拒绝为尚未安装的插件创建或更新持久化配置。

        Args:
            session (object): 数据库会话
            plugin_service (type[PluginManagementServiceProtocol]): 插件管理服务类
            plugin_id (str): 插件ID

        Returns:
            None: None

        Raises:
            ValueError: 插件尚未安装
        """
        if not await plugin_service.is_plugin_installed_services(session, plugin_id):
            raise ValueError(f'插件尚未安装，不能修改配置：{plugin_id}')

    async def add_plugin_operation_log(
        self,
        payload: Mapping[str, object],
        *,
        dry_run: bool,
        continue_on_error: bool,
    ) -> None:
        """
        记录插件操作审计日志。

        Args:
            payload (Mapping[str, object]): 操作日志负载
            dry_run (bool): 是否预演
            continue_on_error (bool): 失败后是否继续

        Returns:
            None: None
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            await plugin_service.add_plugin_operation_log_services(
                session,
                dict(payload),
                dry_run=dry_run,
                continue_on_error=continue_on_error,
            )
            await session.commit()

    async def list_plugin_operation_logs(self, *, export_limit: int) -> list['PluginOperationLogDetailModel']:
        """
        获取插件操作审计日志列表。

        Args:
            export_limit (int): 导出数量上限

        Returns:
            list['PluginOperationLogDetailModel']: 插件操作日志详情列表
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            return await plugin_service.get_plugin_operation_log_export_list_services(
                session,
                self.build_operation_log_export_query(export_limit),
            )

    async def mark_plugin_error(
        self,
        plugin_id: str,
        error_message: str,
    ) -> bool:
        """
        标记插件错误状态。

        Args:
            plugin_id (str): 插件ID
            error_message (str): 错误信息

        Returns:
            bool: 是否标记成功
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            result = await plugin_service.mark_plugin_error_services(session, plugin_id, error_message)
            if getattr(result, 'is_success', False):
                await session.commit()
                return True
            return False

    async def list_plugin_migrations(
        self,
        plugin_id: str,
        status: str | None = None,
    ) -> list['PluginMigrationModel']:
        """
        查询插件 migration 历史。

        Args:
            plugin_id (str): 插件ID
            status (str | None): 执行状态

        Returns:
            list['PluginMigrationModel']: 插件 migration 历史列表
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            return await plugin_service.get_plugin_migration_list_services(session, plugin_id, status)

    async def get_plugin_migration(
        self,
        plugin_id: str,
        migration_path: str,
    ) -> 'PluginMigrationModel | None':
        """
        获取插件 migration 历史。

        Args:
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径

        Returns:
            PluginMigrationModel | None: 插件 migration 历史
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            return await plugin_service.get_plugin_migration_services(session, plugin_id, migration_path)

    async def mark_plugin_migration_status(
        self,
        plugin_id: str,
        migration_path: str,
        status: str,
        error_message: str | None = None,
    ) -> 'PluginMigrationModel | None':
        """
        人工标记插件 migration 历史状态。

        Args:
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            status (str): 执行状态
            error_message (str | None): 失败错误信息

        Returns:
            PluginMigrationModel | None: 插件 migration 历史
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            migration = await plugin_service.mark_plugin_migration_status_services(
                session,
                plugin_id,
                migration_path,
                status,
                error_message,
            )
            if migration:
                await session.commit()
            return migration

    async def build_plugin_purge_plan(self, discovered_plugin: object) -> object:
        """
        构建插件物理清理计划。

        Args:
            discovered_plugin (object): 已发现插件

        Returns:
            object: 插件物理清理计划
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            return await plugin_service.build_plugin_purge_plan_services(session, discovered_plugin)

    async def set_plugin_enabled_state(
        self,
        plugin_id: str,
        enabled: bool,
        discovered_plugin: object | None = None,
    ) -> object:
        """
        更新插件启停状态，并在启用时同步插件菜单。

        Args:
            plugin_id (str): 插件ID
            enabled (bool): 是否启用
            discovered_plugin (object | None): 已发现插件

        Returns:
            object: 操作响应
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            response = await plugin_service.update_plugin_enabled_services(
                session,
                plugin_id,
                enabled,
                discovered_plugin,
            )
            if getattr(response, 'is_success', False):
                if enabled and discovered_plugin is not None:
                    await plugin_service.install_plugin_menu_services(session, discovered_plugin, enabled=True)
                await session.commit()
            return response

    async def mark_plugin_uninstalled_state(self, plugin_id: str) -> object:
        """
        标记插件安全卸载。

        Args:
            plugin_id (str): 插件ID

        Returns:
            object: 操作响应
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as session:
            response = await plugin_service.mark_plugin_uninstalled_services(session, plugin_id)
            if getattr(response, 'is_success', False):
                await session.commit()
            return response

    async def run_plugin_migrations(self, discovered_plugin: object) -> object:
        """
        使用独立执行事务运行插件 migration。

        Args:
            discovered_plugin (object): 已发现插件

        Returns:
            object: migration 执行结果列表
        """
        async_session_local = self.get_async_session_local()
        plugin_service = self.get_plugin_service()
        async with async_session_local() as migration_session:
            return await PluginMigrationRunner(
                discovered_plugin,
                PluginDatabaseMigrationHistoryStore.with_model_gateway(
                    plugin_service,
                    self,
                    async_session_local,
                ),
                manage_execution_transaction=True,
            ).run(migration_session)

    @staticmethod
    def build_migration_record(
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
        status: str = 'success',
        error_message: str | None = None,
    ) -> 'PluginMigrationModel':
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
        plugin_vo = import_module('plugins.core.management.entity.vo.schemas')
        return plugin_vo.PluginMigrationModel(
            pluginId=plugin_id,
            migrationPath=migration_path,
            migrationChecksum=checksum,
            version=version,
            statementCount=statement_count,
            status=status,
            errorMessage=error_message,
        )

    @staticmethod
    def run_command(
        command: list[str],
        workdir: str,
        *,
        timeout: int | None = None,
        output_callback: PluginCommandOutputCallback | None = None,
    ) -> subprocess.CompletedProcess[str]:
        """
        执行系统命令。

        Args:
            command (list[str]): 命令参数列表
            workdir (str): 命令工作目录
            timeout (int | None): 命令超时时间
            output_callback (PluginCommandOutputCallback | None): 实时输出回调

        Returns:
            subprocess.CompletedProcess[str]: 命令执行结果
        """
        return run_plugin_command(
            command,
            workdir,
            timeout=timeout,
            output_callback=output_callback,
        )
