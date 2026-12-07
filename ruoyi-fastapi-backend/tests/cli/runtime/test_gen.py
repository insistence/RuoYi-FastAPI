from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest
from typer.testing import CliRunner

from cli.context import CliContext
from cli.exit_codes import ARGUMENT_ERROR
from cli.groups.gen import command as gen_command
from cli.groups.gen.controller import GenCommandController
from cli.runtime.gen import GenRuntimeService
from cli.runtime.gen.gateway import GenInfrastructureGateway
from cli.runtime.gen.support import GenDomainSupport

REDIS_UNUSED = 'unused'


def test_gen_domain_support_resolves_sql_text_from_argument() -> None:
    """校验代码生成领域支持对象会优先使用直接传入的 SQL 文本。"""
    support = GenDomainSupport(GenInfrastructureGateway())

    payload = support.resolve_sql_text(' CREATE TABLE demo(id bigint); ', '')

    assert payload == 'CREATE TABLE demo(id bigint);'


def test_gen_domain_support_resolve_sql_text_rejects_invalid_inputs(tmp_path: Path) -> None:
    """校验代码生成领域支持对象会拒绝无效 SQL 输入组合。"""
    support = GenDomainSupport(GenInfrastructureGateway())
    sql_file = tmp_path / 'demo.sql'
    sql_file.write_text('select 1', encoding='utf-8')

    try:
        support.resolve_sql_text('select 1', str(sql_file))
    except ValueError as exc:
        assert '必须且只能传入 --sql 或 --sql-file 其中一种方式' in str(exc)
    else:
        raise AssertionError('expected ValueError for conflicting SQL inputs')


def test_gen_domain_support_writes_export_zip(tmp_path: Path) -> None:
    """校验代码生成领域支持对象会写出导出压缩包。"""
    support = GenDomainSupport(GenInfrastructureGateway())
    target_file = tmp_path / 'exports' / 'gen.zip'

    output_path = support.write_export_zip(str(target_file), b'zip-content')

    assert output_path == str(target_file.resolve())
    assert target_file.read_bytes() == b'zip-content'


@pytest.mark.asyncio
async def test_gen_runtime_service_export_code_dry_run_returns_preview_payload() -> None:
    """校验代码生成运行时在 dry-run 导出时会返回结构化预览结果。"""
    gateway = GenInfrastructureGateway()
    service = GenRuntimeService(infrastructure_gateway=gateway)

    def _fake_get_gen_config() -> SimpleNamespace:
        """
        创建测试使用的 ``SimpleNamespace`` 实例。

        :return: 测试使用的 ``SimpleNamespace`` 实例
        """
        return SimpleNamespace(allow_overwrite=True, GEN_PATH='/tmp/gen')

    object.__setattr__(gateway, 'get_gen_config', _fake_get_gen_config)

    payload = await service.export_code(['sys_user', 'sys_role'], mode='zip', dry_run=True)

    assert payload['ok'] is True
    assert payload['dryRun'] is True
    assert payload['tableNames'] == ['sys_user', 'sys_role']
    assert payload['outputFile'].endswith('gen_code_sys_user_sys_role.zip')


@pytest.mark.asyncio
async def test_gen_runtime_service_import_tables_requires_at_least_one_table() -> None:
    """校验代码生成运行时在未传入表名时会返回参数错误。"""
    service = GenRuntimeService()

    payload = await service.import_tables([])

    assert payload['ok'] is False
    assert payload['exit_code'] == ARGUMENT_ERROR
    assert payload['message'] == '至少需要传入一个表名'


