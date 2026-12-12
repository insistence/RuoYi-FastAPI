"""
插件模块：migration。

公开接口（按定义顺序）:
    PluginMigrationUseCase: 插件 migration 历史查询和人工恢复 use case。
        list_plugin_migrations: 查询插件 migration 历史。
        mark_plugin_migration_status: 人工标记插件 migration 状态。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Literal  # noqa: I001

from plugins.core.runtime.support import PluginRuntimePayloadBuilder

from .dependency_container import PluginRuntimeDependencies


MigrationRecoveryStatus = Literal['success', 'failed']
MIGRATION_MANUAL_TRANSITIONS: dict[MigrationRecoveryStatus, set[str]] = {
    'success': {'running', 'failed', 'unknown'},
    'failed': {'running', 'unknown'},
}


class PluginMigrationUseCase:
    """插件 migration 历史查询和人工恢复 use case。"""

    def __init__(self, dependencies: PluginRuntimeDependencies) -> None:
        """
        初始化插件 migration use case。

        Args:
            dependencies (PluginRuntimeDependencies): 插件运行时依赖容器

        Returns:
            None: 无返回值。
        """
        self.dependencies = dependencies

    async def list_plugin_migrations(
        self,
        plugin_id: str,
        status: str | None = None,
    ) -> dict[str, object]:
        """
        查询插件 migration 历史。

        Args:
            plugin_id (str): 插件ID
            status (str | None): 执行状态

        Returns:
            dict[str, object]: 插件 migration 历史负载
        """
        try:
            migrations = await self.dependencies.migration_history_gateway.list_plugin_migrations(plugin_id, status)

            return {
                'ok': True,
                'message': '插件 migration 历史查询完成',
                'pluginId': plugin_id,
                'status': status,
                'count': len(migrations),
                'migrations': [self._dump_migration_model(migration) for migration in migrations],
            }
        except Exception as exc:
            return PluginRuntimePayloadBuilder.build_exception_payload(
                '查询插件 migration 历史失败',
                exc,
                plugin_id=plugin_id,
            )

    async def mark_plugin_migration_status(
        self,
        plugin_id: str,
        migration_path: str,
        status: MigrationRecoveryStatus,
        *,
        note: str | None = None,
    ) -> dict[str, object]:
        """
        人工标记插件 migration 状态。

        Args:
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            status (MigrationRecoveryStatus): 目标状态
            note (str | None): 人工恢复备注

        Returns:
            dict[str, object]: 插件 migration 状态标记负载
        """
        try:
            error_message = None if status == 'success' else note or '人工标记为失败'
            existing_migration = await self.dependencies.migration_history_gateway.get_plugin_migration(
                plugin_id,
                migration_path,
            )
            if not existing_migration:
                return PluginRuntimePayloadBuilder.build_invalid_operation_payload(
                    plugin_id,
                    f'migration_mark_{status}',
                    message='插件 migration 历史不存在',
                )
            current_status = getattr(existing_migration, 'status', 'success') or 'success'
            if current_status not in MIGRATION_MANUAL_TRANSITIONS[status]:
                label = '成功' if status == 'success' else '失败'
                return PluginRuntimePayloadBuilder.build_invalid_operation_payload(
                    plugin_id,
                    f'migration_mark_{status}',
                    message=f'插件 migration 当前状态为 {current_status}，不能人工标记为{label}',
                )
            migration = await self.dependencies.migration_history_gateway.mark_plugin_migration_status(
                plugin_id,
                migration_path,
                status,
                error_message,
            )
            if not migration:
                return PluginRuntimePayloadBuilder.build_invalid_operation_payload(
                    plugin_id,
                    f'migration_mark_{status}',
                    message='插件 migration 历史不存在',
                )

            label = '成功' if status == 'success' else '失败'
            payload = {
                'ok': True,
                'message': f'插件 migration 已人工标记为{label}',
                'operation': f'migration_mark_{status}',
                'pluginId': plugin_id,
                'migrationPath': migration_path,
                'status': status,
                'migration': self._dump_migration_model(migration),
            }
            if note:
                payload['note'] = note
            return payload
        except Exception as exc:
            return PluginRuntimePayloadBuilder.build_exception_payload(
                '人工标记插件 migration 状态失败',
                exc,
                plugin_id=plugin_id,
            )

    @staticmethod
    def _dump_migration_model(migration: object) -> dict[str, object]:
        """
        序列化 migration 历史模型。

        Args:
            migration (object): migration 历史模型

        Returns:
            dict[str, object]: migration 历史字典
        """
        model_dump = getattr(migration, 'model_dump', None)
        if callable(model_dump):
            return model_dump(by_alias=True)

        return {
            'pluginId': getattr(migration, 'plugin_id', None),
            'migrationPath': getattr(migration, 'migration_path', None),
            'migrationChecksum': getattr(migration, 'migration_checksum', None),
            'version': getattr(migration, 'version', None),
            'statementCount': getattr(migration, 'statement_count', 0),
            'status': getattr(migration, 'status', None),
            'errorMessage': getattr(migration, 'error_message', None),
            'attemptCount': getattr(migration, 'attempt_count', 0),
            'startedTime': getattr(migration, 'started_time', None),
            'finishedTime': getattr(migration, 'finished_time', None),
            'createTime': getattr(migration, 'create_time', None),
            'updateTime': getattr(migration, 'update_time', None),
        }
