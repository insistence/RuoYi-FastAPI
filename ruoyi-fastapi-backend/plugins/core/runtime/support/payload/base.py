"""
插件模块：base。

公开接口（按定义顺序）:
    PluginPayloadModel: 插件运行时 payload 模型基类。
        to_payload: 序列化为现有运行时 dict payload 契约。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Any

from pydantic import BaseModel, ConfigDict


class PluginPayloadModel(BaseModel):
    """插件运行时 payload 模型基类。"""

    model_config = ConfigDict(populate_by_name=True, extra='forbid')

    def to_payload(self, *, exclude_none: bool = False) -> dict[str, Any]:
        """
        序列化为现有运行时 dict payload 契约。

        Args:
            exclude_none (bool): 是否排除 None 字段

        Returns:
            dict[str, Any]: payload 字典
        """
        return self.model_dump(by_alias=True, exclude_none=exclude_none)


__all__ = ['PluginPayloadModel']
