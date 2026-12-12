"""
自动化测试：tui platform。

公开接口（按定义顺序）:
    test_windows_enables_reduced_motion_by_default: Verify windows enables reduced motion by default.
    test_reduced_motion_environment_override_wins: Verify reduced motion environment override wins.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from pytest import MonkeyPatch

from cli.tui import platform as platform_module


def test_windows_enables_reduced_motion_by_default(monkeypatch: MonkeyPatch) -> None:
    """
    Verify windows enables reduced motion by default.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    monkeypatch.delenv('RUOYI_TUI_REDUCED_MOTION', raising=False)
    monkeypatch.setattr(platform_module.sys, 'platform', 'win32')

    policy = platform_module.TuiPlatformPolicy.detect()

    assert policy.reduced_motion is True


def test_reduced_motion_environment_override_wins(monkeypatch: MonkeyPatch) -> None:
    """
    Verify reduced motion environment override wins.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    monkeypatch.setattr(platform_module.sys, 'platform', 'win32')
    monkeypatch.setenv('RUOYI_TUI_REDUCED_MOTION', 'off')

    policy = platform_module.TuiPlatformPolicy.detect()

    assert policy.reduced_motion is False
