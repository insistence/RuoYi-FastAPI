"""
命令行工具包：cli.tui.screens。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.tui.screens.browser import BrowserScreen  # noqa: I001
from cli.tui.screens.dashboard import DashboardScreen
from cli.tui.screens.detail import DetailScreen


__all__ = ['BrowserScreen', 'DashboardScreen', 'DetailScreen']
