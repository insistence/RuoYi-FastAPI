"""
自动化测试：json output suppression。

公开接口（按定义顺序）:
    test_config_doctor_json_stdout_is_not_polluted_by_sqlalchemy_logs: 校验 JSON 输出模式下不会混入 SQLAlchemy engine
        日志。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import subprocess
from collections.abc import Callable


def test_config_doctor_json_stdout_is_not_polluted_by_sqlalchemy_logs(
    run_cli_command: Callable[..., subprocess.CompletedProcess[str]],
) -> None:
    """
    校验 JSON 输出模式下不会混入 SQLAlchemy engine 日志。

    Args:
        run_cli_command (Callable[..., subprocess.CompletedProcess[str]]): CLI 子进程执行器

    Returns:
        None: None
    """
    completed = run_cli_command('config', 'doctor', '--env=dev', '--output=json')

    assert 'sqlalchemy.engine.Engine' not in completed.stdout
    assert 'SELECT DATABASE()' not in completed.stdout
    assert completed.stdout.lstrip().startswith('{')
