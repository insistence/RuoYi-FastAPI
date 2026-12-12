"""
命令行工具模块：models。

公开接口（按定义顺序）:
    TuiActionSpec: TUI 低风险动作定义。
    TuiActionResult: TUI 动作执行结果。
        ok: 判断动作是否执行成功。
        message: 获取动作结果摘要。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Callable  # noqa: I001
from dataclasses import dataclass
from typing import Literal

from cli.tui.adapters.models import TUI_ADAPTER_MODEL_RENDERER, BrowserRecordSnapshot


ActionSlot = Literal['primary', 'secondary', 'global', 'utility']
ActionParameterBuilder = Callable[[BrowserRecordSnapshot | None, str], dict[str, object] | None]
ActionSummaryBuilder = Callable[[BrowserRecordSnapshot | None, str], list[str]]
ActionTextBuilder = Callable[[BrowserRecordSnapshot | None, str], str]


@dataclass(frozen=True)
class TuiActionSpec:
    """
    TUI 低风险动作定义。

    Attributes:
        action_id: 动作唯一标识
        label: 动作显示名称
        parameters: 进程内运行时调用参数
        preview_title: 预览弹窗标题
        preview_lines: 预览摘要文本
        refresh_view: 执行完成后是否刷新当前页面
    """

    action_id: str
    label: str
    parameters: dict[str, object]
    preview_title: str
    preview_lines: list[str]
    refresh_view: bool = True


@dataclass(frozen=True)
class TuiActionResult:
    """
    TUI 动作执行结果。

    Attributes:
        spec: 动作定义
        payload: CLI JSON 负载
    """

    spec: TuiActionSpec
    payload: dict[str, object] | None = None

    @property
    def ok(self) -> bool:
        """
        判断动作是否执行成功。

        Returns:
            bool: 是否成功
        """
        return bool(isinstance(self.payload, dict) and self.payload.get('ok', False))

    @property
    def message(self) -> str:
        """
        获取动作结果摘要。

        Returns:
            str: 结果摘要
        """
        return TUI_ADAPTER_MODEL_RENDERER.extract_payload_message(self.payload)
