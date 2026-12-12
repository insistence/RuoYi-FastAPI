"""
插件包：plugins.core.runtime.service.lifecycle。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from .enable import PluginEnableUseCase  # noqa: I001
from .install import PluginInstallUseCase
from .purge import PluginPurgeUseCase
from .upgrade import PluginUpgradeUseCase


__all__ = [
    'PluginEnableUseCase',
    'PluginInstallUseCase',
    'PluginPurgeUseCase',
    'PluginUpgradeUseCase',
]