@pytest.mark.parametrize(
    ('arguments', 'service_method'),
    [
        (['db-list'], 'get_gen_db_table_list_services'),
        (['list'], 'get_gen_table_list_services'),
        (['sync-db', 'orders', '--yes'], 'sync_db_services'),
        (['import-table', 'orders', '--yes'], 'get_gen_db_table_list_by_name_services'),
        (['create-table', '--sql', 'CREATE TABLE orders (id int)', '--yes'], 'create_table_services'),
        (['export', 'orders', '--yes'], 'batch_gen_code_services'),
        (['export', 'orders', '--mode=local', '--yes'], 'generate_code_services'),
    ],
)
def test_gen_command_routes_named_source(
    arguments: list[str], service_method: str, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    """从命令入口核对元数据会话和各查询或写入所选的业务数据源。"""
    gateway = GenInfrastructureGateway()
    table_service = MagicMock()
    success = SimpleNamespace(is_success=True, message='成功')
    table_service.get_gen_db_table_list_services = AsyncMock(return_value=[])
    table_service.get_gen_table_list_services = AsyncMock(return_value=[])
    table_service.get_gen_db_table_list_by_name_services = AsyncMock(
        return_value=[SimpleNamespace(table_name='orders')]
    )
    table_service.import_gen_table_services = AsyncMock(return_value=success)
    table_service.sync_db_services = AsyncMock(return_value=success)
    table_service.create_table_services = AsyncMock(return_value=success)
    table_service.generate_code_services = AsyncMock(return_value=success)
    table_service.batch_gen_code_services = AsyncMock(return_value=b'zip')
    session_factory = MagicMock()
    database_config = MagicMock(return_value=SimpleNamespace(sqlglot_parse_dialect='postgres'))
    monkeypatch.setattr(gateway, 'get_async_session_local', lambda: session_factory)
    monkeypatch.setattr(gateway, 'get_gen_table_service', lambda: table_service)
    monkeypatch.setattr(
        gateway, 'get_gen_config', lambda: SimpleNamespace(allow_overwrite=True, GEN_PATH=str(tmp_path))
    )
    monkeypatch.setattr(gateway, 'get_database_config', database_config)
    service = GenRuntimeService(infrastructure_gateway=gateway)
    context_factory = MagicMock()
    context_factory.build_readonly.return_value = CliContext(output='json')
    context_factory.build_dangerous.return_value = CliContext(output='json')
    controller = GenCommandController(context_factory=context_factory, runtime_service=service)
    monkeypatch.setattr(gen_command, '_GEN_COMMAND_CONTROLLER', controller)
    output_args = ['--output-file', str(tmp_path / 'orders.zip')] if service_method == 'batch_gen_code_services' else []
    result = CliRunner().invoke(gen_command.app, [*arguments, *output_args, '--data-source=warehouse', '--output=json'])

    assert result.exit_code == 0, result.output
    session_factory.assert_called_once_with()
    args = getattr(table_service, service_method).await_args.args
    if arguments[0] in ('list', 'db-list'):
        assert args[1].data_source_name == 'warehouse'
    else:
        assert args[-1] == 'warehouse'
    if arguments[0] == 'create-table':
        database_config.assert_called_once_with('warehouse')


@pytest.mark.asyncio
@pytest.mark.parametrize('matched', [[], ['orders']])
async def test_gen_import_rejects_missing_tables_without_partial_write(
    matched: list[str], monkeypatch: pytest.MonkeyPatch
) -> None:
    """导入请求含缺失物理表时列出差异且保留原有配置。"""
    gateway = GenInfrastructureGateway()
    table_service = MagicMock()
    table_service.get_gen_db_table_list_by_name_services = AsyncMock(
        return_value=[SimpleNamespace(table_name=name) for name in matched]
    )
    monkeypatch.setattr(gateway, 'get_gen_table_service', lambda: table_service)
    monkeypatch.setattr(gateway, 'get_async_session_local', MagicMock())
    service = GenRuntimeService(infrastructure_gateway=gateway)

    payload = await service.import_tables(['orders', 'unknown', ' orders '], source_name='warehouse')

    assert payload['exit_code'] == ARGUMENT_ERROR
    assert payload['requestedTables'] == ['orders', 'unknown']
    assert payload['matchedTables'] == matched
    assert payload['missingTables'] == (['unknown'] if matched else ['orders', 'unknown'])
    table_service.import_gen_table_services.assert_not_called()
