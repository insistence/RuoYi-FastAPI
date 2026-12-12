"""
命令行工具模块：command。

公开接口（按定义顺序）:
    ping_db: 检查数据库连接。
    ping_redis_command: 检查 Redis 连接。
    health: 输出基础健康检查结果。
    deps: 检查当前 CLI 和后端运行依赖版本。
    server_info: 输出服务器运行时信息。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import typer  # noqa: I001

from cli.context import EnvOption, OutputOption

from .controller import OpsCommandController


app = typer.Typer(
    help='运维相关命令',
    no_args_is_help=True,
    context_settings={'help_option_names': ['-h', '--help']},
)
_OPS_COMMAND_CONTROLLER = OpsCommandController()


@app.command('ping-db', help='检查数据库连接')
def ping_db(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    检查数据库连接。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _OPS_COMMAND_CONTROLLER.ping_db(env, output)


@app.command('ping-redis', help='检查 Redis 连接')
def ping_redis_command(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    检查 Redis 连接。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _OPS_COMMAND_CONTROLLER.ping_redis(env, output)


@app.command('health', help='查看基础健康检查结果')
def health(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    输出基础健康检查结果。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _OPS_COMMAND_CONTROLLER.health(env, output)


@app.command('deps', help='查看当前 CLI 和后端运行依赖版本')
def deps(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    include_dev: bool = typer.Option(False, '--include-dev', help='附带输出开发依赖'),
) -> None:
    """
    检查当前 CLI 和后端运行依赖版本。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        include_dev (bool): 是否附带输出开发依赖

    Returns:
        None: None
    """
    _OPS_COMMAND_CONTROLLER.deps(env, output, include_dev=include_dev)


@app.command('server-info', help='查看服务器运行时信息')
def server_info(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    输出服务器运行时信息。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _OPS_COMMAND_CONTROLLER.server_info(env, output)
