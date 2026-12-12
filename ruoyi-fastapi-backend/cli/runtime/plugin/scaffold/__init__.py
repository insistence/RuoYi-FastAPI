"""
命令行工具包：cli.runtime.plugin.scaffold。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from .backend import PluginBackendScaffoldTemplateBuilder  # noqa: I001
from .builder import PluginScaffoldBuilder
from .frontend import FrontendVersion, PluginFrontendScaffoldTemplateBuilder, PluginFrontendVersionResolver
from .naming import PluginScaffoldNaming
from .options import PluginScaffoldOptions, PluginScaffoldTemplateResolver
from .payload import (
    PluginScaffoldConflictPayload,
    PluginScaffoldPayloadBuilder,
    PluginScaffoldPlanPayload,
    PluginScaffoldSuccessPayload,
)


__all__ = [
    'FrontendVersion',
    'PluginBackendScaffoldTemplateBuilder',
    'PluginFrontendScaffoldTemplateBuilder',
    'PluginFrontendVersionResolver',
    'PluginScaffoldBuilder',
    'PluginScaffoldConflictPayload',
    'PluginScaffoldNaming',
    'PluginScaffoldOptions',
    'PluginScaffoldPayloadBuilder',
    'PluginScaffoldPlanPayload',
    'PluginScaffoldSuccessPayload',
    'PluginScaffoldTemplateResolver',
]
