"""
插件模块：types。

公开接口（按定义顺序）:
    SupportsModelDump: 支持 Pydantic 风格序列化的对象协议。
        model_dump: 序列化模型。
    SupportsToPayload: 支持运行时 payload 序列化的对象协议。
        to_payload: 序列化为 payload 字典。
    PluginStateRecord: 插件数据库状态记录协议。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Any, Protocol, TypeAlias  # noqa: I001

from pydantic import JsonValue as PydanticJsonValue


JSONScalar: TypeAlias = str | int | float | bool | None
JSONValue: TypeAlias = PydanticJsonValue
JSONObject: TypeAlias = dict[str, JSONValue]
Payload: TypeAlias = dict[str, JSONValue]
PluginConfigValue: TypeAlias = JSONValue


class SupportsModelDump(Protocol):
    """支持 Pydantic 风格序列化的对象协议。"""

    def model_dump(self, *, by_alias: bool = False) -> dict[str, Any]:
        """
        序列化模型。

        Args:
            by_alias (bool): 是否使用字段别名

        Returns:
            dict[str, Any]: 序列化后的字典
        """
        ...


class SupportsToPayload(Protocol):
    """支持运行时 payload 序列化的对象协议。"""

    def to_payload(self) -> dict[str, object]:
        """
        序列化为 payload 字典。

        Returns:
            dict[str, object]: payload 字典
        """
        ...


class PluginStateRecord(Protocol):
    """插件数据库状态记录协议。"""

    plugin_id: str
    installed_version: str | None
    enabled: str | None
    status: str | None
    last_error: str | None
    source: str | None
    backend_path: str | None
    frontend_path: str | None
