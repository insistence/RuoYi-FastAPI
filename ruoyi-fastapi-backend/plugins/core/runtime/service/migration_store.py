"""
插件模块：migration store。

公开接口（按定义顺序）:
    PluginDatabaseMigrationHistoryStore: 插件数据库 migration 历史存储。
        with_model_gateway: 使用模型工厂网关构建 migration 历史存储。
        get_record: 获取 migration 执行历史。
        record_running: 记录 migration 开始执行。
        record_success: 记录 migration 成功执行历史。
        record_failure: 记录 migration 执行失败历史。
    PluginMigrationHistoryGatewayStore: 插件 migration 历史查询端口适配器。
        get_record: 获取 migration 执行历史。
        record_running: 禁止通过预检查询适配器写入 running 历史。
        record_success: 禁止通过预检查询适配器写入 success 历史。
        record_failure: 禁止通过预检查询适配器写入 failed 历史。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import TYPE_CHECKING, Any  # noqa: I001

from plugins.core.lifecycle.migration import PluginMigrationHistoryRecord, PluginMigrationHistoryStore

from .gateway import (
    AsyncSessionFactoryProtocol,
    PluginManagementModelGateway,
    PluginManagementServiceProtocol,
    PluginMigrationHistoryGateway,
)


if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession


class PluginDatabaseMigrationHistoryStore(PluginMigrationHistoryStore):
    """
    插件数据库 migration 历史存储。

    使用 Adapter 模式将插件 core runner 需要的历史接口适配到外部 migration 历史服务。
    """

    def __init__(
        self,
        plugin_service: type[PluginManagementServiceProtocol],
        async_session_local: AsyncSessionFactoryProtocol | None = None,
    ) -> None:
        """
        初始化插件数据库 migration 历史存储。

        Args:
            plugin_service (type[PluginManagementServiceProtocol]): 插件服务类
            async_session_local (AsyncSessionFactoryProtocol | None): 独立数据库会话工厂

        Returns:
            None: None
        """
        self.plugin_service = plugin_service
        self.model_gateway: PluginManagementModelGateway | None = None
        self.async_session_local = async_session_local

    @classmethod
    def with_model_gateway(
        cls,
        plugin_service: type[PluginManagementServiceProtocol],
        model_gateway: PluginManagementModelGateway,
        async_session_local: AsyncSessionFactoryProtocol | None = None,
    ) -> 'PluginDatabaseMigrationHistoryStore':
        """
        使用模型工厂网关构建 migration 历史存储。

        Args:
            plugin_service (type[PluginManagementServiceProtocol]): 插件服务类
            model_gateway (PluginManagementModelGateway): 插件管理模型工厂网关
            async_session_local (AsyncSessionFactoryProtocol | None): 独立数据库会话工厂

        Returns:
            PluginDatabaseMigrationHistoryStore: migration 历史存储
        """
        store = cls(plugin_service, async_session_local)
        store.model_gateway = model_gateway
        return store

    async def get_record(
        self,
        query_db: 'AsyncSession',
        plugin_id: str,
        migration_path: str,
    ) -> PluginMigrationHistoryRecord | None:
        """
        获取 migration 执行历史。

        Args:
            query_db (AsyncSession): orm对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径

        Returns:
            PluginMigrationHistoryRecord | None: migration 执行历史
        """
        plugin_migration = await self.plugin_service.get_plugin_migration_services(
            query_db,
            plugin_id,
            migration_path,
        )
        if not plugin_migration:
            return None
        return _build_migration_history_record(plugin_migration)

    async def record_running(
        self,
        query_db: 'AsyncSession',
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
    ) -> None:
        """
        记录 migration 开始执行。

        Args:
            query_db (AsyncSession): orm对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            checksum (str): 内容校验值
            version (str): 执行时插件版本
            statement_count (int): SQL 语句数量

        Returns:
            None: None

        Raises:
            RuntimeError: 插件运行时缺少 migration 历史记录模型网关
        """
        if self.model_gateway is None:
            raise RuntimeError('插件运行时缺少 migration 历史记录模型网关')
        await self._add_plugin_migration(
            query_db,
            self.model_gateway.build_migration_record(
                plugin_id,
                migration_path,
                checksum,
                version,
                statement_count,
                'running',
            ),
        )

    async def record_success(
        self,
        query_db: 'AsyncSession',
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
    ) -> None:
        """
        记录 migration 成功执行历史。

        Args:
            query_db (AsyncSession): orm对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            checksum (str): 内容校验值
            version (str): 执行时插件版本
            statement_count (int): SQL 语句数量

        Returns:
            None: None

        Raises:
            RuntimeError: 插件运行时缺少 migration 历史记录模型网关
        """
        if self.model_gateway is None:
            raise RuntimeError('插件运行时缺少 migration 历史记录模型网关')
        await self._add_plugin_migration(
            query_db,
            self.model_gateway.build_migration_record(
                plugin_id,
                migration_path,
                checksum,
                version,
                statement_count,
            ),
        )

    async def record_failure(
        self,
        query_db: 'AsyncSession',
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
        error_message: str,
    ) -> None:
        """
        记录 migration 执行失败历史。

        Args:
            query_db (AsyncSession): orm对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            checksum (str): 内容校验值
            version (str): 执行时插件版本
            statement_count (int): SQL 语句数量
            error_message (str): 失败错误信息

        Returns:
            None: None

        Raises:
            RuntimeError: 插件运行时缺少 migration 历史记录模型网关
        """
        if self.model_gateway is None:
            raise RuntimeError('插件运行时缺少 migration 历史记录模型网关')
        await self._add_plugin_migration(
            query_db,
            self.model_gateway.build_migration_record(
                plugin_id,
                migration_path,
                checksum,
                version,
                statement_count,
                'failed',
                error_message,
            ),
        )

    async def _add_plugin_migration(
        self,
        query_db: 'AsyncSession',
        plugin_migration: object,
    ) -> None:
        """
        写入 migration 历史，优先使用独立会话提交。

        Args:
            query_db (AsyncSession): 当前生命周期 orm对象
            plugin_migration (object): migration 历史模型

        Returns:
            None: None
        """
        if self.async_session_local is None:
            await self.plugin_service.add_plugin_migration_services(query_db, plugin_migration)
            return

        async with self.async_session_local() as session:
            await self.plugin_service.add_plugin_migration_services(session, plugin_migration)
            await session.commit()


class PluginMigrationHistoryGatewayStore(PluginMigrationHistoryStore):
    """
    插件 migration 历史查询端口适配器。

    仅用于生命周期脚本预检读取历史状态，执行期写入仍由 PluginDatabaseMigrationHistoryStore 负责。
    """

    def __init__(self, migration_history_gateway: PluginMigrationHistoryGateway) -> None:
        """
        初始化 migration 历史查询适配器。

        Args:
            migration_history_gateway (PluginMigrationHistoryGateway): migration 历史查询端口

        Returns:
            None: None
        """
        self.migration_history_gateway = migration_history_gateway

    async def get_record(
        self,
        query_db: Any,
        plugin_id: str,
        migration_path: str,
    ) -> PluginMigrationHistoryRecord | None:
        """
        获取 migration 执行历史。

        Args:
            query_db (Any): 预检上下文占位对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径

        Returns:
            PluginMigrationHistoryRecord | None: migration 执行历史
        """
        plugin_migration = await self.migration_history_gateway.get_plugin_migration(plugin_id, migration_path)
        if not plugin_migration:
            return None
        return _build_migration_history_record(plugin_migration)

    async def record_running(
        self,
        query_db: Any,
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
    ) -> None:
        """
        禁止通过预检查询适配器写入 running 历史。

        Args:
            query_db (Any): 预检上下文占位对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            checksum (str): 内容校验值
            version (str): 执行时插件版本
            statement_count (int): SQL 语句数量

        Raises:
            RuntimeError: 该适配器不支持写入

        Returns:
            None: 无返回值。
        """
        raise RuntimeError('migration 历史查询适配器不支持写入执行历史')

    async def record_success(
        self,
        query_db: Any,
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
    ) -> None:
        """
        禁止通过预检查询适配器写入 success 历史。

        Args:
            query_db (Any): 预检上下文占位对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            checksum (str): 内容校验值
            version (str): 执行时插件版本
            statement_count (int): SQL 语句数量

        Raises:
            RuntimeError: 该适配器不支持写入

        Returns:
            None: 无返回值。
        """
        raise RuntimeError('migration 历史查询适配器不支持写入执行历史')

    async def record_failure(
        self,
        query_db: Any,
        plugin_id: str,
        migration_path: str,
        checksum: str,
        version: str,
        statement_count: int,
        error_message: str,
    ) -> None:
        """
        禁止通过预检查询适配器写入 failed 历史。

        Args:
            query_db (Any): 预检上下文占位对象
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            checksum (str): 内容校验值
            version (str): 执行时插件版本
            statement_count (int): SQL 语句数量
            error_message (str): 失败错误信息

        Raises:
            RuntimeError: 该适配器不支持写入

        Returns:
            None: 无返回值。
        """
        raise RuntimeError('migration 历史查询适配器不支持写入执行历史')


def _build_migration_history_record(plugin_migration: object) -> PluginMigrationHistoryRecord:
    """
    将管理层 migration 模型转换为 core runner 历史记录。

    Args:
        plugin_migration (object): 管理层 migration 模型

    Returns:
        PluginMigrationHistoryRecord: core migration 历史记录
    """
    migration_checksum = getattr(plugin_migration, 'migration_checksum', None) or getattr(
        plugin_migration,
        'migrationChecksum',
        '',
    )
    return PluginMigrationHistoryRecord(
        checksum=migration_checksum,
        status=getattr(plugin_migration, 'status', 'success'),
        error_message=getattr(plugin_migration, 'error_message', None),
    )
