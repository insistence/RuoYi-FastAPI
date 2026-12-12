"""
自动化测试：app bootstrap。

公开接口（按定义顺序）:
    FakeRuntimeEnvironment: Fake runtime environment 对象。
        get_backend_dir: Get backend dir.
        get_python_executable: Get python executable.
    test_exec_app_run_command_waits_for_child_process_on_windows: Verify exec app run command waits for child process on
        windows.
    test_exec_app_run_command_returns_interrupt_exit_code_on_windows: Verify exec app run command returns interrupt exit
        code on windows.
    test_exec_app_run_command_uses_exec_on_posix: Verify exec app run command uses exec on posix.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import subprocess  # noqa: I001

import pytest
from pytest import MonkeyPatch

from cli import bootstrap
from cli.bootstrap import AppBootstrapService
from cli.runtime.base import RuntimeEnvironmentService


CHILD_EXIT_CODE = 7
INTERRUPT_EXIT_CODE = 130


class FakeRuntimeEnvironment(RuntimeEnvironmentService):
    """Fake runtime environment 对象。"""

    @staticmethod
    def get_backend_dir() -> str:
        """
        Get backend dir.

        Returns:
            str: 查询或读取的结果。
        """
        return 'C:\\project\\ruoyi-fastapi-backend'

    @staticmethod
    def get_python_executable() -> str:
        """
        Get python executable.

        Returns:
            str: 查询或读取的结果。
        """
        return 'C:\\Python\\python.exe'


def test_exec_app_run_command_waits_for_child_process_on_windows(monkeypatch: MonkeyPatch) -> None:
    """
    Verify exec app run command waits for child process on windows.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    service = AppBootstrapService(runtime_environment=FakeRuntimeEnvironment())
    expected_command = [
        'C:\\Python\\python.exe',
        'C:\\project\\ruoyi-fastapi-backend\\app.py',
        '--env',
        'dev',
    ]
    captured: dict[str, object] = {}

    def fake_run(command: list[str], *, check: bool) -> subprocess.CompletedProcess[str]:
        """
        Fake run.

        Args:
            command (list[str]): Command 参数。
            check (bool): Check 参数。

        Returns:
            subprocess.CompletedProcess[str]: 处理结果。
        """
        captured['command'] = command
        captured['check'] = check
        return subprocess.CompletedProcess(command, CHILD_EXIT_CODE)

    monkeypatch.setattr(bootstrap, '_IS_WINDOWS', True)
    monkeypatch.setattr(bootstrap.subprocess, 'run', fake_run)

    with pytest.raises(SystemExit) as exit_info:
        service.exec_app_run_command('dev')

    assert exit_info.value.code == CHILD_EXIT_CODE
    assert captured == {'command': expected_command, 'check': False}


def test_exec_app_run_command_returns_interrupt_exit_code_on_windows(monkeypatch: MonkeyPatch) -> None:
    """
    Verify exec app run command returns interrupt exit code on windows.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    service = AppBootstrapService(runtime_environment=FakeRuntimeEnvironment())

    def fake_run(command: list[str], *, check: bool) -> subprocess.CompletedProcess[str]:
        """
        Fake run.

        Args:
            command (list[str]): Command 参数。
            check (bool): Check 参数。

        Returns:
            subprocess.CompletedProcess[str]: 处理结果。

        Raises:
            KeyboardInterrupt: 未满足当前函数显式校验的约束时抛出。
        """
        raise KeyboardInterrupt

    monkeypatch.setattr(bootstrap, '_IS_WINDOWS', True)
    monkeypatch.setattr(bootstrap.subprocess, 'run', fake_run)

    with pytest.raises(SystemExit) as exit_info:
        service.exec_app_run_command('dev')

    assert exit_info.value.code == INTERRUPT_EXIT_CODE


def test_exec_app_run_command_uses_exec_on_posix(monkeypatch: MonkeyPatch) -> None:
    """
    Verify exec app run command uses exec on posix.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    service = AppBootstrapService(runtime_environment=FakeRuntimeEnvironment())
    captured: dict[str, object] = {}

    def fake_execvp(executable: str, command: list[str]) -> None:
        """
        Fake execvp.

        Args:
            executable (str): Executable 参数。
            command (list[str]): Command 参数。

        Returns:
            None: 无返回值。
        """
        captured['executable'] = executable
        captured['command'] = command

    monkeypatch.setattr(bootstrap, '_IS_WINDOWS', False)
    monkeypatch.setattr(bootstrap.os, 'execvp', fake_execvp)

    service.exec_app_run_command('prod')

    assert captured == {
        'executable': 'C:\\Python\\python.exe',
        'command': [
            'C:\\Python\\python.exe',
            'C:\\project\\ruoyi-fastapi-backend\\app.py',
            '--env',
            'prod',
        ],
    }
