"""
命令行工具模块：app run。

公开接口（按定义顺序）:
    AppRunWizardSelection: `wizard app-run` 向导采集结果。
    AppRunWizardFlow: `wizard app-run` 向导流程。
        collect_selection: 采集应用启动向导参数。
        prepare_context: 构建应用启动向导上下文。
        build_preview_summary: 构建应用启动预览摘要。
        build_preview_command: 构建应用启动预览命令。
        build_preview_notes: 构建应用启动预览附加说明。
        confirm_prompt: 返回应用启动最终确认提示。
        confirm_default_value: 返回应用启动确认默认值。
        build_execute_arguments: 构建应用启动内部 CLI 参数。
        prepare_execution_state: 在预览与确认前准备启动前检查结果。
    run_app_run_wizard: 执行 `wizard app-run` 向导。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass
from typing import Any

from cli.context import CliContext
from cli.wizard.base import BaseLiveExecCliWizardFlow


@dataclass(frozen=True)
class AppRunWizardSelection:
    """
    `wizard app-run` 向导采集结果。

    Attributes:
        env: 运行环境
        run_doctor: 启动前是否先执行应用检查
    """

    env: str
    run_doctor: bool


class AppRunWizardFlow(BaseLiveExecCliWizardFlow[AppRunWizardSelection]):
    """
    `wizard app-run` 向导流程。

    Attributes:
        doctor_payload: 启动前检查结果缓存
    """

    wizard_name = 'wizard app-run'
    preview_title = 'wizard app-run preview'
    failure_message = '应用启动向导执行失败'

    def collect_selection(self) -> AppRunWizardSelection:
        """
        采集应用启动向导参数。

        Returns:
            AppRunWizardSelection: 向导采集结果
        """
        env = self.prompt_service.prompt_env('dev')
        run_doctor = self.prompt_service.prompt_confirm('启动前是否先执行应用检查', default_value=True)
        return AppRunWizardSelection(env=env, run_doctor=run_doctor)

    def prepare_context(
        self,
        selection: AppRunWizardSelection,
        output: str,
    ) -> CliContext:
        """
        构建应用启动向导上下文。

        Args:
            selection (AppRunWizardSelection): 向导采集结果
            output (str): 输出格式

        Returns:
            CliContext: CLI 上下文
        """
        del output
        return self.build_readonly_context(selection.env, 'text')

    def build_preview_summary(self, selection: AppRunWizardSelection) -> dict[str, Any]:
        """
        构建应用启动预览摘要。

        Args:
            selection (AppRunWizardSelection): 向导采集结果

        Returns:
            dict[str, Any]: 预览摘要
        """
        return {
            'env': selection.env,
            'run_doctor': str(selection.run_doctor).lower(),
            'doctor_ok': '-' if self.doctor_payload is None else str(self.doctor_payload.get('ok', False)).lower(),
        }

    def build_preview_command(self, selection: AppRunWizardSelection) -> list[str]:
        """
        构建应用启动预览命令。

        Args:
            selection (AppRunWizardSelection): 向导采集结果

        Returns:
            list[str]: 用户视角命令参数
        """
        return ['ruoyi', 'app', 'run', f'--env={selection.env}']

    def build_preview_notes(self, selection: AppRunWizardSelection) -> list[str] | None:
        """
        构建应用启动预览附加说明。

        Args:
            selection (AppRunWizardSelection): 向导采集结果

        Returns:
            list[str] | None: 预览附加说明
        """
        del selection
        notes: list[str] = []
        if isinstance(self.doctor_payload, dict) and not self.doctor_payload.get('ok', False):
            notes.append(self.doctor_payload.get('message', '启动前检查未通过'))
        return notes or None

    def confirm_prompt(self, selection: AppRunWizardSelection) -> str:
        """
        返回应用启动最终确认提示。

        Args:
            selection (AppRunWizardSelection): 向导采集结果

        Returns:
            str: 确认提示
        """
        del selection
        return '确认启动应用吗'

    def confirm_default_value(self, selection: AppRunWizardSelection) -> bool:
        """
        返回应用启动确认默认值。

        Args:
            selection (AppRunWizardSelection): 向导采集结果

        Returns:
            bool: 默认确认值
        """
        del selection
        return bool(self.doctor_payload is None or self.doctor_payload.get('ok', False))

    def build_execute_arguments(
        self,
        selection: AppRunWizardSelection,
        output: str,
    ) -> list[str]:
        """
        构建应用启动内部 CLI 参数。

        Args:
            selection (AppRunWizardSelection): 向导采集结果
            output (str): 输出格式

        Returns:
            list[str]: 内部 CLI 参数
        """
        del output
        return ['app', 'run', f'--env={selection.env}']

    def __init__(self) -> None:
        """
        初始化应用启动向导流程。

        Returns:
            None: None
        """
        super().__init__()
        self.doctor_payload: dict[str, Any] | None = None

    def prepare_execution_state(
        self,
        selection: AppRunWizardSelection,
        output: str,
    ) -> None:
        """
        在预览与确认前准备启动前检查结果。

        Args:
            selection (AppRunWizardSelection): 向导采集结果
            output (str): 输出格式

        Returns:
            None: None
        """
        del output
        self.doctor_payload = None
        if selection.run_doctor:
            doctor_result = self.run_nested_command(
                'app', 'doctor', f'--env={selection.env}', '--output=json', parse_json=True
            )
            payload = getattr(doctor_result, 'payload', None)
            self.doctor_payload = payload if isinstance(payload, dict) else None


def run_app_run_wizard() -> None:
    """
    执行 `wizard app-run` 向导。

    Returns:
        None: None
    """
    AppRunWizardFlow().run('text')
