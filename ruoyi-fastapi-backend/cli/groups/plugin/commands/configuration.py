"""
命令行工具模块：configuration。

公开接口（按定义顺序）:
    register_configuration_commands: 注册插件配置命令。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Callable  # noqa: I001
from typing import Annotated, Any, Literal

import typer

from cli.context import AllowProdOption, EnvOption, OutputOption, YesOption


PluginConfigAction = Literal['get', 'set', 'export', 'import']


def register_configuration_commands(app: typer.Typer, get_controller: Callable[[], Any]) -> None:
    """
    注册插件配置命令。

    Args:
        app (typer.Typer): Typer 命令组
        get_controller (Callable[[], Any]): 插件命令控制器工厂

    Returns:
        None: None
    """

    @app.command('config', help='查看或设置插件配置')
    def config_command(
        plugin_id: Annotated[str, typer.Argument(help='插件ID')],
        action: Annotated[PluginConfigAction, typer.Argument(help='操作类型：get、set、export 或 import')],
        pairs: Annotated[list[str] | None, typer.Argument(help='配置键值，例如 provider=openai')] = None,
        env: EnvOption = 'dev',
        output: OutputOption = 'text',
        allow_prod: AllowProdOption = False,
        yes: YesOption = False,
        reveal_secret: Annotated[bool, typer.Option('--reveal-secret', help='导出敏感配置明文')] = False,
        output_file: Annotated[str, typer.Option('--output-file', help='配置导出 JSON 文件路径')] = '',
        input_file: Annotated[str, typer.Option('--input-file', help='配置导入 JSON 文件路径')] = '',
    ) -> None:
        """
        查看或设置插件配置。

        Args:
            plugin_id (Annotated[str, typer.Argument(help='插件ID')]): 插件ID
            action (Annotated[PluginConfigAction, typer.Argument(help='操作类型：get、set、export 或 import')]):
                操作类型
            pairs (Annotated[list[str] | None, typer.Argument(help='配置键值，例如 provider=openai')]): 配置键值列表
            env (EnvOption): 当前命令运行环境
            output (OutputOption): 输出格式
            allow_prod (AllowProdOption): 是否允许生产环境危险命令
            yes (YesOption): 是否跳过确认
            reveal_secret (Annotated[bool, typer.Option('--reveal-secret', help='导出敏感配置明文')]):
                是否导出敏感配置明文
            output_file (Annotated[str, typer.Option('--output-file', help='配置导出 JSON 文件路径')]): 配置导出 JSON
                文件路径
            input_file (Annotated[str, typer.Option('--input-file', help='配置导入 JSON 文件路径')]): 配置导入 JSON
                文件路径

        Returns:
            None: None
        """
        get_controller().plugin_config(
            plugin_id,
            action,
            pairs or [],
            env,
            output,
            allow_prod=allow_prod,
            yes=yes,
            reveal_secret=reveal_secret,
            output_file=output_file,
            input_file=input_file,
        )
