"""
命令行工具模块：prompts。

公开接口（按定义顺序）:
    WizardPromptService: 向导交互输入服务。
        prompt_env: 交互采集运行环境名称。
        prompt_choice: 交互采集枚举型文本输入。
        prompt_required_text: 交互采集必填文本输入。
        prompt_optional_text: 交互采集可选文本输入。
        prompt_confirm: 交互采集确认型输入。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import typer

from cli.metadata import ENVIRONMENT_OPTION_SERVICE


class WizardPromptService:
    """
    向导交互输入服务。

    该对象集中封装向导中稳定复用的环境选择、枚举选择、
    文本采集和确认交互逻辑，避免继续扩散模块级散函数入口。
    """

    def prompt_env(self, default_env: str = 'dev') -> str:
        """
        交互采集运行环境名称。

        Args:
            default_env (str): 默认环境名称

        Returns:
            str: 用户选择的环境名称
        """
        env_names = ENVIRONMENT_OPTION_SERVICE.discover_env_names()
        prompt_message = f'运行环境（可选值: {", ".join(env_names)}）'
        while True:
            env_value = typer.prompt(prompt_message, default=default_env).strip()
            if env_value in env_names:
                return env_value
            typer.echo(f'不支持的环境名称：{env_value}，请重新输入。')

    @staticmethod
    def prompt_choice(
        prompt_text: str,
        choices: list[str],
        default_value: str,
    ) -> str:
        """
        交互采集枚举型文本输入。

        Args:
            prompt_text (str): 提示文案
            choices (list[str]): 可选值列表
            default_value (str): 默认值

        Returns:
            str: 用户选择的枚举值
        """
        while True:
            value = typer.prompt(
                f'{prompt_text}（可选值: {", ".join(choices)}）',
                default=default_value,
            ).strip()
            if value in choices:
                return value
            typer.echo(f'不支持的选项：{value}，请重新输入。')

    @staticmethod
    def prompt_required_text(prompt_text: str, default_value: str = '') -> str:
        """
        交互采集必填文本输入。

        Args:
            prompt_text (str): 提示文案
            default_value (str): 默认值

        Returns:
            str: 用户输入文本
        """
        while True:
            value = typer.prompt(prompt_text, default=default_value).strip()
            if value:
                return value
            typer.echo('该字段不能为空，请重新输入。')

    @staticmethod
    def prompt_optional_text(prompt_text: str, default_value: str = '') -> str:
        """
        交互采集可选文本输入。

        Args:
            prompt_text (str): 提示文案
            default_value (str): 默认值

        Returns:
            str: 用户输入文本
        """
        return typer.prompt(prompt_text, default=default_value).strip()

    @staticmethod
    def prompt_confirm(prompt_text: str, default_value: bool = False) -> bool:
        """
        交互采集确认型输入。

        Args:
            prompt_text (str): 提示文案
            default_value (bool): 默认值

        Returns:
            bool: 用户确认结果
        """
        return typer.confirm(prompt_text, default=default_value)


WIZARD_PROMPT_SERVICE = WizardPromptService()
