"""
命令行工具模块：search。

公开接口（按定义顺序）:
    SearchInputScreen: 通用搜索输入弹窗。
        compose: Compose.
        on_mount: On mount.
        action_cancel: Action cancel.
        action_submit: Action submit.
        on_input_submitted: On input submitted.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from textual import on
from textual.app import ComposeResult
from textual.binding import Binding
from textual.containers import Vertical
from textual.screen import ModalScreen
from textual.widgets import Input, Static

from cli.tui.copy import TUI_COPY


class SearchInputScreen(ModalScreen[str | None]):
    """
    通用搜索输入弹窗。

    Attributes:
        title: 弹窗标题
        placeholder: 输入框提示
        value: 当前搜索词
        suggestions: 候选建议
    """

    CSS = """
    SearchInputScreen {
        align: center middle;
    }

    #search-dialog {
        width: 88;
        max-width: 88;
        border: heavy #38d8ff;
        background: #06111b;
        padding: 1 2;
    }

    #search-title {
        text-style: bold;
        color: #e9fcff;
        margin-bottom: 1;
    }

    #search-input {
        margin-bottom: 1;
    }

    #search-suggestions {
        color: #8fc6d6;
    }
    """

    BINDINGS = [
        Binding('escape', 'cancel', TUI_COPY.build_confirm_binding_label('cancel'), show=False),
        Binding('enter', 'submit', TUI_COPY.build_confirm_binding_label('submit'), show=False),
    ]

    def __init__(
        self,
        title: str,
        placeholder: str,
        value: str,
        suggestions: list[str],
    ) -> None:
        super().__init__()
        self._title = title
        self._placeholder = placeholder
        self._value = value
        self._suggestions = suggestions

    def compose(self) -> ComposeResult:
        """
        Compose.

        Yields:
            ComposeResult: 处理结果。
        """
        with Vertical(id='search-dialog'):
            yield Static(self._title, id='search-title', markup=False)
            yield Input(value=self._value, placeholder=self._placeholder, id='search-input')
            suggestion_text = '候选建议 · ' + ('  '.join(self._suggestions[:6]) if self._suggestions else '暂无建议')
            yield Static(suggestion_text, id='search-suggestions', markup=False)

    def on_mount(self) -> None:
        """
        On mount.

        Returns:
            None: 无返回值。
        """
        self.call_after_refresh(self.query_one('#search-input', Input).focus)

    def action_cancel(self) -> None:
        """
        Action cancel.

        Returns:
            None: 无返回值。
        """
        self.dismiss(None)

    def action_submit(self) -> None:
        """
        Action submit.

        Returns:
            None: 无返回值。
        """
        input_widget = self.query_one('#search-input', Input)
        self.dismiss(str(input_widget.value or '').strip())

    @on(Input.Submitted, '#search-input')
    def on_input_submitted(self) -> None:
        """
        On input submitted.

        Returns:
            None: 无返回值。
        """
        self.action_submit()
