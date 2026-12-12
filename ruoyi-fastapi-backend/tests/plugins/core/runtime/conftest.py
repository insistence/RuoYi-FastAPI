"""
自动化测试：conftest。

公开接口（按定义顺序）:
    isolate_fake_plugin_service: 在每个运行时测试前后重置共享 fake 状态。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Generator

import pytest

from tests.plugins.core.runtime.fakes import FakePluginService


@pytest.fixture(autouse=True)
def isolate_fake_plugin_service() -> Generator[None, None, None]:
    """
    在每个运行时测试前后重置共享 fake 状态。

    Yields:
        Generator[None, None, None]: 迭代产生的结果。
    """
    FakePluginService.reset()
    yield
    FakePluginService.reset()
