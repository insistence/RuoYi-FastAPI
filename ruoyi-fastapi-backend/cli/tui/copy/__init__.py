"""
命令行工具包：cli.tui.copy。

公开接口（按定义顺序）:
    TuiCopyService: TUI 文案构造服务。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.tui.copy.actions import TuiActionCopyMixin
from cli.tui.copy.navigation import TuiNavigationCopyMixin
from cli.tui.copy.workspace import TuiWorkspaceCopyMixin


class TuiCopyService(TuiNavigationCopyMixin, TuiActionCopyMixin, TuiWorkspaceCopyMixin):
    """
    TUI 文案构造服务。

    该服务通过组合导航、动作和工作区文案混入对象，统一对外提供
    TUI 所需的文案构造能力，避免入口模块继续堆积实现细节。
    """


TUI_COPY = TuiCopyService()

__all__ = [
    'TUI_COPY',
    'TuiActionCopyMixin',
    'TuiCopyService',
    'TuiNavigationCopyMixin',
    'TuiWorkspaceCopyMixin',
]
