"""
命令行工具包：cli.metadata。

本模块不定义公开类或函数。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.metadata.command_specs import COMPLETION_SHELL_SPEC_REGISTRY, CompletionShellSpec, CompletionShellSpecRegistry  # noqa: I001
from cli.metadata.option_specs import ENVIRONMENT_OPTION_SERVICE, EnvironmentOptionService


__all__ = [
    'COMPLETION_SHELL_SPEC_REGISTRY',
    'ENVIRONMENT_OPTION_SERVICE',
    'CompletionShellSpec',
    'CompletionShellSpecRegistry',
    'EnvironmentOptionService',
]
