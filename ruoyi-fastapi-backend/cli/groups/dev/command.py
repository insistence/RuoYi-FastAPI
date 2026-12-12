"""
命令行工具模块：command。

公开接口（按定义顺序）:
    lint: 执行 Ruff 格式化与静态检查。
    test: 执行项目测试。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Annotated  # noqa: I001

import typer

from cli.context import EnvOption, OutputOption

from .controller import DevCommandController


app = typer.Typer(
    help='开发相关命令',
    no_args_is_help=True,
    context_settings={'help_option_names': ['-h', '--help']},
)
_DEV_COMMAND_CONTROLLER = DevCommandController()


@app.command('lint', help='执行 Ruff 格式化与静态检查')
def lint(
    targets: Annotated[list[str] | None, typer.Argument(help='待检查路径，可传多个')] = None,
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    check_only: bool = typer.Option(False, '--check-only', help='仅检查，不写回格式化结果'),
    fix: bool = typer.Option(False, '--fix', help='执行 ruff check --fix'),
    unsafe_fixes: bool = typer.Option(False, '--unsafe-fixes', help='允许 Ruff 不安全修复'),
) -> None:
    """
    执行 Ruff 格式化与静态检查。

    Args:
        targets (Annotated[list[str] | None, typer.Argument(help='待检查路径，可传多个')]): 待检查路径列表
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        check_only (bool): 是否仅检查不写回
        fix (bool): 是否自动修复可修复问题
        unsafe_fixes (bool): 是否允许不安全修复

    Returns:
        None: None
    """
    _DEV_COMMAND_CONTROLLER.lint(
        targets,
        env,
        output,
        check_only=check_only,
        fix=fix,
        unsafe_fixes=unsafe_fixes,
    )


@app.command('test', help='执行项目测试')
def test(
    targets: Annotated[list[str] | None, typer.Argument(help='待执行的测试路径，可传多个')] = None,
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    keyword: str = typer.Option('', '--keyword', '-k', help='pytest -k 过滤表达式'),
    maxfail: int = typer.Option(0, '--maxfail', min=0, help='最大失败数，0 表示不限制'),
    quiet: bool = typer.Option(False, '--quiet', '-q', help='启用简洁输出'),
) -> None:
    """
    执行项目测试。

    Args:
        targets (Annotated[list[str] | None, typer.Argument(help='待执行的测试路径，可传多个')]): 测试目标路径列表
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        keyword (str): pytest 关键字过滤表达式
        maxfail (int): 最大失败数
        quiet (bool): 是否启用简洁输出

    Returns:
        None: None
    """
    _DEV_COMMAND_CONTROLLER.test(
        targets,
        env,
        output,
        keyword=keyword,
        maxfail=maxfail,
        quiet=quiet,
    )
