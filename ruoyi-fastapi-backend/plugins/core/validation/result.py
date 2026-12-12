"""
插件模块：result。

公开接口（按定义顺序）:
    PluginValidationIssue: 插件校验问题项。
    PluginValidationLevelResolver: 插件校验等级解析器。
        from_ok: 根据通过状态解析校验等级。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass  # noqa: I001
from typing import Literal


ValidationLevel = Literal['error', 'warning', 'info']


@dataclass(frozen=True)
class PluginValidationIssue:
    """
    插件校验问题项。

    Attributes:
        level: 校验等级
        category: 校验分类
        kind: 校验项类型
        path: 问题路径或目标
        message: 问题说明
        suggestion: 修复建议
        ok: 当前校验项是否通过
    """

    level: ValidationLevel
    category: str
    kind: str
    path: str
    message: str
    suggestion: str = ''
    ok: bool = False


class PluginValidationLevelResolver:
    """
    插件校验等级解析器。

    使用 Strategy 模式集中约定校验项等级，避免 CLI、API 和前端分别推断。
    """

    @staticmethod
    def from_ok(ok: bool) -> ValidationLevel:
        """
        根据通过状态解析校验等级。

        Args:
            ok (bool): 校验项是否通过

        Returns:
            ValidationLevel: 校验等级
        """
        return 'info' if ok else 'error'
