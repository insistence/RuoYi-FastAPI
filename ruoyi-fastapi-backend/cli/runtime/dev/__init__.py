"""
命令行工具包：cli.runtime.dev。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from .service import DEVELOPMENT_RUNTIME, DevelopmentRuntimeService  # noqa: I001


__all__ = ['DEVELOPMENT_RUNTIME', 'DevelopmentRuntimeService']
