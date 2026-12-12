"""
命令行工具包：cli.runtime.app。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from .service import APP_RUNTIME, AppRuntimeService  # noqa: I001


__all__ = ['APP_RUNTIME', 'AppRuntimeService']
