"""
自动化测试：contract config。

公开接口（按定义顺序）:
    test_config_doctor_json_output_has_stable_contract: Verify config doctor json output has stable contract.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import subprocess
from collections.abc import Callable

from cli.exit_codes import DATABASE_ERROR, REDIS_ERROR, RUNTIME_ERROR, SUCCESS


def test_config_doctor_json_output_has_stable_contract(
    run_cli_command: Callable[..., subprocess.CompletedProcess[str]],
    parse_json_stdout: Callable[[subprocess.CompletedProcess[str]], dict],
) -> None:
    """
    Verify config doctor json output has stable contract.

    Args:
        run_cli_command (Callable[..., subprocess.CompletedProcess[str]]): CLI 命令执行测试工具。
        parse_json_stdout (Callable[[subprocess.CompletedProcess[str]], dict]): 标准输出 JSON 解析工具。

    Returns:
        None: 无返回值。
    """
    completed = run_cli_command('config', 'doctor', '--env=dev', '--output=json')
    payload = parse_json_stdout(completed)

    assert completed.returncode in {SUCCESS, REDIS_ERROR, DATABASE_ERROR, RUNTIME_ERROR}
    assert payload['env'] == 'dev'
    assert isinstance(payload['ok'], bool)
    if 'error' in payload:
        assert isinstance(payload['message'], str)
        assert isinstance(payload['error'], str)
        return

    assert set(payload) == {
        'ok',
        'message',
        'databaseCount',
        'cacheCount',
        'missingInCacheCount',
        'orphanInCacheCount',
        'mismatchCount',
        'sampleLimit',
        'missingInCache',
        'orphanInCache',
        'mismatchKeys',
        'env',
    }
    assert isinstance(payload['databaseCount'], int)
    assert isinstance(payload['cacheCount'], int)
    assert isinstance(payload['missingInCache'], list)
    assert isinstance(payload['orphanInCache'], list)
    assert isinstance(payload['mismatchKeys'], list)
