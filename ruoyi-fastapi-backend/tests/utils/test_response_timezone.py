"""
自动化测试：response timezone。

公开接口（按定义顺序）:
    test_response_util_serializes_nested_datetimes_as_fixed_utc_rfc3339: Verify response util serializes nested
        datetimes as fixed utc rfc3339.
    test_response_util_rejects_naive_datetime_output: Verify response util rejects naive datetime output.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import json
from datetime import datetime, timezone

import pytest

from utils.response_util import ResponseUtil


def test_response_util_serializes_nested_datetimes_as_fixed_utc_rfc3339() -> None:
    """
    Verify response util serializes nested datetimes as fixed utc rfc3339.

    Returns:
        None: 无返回值。
    """
    response = ResponseUtil.success(data={'createdAt': datetime(2026, 8, 28, 10, 30, 0, 123456, tzinfo=timezone.utc)})
    payload = json.loads(response.body)

    assert payload['data']['createdAt'] == '2026-08-28T10:30:00.123Z'
    assert payload['time'].endswith('Z')
    assert payload['time'][-5] == '.'


def test_response_util_rejects_naive_datetime_output() -> None:
    """
    Verify response util rejects naive datetime output.

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValueError, match='必须携带时区'):
        ResponseUtil.success(data={'createdAt': datetime(2026, 8, 28, 10, 30)})
