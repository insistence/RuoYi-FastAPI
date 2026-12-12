"""
自动化测试：config manager。

公开接口（按定义顺序）:
    test_validate_update_value_rejects_bool_for_number_config: 校验数值配置拒绝布尔值。
    test_validate_update_value_accepts_int_and_float_for_number_config: 校验数值配置接受整数和浮点数。
    test_validate_update_value_accepts_bool_for_boolean_config: 校验布尔配置接受布尔值。
    test_validate_update_value_rejects_int_for_boolean_config: 校验布尔配置拒绝整数值。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import pytest

from plugins.core.management.service.config import PluginConfigManager
from plugins.core.manifest.schema import PluginConfigItemManifest


def _build_item(**overrides: object) -> PluginConfigItemManifest:
    """
    构造指定类型和值的测试配置项。

    Args:
        **overrides (object): Overrides 参数。

    Returns:
        PluginConfigItemManifest: 处理结果。
    """
    data: dict[str, object] = {'key': 'limit', 'type': 'number', 'default': 5}
    data.update(overrides)
    return PluginConfigItemManifest.model_validate(data)


def test_validate_update_value_rejects_bool_for_number_config() -> None:
    """
    校验数值配置拒绝布尔值。

    Returns:
        None: 无返回值。
    """
    item = _build_item()

    with pytest.raises(ValueError, match='必须是数字'):
        PluginConfigManager.validate_update_value(item, True)

    with pytest.raises(ValueError, match='必须是数字'):
        PluginConfigManager.validate_update_value(item, False)


def test_validate_update_value_accepts_int_and_float_for_number_config() -> None:
    """
    校验数值配置接受整数和浮点数。

    Returns:
        None: 无返回值。
    """
    item = _build_item()

    PluginConfigManager.validate_update_value(item, 10)
    PluginConfigManager.validate_update_value(item, 3.14)


def test_validate_update_value_accepts_bool_for_boolean_config() -> None:
    """
    校验布尔配置接受布尔值。

    Returns:
        None: 无返回值。
    """
    item = _build_item(type='boolean', default=False)

    PluginConfigManager.validate_update_value(item, True)
    PluginConfigManager.validate_update_value(item, False)


def test_validate_update_value_rejects_int_for_boolean_config() -> None:
    """
    校验布尔配置拒绝整数值。

    Returns:
        None: 无返回值。
    """
    item = _build_item(type='boolean', default=False)

    with pytest.raises(ValueError, match='必须是布尔值'):
        PluginConfigManager.validate_update_value(item, 1)
