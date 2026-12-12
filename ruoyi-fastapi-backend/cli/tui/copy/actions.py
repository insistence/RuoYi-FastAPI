"""
命令行工具模块：actions。

公开接口（按定义顺序）:
    TuiActionCopyMixin: TUI 动作与能力文案混入。
        build_action_confirm_hint: 构建动作确认弹窗底部提示文案。
        build_action_confirm_cancel_label: 构建动作确认弹窗取消按钮文案。
        build_action_label: 根据动作标识构建动作标题文案。
        build_action_scope_label: 根据动作标识构建作用范围文案。
        build_action_purpose_label: 根据动作标识构建用途文案。
        build_action_preview_title: 根据预览区块标识构建标题文案。
        build_action_preview_field_label: 根据预览字段标识构建字段文案。
        build_action_result_field_label: 根据结果字段标识构建字段文案。
        build_action_notification_title: 构建动作通知标题文案。
        build_action_unavailable_message: 构建无可执行动作时的提示文案。
        build_action_empty_line: 构建无可执行动作时的空态占位文案。
        build_action_consequence_text: 根据后果说明标识构建说明文案。
        build_capability_label: 根据能力标识构建展示标签文案。
        build_capability_hint_label: 根据能力标识构建顶部提示短标签文案。
        build_action_running_message: 构建动作执行中的提示文案。
        build_browser_action_hint_text: 构建浏览页动作提示文本。
        build_detail_action_hint_text: 构建详情页动作提示文本。
        build_action_line: 构建单条动作快捷键信息。
        build_capability_hint_text: 根据能力标签列表构建统一动作提示文本。
        build_action_result_message_line: 构建动作结果详情的单行文案。
        build_cli_command_hint: 构建 TUI 中展示的 CLI 命令提示文本。
        build_command_hint_lines: 构建统一的命令入口提示文本。
        build_labeled_value_line: 构建通用的“标签: 值”文案。
        build_action_result_toast: 构建动作完成后的通知文案。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.tui.copy.fragments import (
    ACTION_CONSEQUENCE_TEXTS,
    ACTION_FEEDBACK_COPY,
    ACTION_HINT_COPY,
    ACTION_LABELS,
    ACTION_NOTIFICATION_COPY,
    ACTION_PREVIEW_FIELD_LABELS,
    ACTION_PREVIEW_TITLES,
    ACTION_PURPOSE_LABELS,
    ACTION_RESULT_FIELD_LABELS,
    ACTION_SCOPE_LABELS,
    CAPABILITY_HINT_LABELS,
    CAPABILITY_LABELS,
    COMMAND_HINT_TITLES,
    GENERAL_COPY,
)
from cli.utils import SHELL_TEXT_FORMATTER


class TuiActionCopyMixin:
    """TUI 动作与能力文案混入。"""

    @staticmethod
    def build_action_confirm_hint() -> str:
        """
        构建动作确认弹窗底部提示文案。

        Returns:
            str: 确认提示文案
        """
        return GENERAL_COPY['action_confirm_hint']

    @staticmethod
    def build_action_confirm_cancel_label() -> str:
        """
        构建动作确认弹窗取消按钮文案。

        Returns:
            str: 取消按钮文案
        """
        return GENERAL_COPY['action_confirm_cancel_label']

    @staticmethod
    def build_action_label(action_key: str) -> str:
        """
        根据动作标识构建动作标题文案。

        Args:
            action_key (str): 动作标识

        Returns:
            str: 动作标题文案
        """
        normalized_key = str(action_key).strip().lower()
        return ACTION_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_action_scope_label(action_key: str) -> str:
        """
        根据动作标识构建作用范围文案。

        Args:
            action_key (str): 动作标识

        Returns:
            str: 作用范围文案
        """
        normalized_key = str(action_key).strip().lower()
        return ACTION_SCOPE_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_action_purpose_label(action_key: str) -> str:
        """
        根据动作标识构建用途文案。

        Args:
            action_key (str): 动作标识

        Returns:
            str: 用途文案
        """
        normalized_key = str(action_key).strip().lower()
        return ACTION_PURPOSE_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_action_preview_title(title_key: str) -> str:
        """
        根据预览区块标识构建标题文案。

        Args:
            title_key (str): 预览区块标识

        Returns:
            str: 标题文案
        """
        normalized_key = str(title_key).strip().lower()
        return ACTION_PREVIEW_TITLES.get(normalized_key, normalized_key)

    @staticmethod
    def build_action_preview_field_label(field_key: str) -> str:
        """
        根据预览字段标识构建字段文案。

        Args:
            field_key (str): 预览字段标识

        Returns:
            str: 字段文案
        """
        normalized_key = str(field_key).strip().lower()
        return ACTION_PREVIEW_FIELD_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_action_result_field_label(field_key: str) -> str:
        """
        根据结果字段标识构建字段文案。

        Args:
            field_key (str): 结果字段标识

        Returns:
            str: 字段文案
        """
        normalized_key = str(field_key).strip().lower()
        return ACTION_RESULT_FIELD_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_action_notification_title() -> str:
        """
        构建动作通知标题文案。

        Returns:
            str: 通知标题文案
        """
        return ACTION_NOTIFICATION_COPY['title']

    @staticmethod
    def build_action_unavailable_message() -> str:
        """
        构建无可执行动作时的提示文案。

        Returns:
            str: 提示文案
        """
        return ACTION_NOTIFICATION_COPY['unavailable_message']

    @staticmethod
    def build_action_empty_line() -> str:
        """
        构建无可执行动作时的空态占位文案。

        Returns:
            str: 空态占位文案
        """
        return ACTION_NOTIFICATION_COPY['empty_line']

    @staticmethod
    def build_action_consequence_text(consequence_key: str) -> str:
        """
        根据后果说明标识构建说明文案。

        Args:
            consequence_key (str): 后果说明标识

        Returns:
            str: 后果说明文案
        """
        normalized_key = str(consequence_key).strip().lower()
        return ACTION_CONSEQUENCE_TEXTS.get(normalized_key, normalized_key)

    @staticmethod
    def build_capability_label(capability_key: str) -> str:
        """
        根据能力标识构建展示标签文案。

        Args:
            capability_key (str): 能力标识

        Returns:
            str: 展示标签文案
        """
        normalized_key = str(capability_key).strip().lower()
        return CAPABILITY_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_capability_hint_label(capability_key: str) -> str:
        """
        根据能力标识构建顶部提示短标签文案。

        Args:
            capability_key (str): 能力标识

        Returns:
            str: 短标签文案
        """
        normalized_key = str(capability_key).strip().lower()
        return CAPABILITY_HINT_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_action_running_message(label: str) -> str:
        """
        构建动作执行中的提示文案。

        Args:
            label (str): 动作标题

        Returns:
            str: 提示文案
        """
        return f'正在执行：{label}'

    @staticmethod
    def build_browser_action_hint_text(view_key: str, interaction_hint: str) -> str:
        """
        构建浏览页动作提示文本。

        Args:
            view_key (str): 当前页面视图标识
            interaction_hint (str): 通用浏览提示

        Returns:
            str: 动作提示文本
        """
        normalized_view = str(view_key).strip().lower()
        template = ACTION_HINT_COPY['browser_templates'].get(normalized_view, ACTION_HINT_COPY['browser_default'])
        return template.format(interaction_hint=interaction_hint)

    @staticmethod
    def build_detail_action_hint_text(view_key: str, interaction_hint: str) -> str:
        """
        构建详情页动作提示文本。

        Args:
            view_key (str): 当前页面视图标识
            interaction_hint (str): 通用浏览提示

        Returns:
            str: 动作提示文本
        """
        normalized_view = str(view_key).strip().lower()
        template = ACTION_HINT_COPY['detail_templates'].get(normalized_view, ACTION_HINT_COPY['detail_default'])
        return template.format(interaction_hint=interaction_hint)

    @staticmethod
    def build_action_line(key: str, label: str) -> str:
        """
        构建单条动作快捷键信息。

        Args:
            key (str): 快捷键
            label (str): 动作标题

        Returns:
            str: 文本文案
        """
        return f'动作键 [{key}] · {label}'

    @staticmethod
    def build_capability_hint_text(
        capability_labels: list[str],
        interaction_hint: str,
        *,
        fallback: str,
    ) -> str:
        """
        根据能力标签列表构建统一动作提示文本。

        Args:
            capability_labels (list[str]): 动作标签列表
            interaction_hint (str): 通用浏览提示
            fallback (str): 缺省提示模板

        Returns:
            str: 动作提示文本
        """
        if not capability_labels:
            return fallback.format(interaction_hint=interaction_hint)
        return f'动作键：{"  ".join(capability_labels)}  |  {interaction_hint}'

    @staticmethod
    def build_action_result_message_line(label: str, value: str) -> str:
        """
        构建动作结果详情的单行文案。

        Args:
            label (str): 字段标题
            value (str): 字段值

        Returns:
            str: 文本文案
        """
        return f'{label}: {value}'

    @staticmethod
    def build_cli_command_hint(*command_args: str) -> str:
        """
        构建 TUI 中展示的 CLI 命令提示文本。

        Args:
            command_args: CLI 命令参数

        Returns:
            str: 可直接复制执行的命令文本
        """
        return SHELL_TEXT_FORMATTER.format_shell_command(('ruoyi', *command_args))

    @staticmethod
    def build_command_hint_lines(
        *,
        scenario: str,
        command: str,
        guide: str,
    ) -> list[str]:
        """
        构建统一的命令入口提示文本。

        Args:
            scenario (str): 适用场景说明
            command (str): 推荐命令
            guide (str): 使用说明

        Returns:
            list[str]: 文本行列表
        """
        return [
            COMMAND_HINT_TITLES['scenario'],
            scenario,
            '',
            COMMAND_HINT_TITLES['command'],
            command,
            '',
            COMMAND_HINT_TITLES['guide'],
            guide,
        ]

    @staticmethod
    def build_labeled_value_line(label: str, value: str) -> str:
        """
        构建通用的“标签: 值”文案。

        Args:
            label (str): 字段标题
            value (str): 字段值

        Returns:
            str: 文本文案
        """
        return f'{label}: {value}'

    @staticmethod
    def build_action_result_toast(
        label: str,
        outcome: str,
        message: str,
    ) -> str:
        """
        构建动作完成后的通知文案。

        Args:
            label (str): 动作标题
            outcome (str): 执行结果
            message (str): 结果摘要

        Returns:
            str: 通知文案
        """
        return f'{ACTION_FEEDBACK_COPY["toast_prefix"]} · {label} · {outcome} · {message}'
