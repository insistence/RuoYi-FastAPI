"""
命令行工具模块：command。

公开接口（按定义顺序）:
    list_command: 查看定时任务列表。
    run_once: 执行一次定时任务。
    detail: 查看单个定时任务详情。
    logs: 查看定时任务执行日志列表。
    pause: 暂停定时任务。
    resume: 恢复定时任务。
    sync: 同步调度任务配置。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import typer  # noqa: I001

from cli.completion.providers import COMPLETION_PROVIDER_GATEWAY
from cli.context import AllowProdOption, EnvOption, OutputOption, YesOption

from .controller import JobCommandController


app = typer.Typer(
    help='定时任务相关命令',
    no_args_is_help=True,
    context_settings={'help_option_names': ['-h', '--help']},
)
_JOB_COMMAND_CONTROLLER = JobCommandController()


@app.command('list', help='查看定时任务列表')
def list_command(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    job_name: str = typer.Option(
        '',
        '--job-name',
        help='按任务名称过滤',
        autocompletion=COMPLETION_PROVIDER_GATEWAY.complete_job_names,
    ),
    job_group: str = typer.Option('', '--job-group', help='按任务组过滤'),
    status: str | None = typer.Option(None, '--status', help='按任务状态过滤，0正常 1暂停'),
    paged: bool = typer.Option(False, '--paged/--no-paged', help='是否启用分页结果'),
    page_num: int = typer.Option(1, '--page-num', min=1, help='分页页码'),
    page_size: int = typer.Option(20, '--page-size', min=1, help='分页每页数量'),
) -> None:
    """
    查看定时任务列表。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        job_name (str): 任务名称过滤条件
        job_group (str): 任务组过滤条件
        status (str | None): 状态过滤条件
        paged (bool): 是否启用分页
        page_num (int): 页码
        page_size (int): 每页数量

    Returns:
        None: None
    """
    _JOB_COMMAND_CONTROLLER.list(
        env,
        output,
        job_name=job_name,
        job_group=job_group,
        status=status,
        paged=paged,
        page_num=page_num,
        page_size=page_size,
    )


@app.command('run-once', help='执行一次定时任务')
def run_once(
    job_id: int = typer.Argument(
        ...,
        help='任务ID',
        autocompletion=COMPLETION_PROVIDER_GATEWAY.complete_job_ids,
    ),
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    allow_prod: AllowProdOption = False,
    yes: YesOption = False,
) -> None:
    """
    执行一次定时任务。

    Args:
        job_id (int): 任务ID
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        allow_prod (AllowProdOption): 是否允许生产环境危险命令
        yes (YesOption): 是否跳过确认

    Returns:
        None: None
    """
    _JOB_COMMAND_CONTROLLER.run_once(job_id, env, output, allow_prod, yes)


@app.command('detail', help='查看单个定时任务详情')
def detail(
    job_id: int = typer.Argument(
        ...,
        help='任务ID',
        autocompletion=COMPLETION_PROVIDER_GATEWAY.complete_job_ids,
    ),
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
) -> None:
    """
    查看单个定时任务详情。

    Args:
        job_id (int): 任务ID
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式

    Returns:
        None: None
    """
    _JOB_COMMAND_CONTROLLER.detail(job_id, env, output)


@app.command('logs', help='查看定时任务执行日志列表')
def logs(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    job_name: str = typer.Option(
        '',
        '--job-name',
        help='按任务名称过滤',
        autocompletion=COMPLETION_PROVIDER_GATEWAY.complete_job_names,
    ),
    job_group: str = typer.Option('', '--job-group', help='按任务组过滤'),
    status: str | None = typer.Option(None, '--status', help='按执行状态过滤，0成功 1失败'),
    begin_date: str = typer.Option('', '--begin-date', help='按创建时间开始日期过滤，格式 YYYY-MM-DD'),
    end_date: str = typer.Option('', '--end-date', help='按创建时间结束日期过滤，格式 YYYY-MM-DD'),
    paged: bool = typer.Option(False, '--paged/--no-paged', help='是否启用分页结果'),
    page_num: int = typer.Option(1, '--page-num', min=1, help='分页页码'),
    page_size: int = typer.Option(20, '--page-size', min=1, help='分页每页数量'),
) -> None:
    """
    查看定时任务执行日志列表。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        job_name (str): 任务名称过滤条件
        job_group (str): 任务组过滤条件
        status (str | None): 执行状态过滤条件
        begin_date (str): 查询开始日期
        end_date (str): 查询结束日期
        paged (bool): 是否启用分页
        page_num (int): 页码
        page_size (int): 每页数量

    Returns:
        None: None
    """
    _JOB_COMMAND_CONTROLLER.logs(
        env,
        output,
        job_name=job_name,
        job_group=job_group,
        status=status,
        begin_date=begin_date,
        end_date=end_date,
        paged=paged,
        page_num=page_num,
        page_size=page_size,
    )


@app.command('pause', help='暂停定时任务')
def pause(
    job_id: int = typer.Argument(
        ...,
        help='任务ID',
        autocompletion=COMPLETION_PROVIDER_GATEWAY.complete_job_ids,
    ),
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    allow_prod: AllowProdOption = False,
    yes: YesOption = False,
) -> None:
    """
    暂停定时任务。

    Args:
        job_id (int): 任务ID
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        allow_prod (AllowProdOption): 是否允许生产环境危险命令
        yes (YesOption): 是否跳过确认

    Returns:
        None: None
    """
    _JOB_COMMAND_CONTROLLER.pause(job_id, env, output, allow_prod, yes)


@app.command('resume', help='恢复定时任务')
def resume(
    job_id: int = typer.Argument(
        ...,
        help='任务ID',
        autocompletion=COMPLETION_PROVIDER_GATEWAY.complete_job_ids,
    ),
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    allow_prod: AllowProdOption = False,
    yes: YesOption = False,
) -> None:
    """
    恢复定时任务。

    Args:
        job_id (int): 任务ID
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        allow_prod (AllowProdOption): 是否允许生产环境危险命令
        yes (YesOption): 是否跳过确认

    Returns:
        None: None
    """
    _JOB_COMMAND_CONTROLLER.resume(job_id, env, output, allow_prod, yes)


@app.command('sync', help='同步调度任务配置')
def sync(
    env: EnvOption = 'dev',
    output: OutputOption = 'text',
    allow_prod: AllowProdOption = False,
    yes: YesOption = False,
) -> None:
    """
    同步调度任务配置。

    Args:
        env (EnvOption): 当前命令运行环境
        output (OutputOption): 输出格式
        allow_prod (AllowProdOption): 是否允许生产环境危险命令
        yes (YesOption): 是否跳过确认

    Returns:
        None: None
    """
    _JOB_COMMAND_CONTROLLER.sync(env, output, allow_prod, yes)
