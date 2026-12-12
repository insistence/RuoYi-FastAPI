"""
插件模块：utils。

公开接口（按定义顺序）:
    validate_plugin_id_value: 校验插件 ID。
    escape_sql_like: 转义 SQL LIKE 模式中的通配符。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import re  # noqa: I001


PLUGIN_ID_PATTERN_TEXT = r'[a-z][a-z0-9_]{1,63}'
PLUGIN_ID_PATTERN = re.compile(rf'^{PLUGIN_ID_PATTERN_TEXT}$')


def validate_plugin_id_value(plugin_id: str, *, field_name: str = '插件ID') -> str:
    """
    校验插件 ID。

    Args:
        plugin_id (str): 插件 ID
        field_name (str): 错误提示中的字段名称

    Returns:
        str: 校验后的插件 ID

    Raises:
        ValueError: 未满足当前函数显式校验的约束时抛出。
    """
    if not PLUGIN_ID_PATTERN.match(plugin_id):
        raise ValueError(f'{field_name}必须以小写字母开头，且只能包含小写字母、数字和下划线，长度为2-64')
    return plugin_id


def escape_sql_like(value: str) -> str:
    """
    转义 SQL LIKE 模式中的通配符。

    Args:
        value (str): 原始字面量

    Returns:
        str: 可安全拼接到 LIKE 模式中的字面量
    """
    return value.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')
