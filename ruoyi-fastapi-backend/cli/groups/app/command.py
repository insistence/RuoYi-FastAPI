"""
命令行工具模块：command。

公开接口（按定义顺序）:
    run_app: 启动当前 FastAPI 应用。
    doctor: 执行应用启动前检查。
    app_config: 输出当前应用配置快照。
    app_env: 输出当前 CLI 解析到的应用环境信息。
    routes: 输出当前应用注册路由清单。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Annotated, Literal  # noqa: I001

import typer

from cli.context import EnvOption, OutputOption

from .controller import AppCommandController


app = typer.Typer(
    help='应用相关命令',
    no_args_is_help=True,
    context_settings={'help_option_names': ['-h', '--help']},
)
_APP_COMMAND_CONTROLLER = AppCommandController()


@app.command('run', help='启动当前 FastAPI 应用')
def run_app(
    env: EnvOption = 'dev',
) -> None:
    """
    启动当前 FastAPI 应用。

    Args:
        env (EnvOption): 当前命令运行环境

    Returns:
        None: None
    """
    _APP_COMMAND_CONTROLLER.run_app(env)


@app.command('doctor', help='执行应用启动前检查')
def doctor(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    执行应用启动前检查。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _APP_COMMAND_CONTROLLER.doctor(env, output)


@app.command('config', help='查看当前应用配置快照')
def app_config(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    输出当前应用配置快照。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _APP_COMMAND_CONTROLLER.show_config(env, output)


@app.command('env', help='查看当前 CLI 解析到的应用环境信息')
def app_env(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    输出当前 CLI 解析到的应用环境信息。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _APP_COMMAND_CONTROLLER.show_env(env, output)


@app.command('routes', help='查看当前应用注册路由清单')
def routes(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    path_prefix: Annotated[str, typer.Option('--path-prefix', help='按路由前缀过滤')] = '',
    method: Annotated[str, typer.Option('--method', help='按请求方法过滤，如 GET、POST')] = '',
    group_by: Annotated[Literal['none', 'tag'], typer.Option('--group-by', help='路由分组方式')] = 'none',
    include_hidden: Annotated[bool, typer.Option('--include-hidden', help='包含未出现在 OpenAPI 中的路由')] = False,
) -> None:
    """
    输出当前应用注册路由清单。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        path_prefix (Annotated[str, typer.Option('--path-prefix', help='按路由前缀过滤')]): 路由前缀过滤条件
        method (Annotated[str, typer.Option('--method', help='按请求方法过滤，如 GET、POST')]): 请求方法过滤条件
        group_by (Annotated[Literal['none', 'tag'], typer.Option('--group-by', help='路由分组方式')]): 路由分组方式
        include_hidden (Annotated[bool, typer.Option('--include-hidden', help='包含未出现在 OpenAPI 中的路由')]):
            是否包含隐藏路由

    Returns:
        None: None
    """
    _APP_COMMAND_CONTROLLER.show_routes(
        env,
        output,
        path_prefix=path_prefix,
        method=method,
        group_by=group_by,
        include_hidden=include_hidden,
    )
