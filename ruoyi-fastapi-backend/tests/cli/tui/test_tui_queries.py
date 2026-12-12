"""
自动化测试：tui queries。

公开接口（按定义顺序）:
    test_remote_query_timeout_returns_standard_failure: Verify remote query timeout returns standard failure.
    test_cancelled_local_query_does_not_release_capacity_until_thread_finishes: Verify cancelled local query does not
        release capacity until thread finishes.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import asyncio
from threading import Event

import pytest

from cli.tui.queries import TuiQueryExecutor


@pytest.mark.asyncio
async def test_remote_query_timeout_returns_standard_failure() -> None:
    """
    Verify remote query timeout returns standard failure.

    Returns:
        None: 无返回值。
    """
    executor = TuiQueryExecutor(remote_timeout_seconds=0.01)
    cancelled = asyncio.Event()

    async def slow_query() -> dict[str, object]:
        """
        Slow query.

        Returns:
            dict[str, object]: 处理结果。
        """
        try:
            await asyncio.sleep(10)
        finally:
            cancelled.set()
        return {'ok': True}

    result = await executor.run_async(slow_query, label='慢查询')

    assert isinstance(result, dict)
    assert result['ok'] is False
    assert result['timeout'] is True
    assert cancelled.is_set()


@pytest.mark.asyncio
async def test_cancelled_local_query_does_not_release_capacity_until_thread_finishes() -> None:
    """
    Verify cancelled local query does not release capacity until thread finishes.

    Returns:
        None: 无返回值。
    """
    executor = TuiQueryExecutor(local_timeout_seconds=0.1)
    started = Event()
    finish = Event()

    def blocking_query() -> dict[str, object]:
        """
        Blocking query.

        Returns:
            dict[str, object]: 处理结果。
        """
        started.set()
        finish.wait(timeout=2)
        return {'ok': True}

    first_task = asyncio.create_task(executor.run_local(blocking_query, label='第一查询'))
    await asyncio.to_thread(started.wait, 1)
    first_task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await first_task

    second_task = asyncio.create_task(executor.run_local(blocking_query, label='第二查询'))
    await asyncio.sleep(0.05)
    third_result = await executor.run_local(blocking_query, label='第三查询')

    assert isinstance(third_result, dict)
    assert third_result['timeout'] is True

    finish.set()
    second_result = await second_task
    assert isinstance(second_result, dict)
