"""
自动化测试：commands。

公开接口（按定义顺序）:
    test_wizard_help_lists_supported_subcommands: Verify wizard help lists supported subcommands.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from pathlib import Path
from types import ModuleType

from pytest import MonkeyPatch
from typer.testing import CliRunner


def test_wizard_help_lists_supported_subcommands(
    monkeypatch: MonkeyPatch,
    backend_dir: Path,
    cli_main: ModuleType,
) -> None:
    """
    Verify wizard help lists supported subcommands.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。
        backend_dir (Path): 后端项目目录。
        cli_main (ModuleType): Cli main 参数。

    Returns:
        None: 无返回值。
    """
    runner = CliRunner()
    monkeypatch.chdir(backend_dir)

    result = runner.invoke(cli_main.CLI_APPLICATION_BUILDER.build(), ['wizard', '--help'])

    assert result.exit_code == 0
    assert 'app-run' in result.stdout
    assert 'db-upgrade' in result.stdout
    assert 'cache-clear' in result.stdout
    assert 'gen-export' in result.stdout
    assert 'gen-import' in result.stdout
    assert 'prod-check' in result.stdout
