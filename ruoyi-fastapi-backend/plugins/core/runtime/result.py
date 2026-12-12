"""
插件模块：result。

公开接口（按定义顺序）:
    PluginOperationResult: 插件操作结果视图。
        from_payload: 从插件运行时 payload 构建结果视图。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Mapping
from dataclasses import dataclass

from typing_extensions import Self


@dataclass(frozen=True)
class PluginOperationResult:
    """插件操作结果视图。"""

    payload: Mapping[str, object]
    ok: bool
    message: str

    @classmethod
    def from_payload(
        cls,
        payload: Mapping[str, object],
        *,
        default_message: str = '插件操作完成',
    ) -> Self:
        """
        从插件运行时 payload 构建结果视图。

        Args:
            payload (Mapping[str, object]): 插件运行时负载
            default_message (str): 默认消息

        Returns:
            Self: 插件操作结果视图
        """
        return cls(
            payload=payload,
            ok=bool(payload.get('ok', False)),
            message=str(payload.get('message') or default_message),
        )
