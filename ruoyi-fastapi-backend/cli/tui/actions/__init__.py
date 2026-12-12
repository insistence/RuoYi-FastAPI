"""
命令行工具包：cli.tui.actions。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.tui.actions.bootstrap import TUI_ACTION_EXECUTION_SERVICE, TUI_ACTION_PRESENTATION_SERVICE, TUI_ACTION_REGISTRY  # noqa: I001
from cli.tui.actions.models import TuiActionResult, TuiActionSpec


__all__ = [
    'TUI_ACTION_EXECUTION_SERVICE',
    'TUI_ACTION_PRESENTATION_SERVICE',
    'TUI_ACTION_REGISTRY',
    'TuiActionResult',
    'TuiActionSpec',
]
