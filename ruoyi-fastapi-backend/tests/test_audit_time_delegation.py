"""
自动化测试：audit time delegation。

公开接口（按定义顺序）:
    test_plugin_persistence_payload_ignores_client_audit_times: Verify plugin persistence payload ignores client audit
        times.
    test_existing_migration_update_uses_onupdate_not_external_time: Verify existing migration update uses onupdate not
        external time.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from datetime import datetime, timezone

from plugins.core.management.dao.dao import PluginDao
from plugins.core.management.entity.do.models import SysPluginMigration
from plugins.core.management.entity.vo.schemas import PluginMigrationModel, PluginModel


def test_plugin_persistence_payload_ignores_client_audit_times() -> None:
    """
    Verify plugin persistence payload ignores client audit times.

    Returns:
        None: 无返回值。
    """
    now = datetime(2026, 8, 21, 12, 0, 0, tzinfo=timezone.utc)
    payload = PluginDao.dump_plugin_persistence_payload(
        PluginModel(
            pluginId='demo',
            pluginName='Demo',
            version='1.0.0',
            createTime=now,
            updateTime=now,
        )
    )

    assert 'create_time' not in payload
    assert 'update_time' not in payload


def test_existing_migration_update_uses_onupdate_not_external_time() -> None:
    """
    Verify existing migration update uses onupdate not external time.

    Returns:
        None: 无返回值。
    """
    now = datetime(2026, 8, 21, 12, 0, 0, tzinfo=timezone.utc)
    payload = PluginMigrationModel(
        pluginId='demo',
        migrationPath='migrations/001.sql',
        migrationChecksum='checksum',
        updateTime=datetime(2000, 1, 1, tzinfo=timezone.utc),
    ).model_dump(exclude_unset=True)

    PluginDao._apply_migration_observability_payload(payload, SysPluginMigration(), now)

    assert 'update_time' not in payload
