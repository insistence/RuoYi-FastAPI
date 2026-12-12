"""
自动化测试：result。

公开接口（按定义顺序）:
    test_plugin_operation_result_reads_ok_payload: 校验插件操作结果可读取成功 payload。
    test_plugin_operation_result_treats_missing_ok_as_failure: 校验插件操作结果将缺失 ok 的 payload 视为失败。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from plugins.core.runtime.result import PluginOperationResult


def test_plugin_operation_result_reads_ok_payload() -> None:
    """
    校验插件操作结果可读取成功 payload。

    Returns:
        None: 无返回值。
    """
    payload = {'ok': True, 'message': 'ok'}
    result = PluginOperationResult.from_payload(payload)

    assert result.ok is True
    assert result.message == 'ok'
    assert result.payload is payload


def test_plugin_operation_result_treats_missing_ok_as_failure() -> None:
    """
    校验插件操作结果将缺失 ok 的 payload 视为失败。

    Returns:
        None: 无返回值。
    """
    result = PluginOperationResult.from_payload({'message': 'unknown'})

    assert result.ok is False
    assert result.message == 'unknown'
