"""
命令行工具模块：prod check。

公开接口（按定义顺序）:
    ProdCheckWizardSelection: `wizard prod-check` 向导采集结果。
    ProdCheckWizardFlow: `wizard prod-check` 向导流程。
        collect_selection: 采集生产巡检向导参数。
        prepare_context: 构建生产巡检向导上下文。
        build_preview_summary: 构建生产巡检预览摘要。
        build_preview_command: 构建生产巡检预览命令。
        confirm_prompt: 返回生产巡检最终确认提示。
        confirm_default_value: 返回生产巡检确认默认值。
        build_execute_arguments: 返回生产巡检占位执行参数。
        execute: 执行生产巡检聚合逻辑。
        complete_payload: 以聚合结果展示器收口生产巡检结果。
        extract_payload: 提取生产巡检聚合结果负载。
        extract_returncode: 提取生产巡检聚合结果退出码。
    run_prod_check_wizard: 执行 `wizard prod-check` 向导。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass
from typing import Any

from cli.context import CliContext, OutputOption
from cli.wizard.aggregators import ProdCheckAggregator
from cli.wizard.base import BaseCliWizardFlow
from cli.wizard.presenters import ProdCheckPresenter


@dataclass(frozen=True)
class ProdCheckWizardSelection:
    """
    `wizard prod-check` 向导采集结果。

    Attributes:
        env: 运行环境
        include_config: 是否附带配置快照
    """

    env: str
    include_config: bool


class ProdCheckWizardFlow(BaseCliWizardFlow[ProdCheckWizardSelection]):
    """
    `wizard prod-check` 向导流程。

    Attributes:
        default_env: 默认环境
        default_include_config: 默认是否附带配置快照
    """

    wizard_name = 'wizard prod-check'
    preview_title = 'wizard prod-check preview'
    failure_message = '生产巡检向导执行失败'

    def __init__(
        self,
        *,
        default_env: str = 'prod',
        default_include_config: bool = True,
    ) -> None:
        """
        初始化生产巡检向导流程。

        Args:
            default_env (str): 默认环境
            default_include_config (bool): 默认是否附带配置快照

        Returns:
            None: None
        """
        super().__init__()
        self.default_env = default_env
        self.default_include_config = default_include_config
        self.aggregator = ProdCheckAggregator()
        self.presenter = ProdCheckPresenter()

    def collect_selection(self) -> ProdCheckWizardSelection:
        """
        采集生产巡检向导参数。

        Returns:
            ProdCheckWizardSelection: 向导采集结果
        """
        env = self.prompt_service.prompt_env(self.default_env)
        include_config = self.prompt_service.prompt_confirm(
            '是否附带应用配置快照',
            default_value=self.default_include_config,
        )
        return ProdCheckWizardSelection(env=env, include_config=include_config)

    def prepare_context(
        self,
        selection: ProdCheckWizardSelection,
        output: OutputOption,
    ) -> CliContext:
        """
        构建生产巡检向导上下文。

        Args:
            selection (ProdCheckWizardSelection): 向导采集结果
            output (OutputOption): 输出格式

        Returns:
            CliContext: CLI 上下文
        """
        return self.build_readonly_context(selection.env, output)

    def build_preview_summary(self, selection: ProdCheckWizardSelection) -> dict[str, str]:
        """
        构建生产巡检预览摘要。

        Args:
            selection (ProdCheckWizardSelection): 向导采集结果

        Returns:
            dict[str, str]: 预览摘要
        """
        return {
            'env': selection.env,
            'include_config': str(selection.include_config).lower(),
        }

    def build_preview_command(self, selection: ProdCheckWizardSelection) -> list[str]:
        """
        构建生产巡检预览命令。

        Args:
            selection (ProdCheckWizardSelection): 向导采集结果

        Returns:
            list[str]: 用户视角命令参数
        """
        return ['ruoyi', 'app', 'doctor', f'--env={selection.env}']

    def confirm_prompt(self, selection: ProdCheckWizardSelection) -> str:
        """
        返回生产巡检最终确认提示。

        Args:
            selection (ProdCheckWizardSelection): 向导采集结果

        Returns:
            str: 确认提示
        """
        del selection
        return '确认执行生产巡检向导吗'

    def confirm_default_value(self, selection: ProdCheckWizardSelection) -> bool:
        """
        返回生产巡检确认默认值。

        Args:
            selection (ProdCheckWizardSelection): 向导采集结果

        Returns:
            bool: 默认确认值
        """
        del selection
        return True

    def build_execute_arguments(
        self,
        selection: ProdCheckWizardSelection,
        output: OutputOption,
    ) -> list[str]:
        """
        返回生产巡检占位执行参数。

        Args:
            selection (ProdCheckWizardSelection): 向导采集结果
            output (OutputOption): 输出格式

        Returns:
            list[str]: 内部 CLI 参数
        """
        del selection, output
        return []

    def execute(
        self,
        selection: ProdCheckWizardSelection,
        output: OutputOption,
    ) -> dict[str, Any]:
        """
        执行生产巡检聚合逻辑。

        Args:
            selection (ProdCheckWizardSelection): 向导采集结果
            output (OutputOption): 输出格式

        Returns:
            dict[str, Any]: 聚合后的巡检结果
        """
        del output
        runtime_result = self.run_nested_command(
            'app', 'env', f'--env={selection.env}', '--output=json', parse_json=True
        )
        doctor_result = self.run_nested_command(
            'app',
            'doctor',
            f'--env={selection.env}',
            '--output=json',
            parse_json=True,
        )
        config_payload = None
        if selection.include_config:
            config_result = self.run_nested_command(
                'app',
                'config',
                f'--env={selection.env}',
                '--output=json',
                parse_json=True,
            )
            config_payload = config_result.payload
        return self.aggregator.build_payload(
            env=selection.env,
            runtime_payload=runtime_result.payload if isinstance(runtime_result.payload, dict) else None,
            doctor_payload=doctor_result.payload if isinstance(doctor_result.payload, dict) else None,
            config_payload=config_payload,
        )

    def complete_payload(
        self,
        ctx: CliContext,
        payload: dict[str, Any],
        *,
        default_exit_code: int = 0,
    ) -> None:
        """
        以聚合结果展示器收口生产巡检结果。

        Args:
            ctx (CliContext): CLI 上下文
            payload (dict[str, Any]): 聚合结果负载
            default_exit_code (int): 默认退出码

        Returns:
            None: None
        """
        self.complete_payload_result(
            ctx,
            payload,
            text_builder=self.presenter.build_text,
            default_exit_code=default_exit_code,
        )

    def extract_payload(self, nested_result: Any) -> dict[str, Any] | None:
        """
        提取生产巡检聚合结果负载。

        Args:
            nested_result (Any): 聚合执行结果

        Returns:
            dict[str, Any] | None: 结构化结果负载
        """
        return nested_result if isinstance(nested_result, dict) else None

    def extract_returncode(self, nested_result: Any) -> int:
        """
        提取生产巡检聚合结果退出码。

        Args:
            nested_result (Any): 聚合执行结果

        Returns:
            int: 退出码
        """
        del nested_result
        return 0


def run_prod_check_wizard(
    output: OutputOption = 'text',
    *,
    default_env: str = 'prod',
    default_include_config: bool = True,
) -> None:
    """
    执行 `wizard prod-check` 向导。

    Args:
        output (OutputOption): 输出格式
        default_env (str): 默认环境
        default_include_config (bool): 默认是否附带配置快照

    Returns:
        None: None
    """
    ProdCheckWizardFlow(
        default_env=default_env,
        default_include_config=default_include_config,
    ).run(output)
