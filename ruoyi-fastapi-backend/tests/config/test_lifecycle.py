"""
自动化测试：lifecycle。

公开接口（按定义顺序）:
    test_init_create_table_uses_registry_connection: Verify init create table uses registry connection.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from config.database import Base
from config.lifecycle import init_create_table


@pytest.mark.asyncio
async def test_init_create_table_uses_registry_connection(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify init create table uses registry connection.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    connection = SimpleNamespace(run_sync=AsyncMock())

    @asynccontextmanager
    async def connection_context() -> AsyncGenerator[object, None]:
        """
        Connection context.

        Yields:
            AsyncGenerator[object, None]: 迭代产生的结果。
        """
        yield connection

    registry = SimpleNamespace(connection=connection_context)
    monkeypatch.setattr('config.lifecycle.DataSourceRegistry', registry)

    await init_create_table(log_success_enabled=False)

    connection.run_sync.assert_awaited_once_with(Base.metadata.create_all)
