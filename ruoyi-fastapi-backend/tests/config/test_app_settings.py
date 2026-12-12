"""
自动化测试：app settings。

公开接口（按定义顺序）:
    test_app_timezone_accepts_valid_iana_name: Verify app timezone accepts valid iana name.
    test_app_timezone_rejects_invalid_name: Verify app timezone rejects invalid name.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import pytest
from pydantic import ValidationError

from config.env import AppSettings


def test_app_timezone_accepts_valid_iana_name(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify app timezone accepts valid iana name.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    monkeypatch.setenv('APP_TIMEZONE', 'America/New_York')

    assert AppSettings(_env_file=None).app_timezone == 'America/New_York'


@pytest.mark.parametrize('timezone_name', ['', 'Not/A-Timezone'])
def test_app_timezone_rejects_invalid_name(timezone_name: str) -> None:
    """
    Verify app timezone rejects invalid name.

    Args:
        timezone_name (str): Timezone name 参数。

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValidationError, match='APP_TIMEZONE'):
        AppSettings(_env_file=None, app_timezone=timezone_name)
