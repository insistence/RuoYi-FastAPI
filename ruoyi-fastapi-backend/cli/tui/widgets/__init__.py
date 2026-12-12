"""
命令行工具包：cli.tui.widgets。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.tui.widgets.status_panel import MetricPanel, SignalRail, StatusPanel  # noqa: I001
from cli.tui.widgets.workspace import (
    NavigationItem,
    RecordDetailView,
    RecordNavigator,
    RecordSummaryView,
    SectionDetailView,
    SectionNavigator,
    WorkspaceHeader,
    WorkspaceHero,
    WorkspaceSidebar,
)


__all__ = [
    'MetricPanel',
    'NavigationItem',
    'RecordDetailView',
    'RecordNavigator',
    'RecordSummaryView',
    'SectionDetailView',
    'SectionNavigator',
    'SignalRail',
    'StatusPanel',
    'WorkspaceHeader',
    'WorkspaceHero',
    'WorkspaceSidebar',
]
