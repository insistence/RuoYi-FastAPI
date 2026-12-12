"""
自动化测试：lifecycle runner。

公开接口（按定义顺序）:
    test_lifecycle_step_runner_runs_steps_in_order: 校验生命周期步骤运行器按声明顺序执行步骤。
    test_lifecycle_step_runner_stops_when_step_returns_payload: 校验生命周期步骤返回 payload 时中止后续步骤。
    test_lifecycle_step_runner_records_failed_step: 校验生命周期步骤异常时记录失败步骤。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import pytest

from plugins.core.runtime.service.lifecycle.runner import (
    PluginLifecycleStep,
    PluginLifecycleStepFailed,
    PluginLifecycleStepRunner,
    PluginLifecycleStepStop,
)


@pytest.mark.asyncio
async def test_lifecycle_step_runner_runs_steps_in_order() -> None:
    """
    校验生命周期步骤运行器按声明顺序执行步骤。

    Returns:
        None: 无返回值。
    """
    calls = []

    async def first(context: dict[str, object]) -> None:
        """
        记录第一个生命周期步骤执行。

        Args:
            context (dict[str, object]): 迁移运行上下文。

        Returns:
            None: 无返回值。
        """
        context['first'] = True
        calls.append('first')

    async def second(context: dict[str, object]) -> None:
        """
        记录第二个生命周期步骤执行。

        Args:
            context (dict[str, object]): 迁移运行上下文。

        Returns:
            None: 无返回值。
        """
        context['second'] = bool(context['first'])
        calls.append('second')

    result = await PluginLifecycleStepRunner(
        [PluginLifecycleStep('first', first), PluginLifecycleStep('second', second)]
    ).run({})

    assert calls == ['first', 'second']
    assert result.context == {'first': True, 'second': True}
    assert result.stop is None


@pytest.mark.asyncio
async def test_lifecycle_step_runner_stops_when_step_returns_payload() -> None:
    """
    校验生命周期步骤返回 payload 时中止后续步骤。

    Returns:
        None: 无返回值。
    """
    calls = []

    async def stop(context: dict[str, object]) -> dict[str, object]:
        """
        返回负载并终止后续生命周期步骤。

        Args:
            context (dict[str, object]): 迁移运行上下文。

        Returns:
            dict[str, object]: 处理结果。
        """
        calls.append('stop')
        return {'ok': False, 'message': 'blocked'}

    async def skipped(context: dict[str, object]) -> None:
        """
        标记不应执行的后续生命周期步骤。

        Args:
            context (dict[str, object]): 迁移运行上下文。

        Returns:
            None: 无返回值。
        """
        calls.append('skipped')

    result = await PluginLifecycleStepRunner(
        [PluginLifecycleStep('stop', stop), PluginLifecycleStep('skipped', skipped)]
    ).run({})

    assert calls == ['stop']
    assert isinstance(result.stop, PluginLifecycleStepStop)
    assert result.stop.payload == {'ok': False, 'message': 'blocked'}


@pytest.mark.asyncio
async def test_lifecycle_step_runner_records_failed_step() -> None:
    """
    校验生命周期步骤异常时记录失败步骤。

    Returns:
        None: 无返回值。
    """

    async def broken(context: dict[str, object]) -> None:
        """
        抛出测试用生命周期步骤异常。

        Args:
            context (dict[str, object]): 迁移运行上下文。

        Returns:
            None: 无返回值。

        Raises:
            RuntimeError: broken step
        """
        raise RuntimeError('broken step')

    with pytest.raises(PluginLifecycleStepFailed) as exc_info:
        await PluginLifecycleStepRunner([PluginLifecycleStep('broken', broken)]).run({})

    assert exc_info.value.step_name == 'broken'
    assert str(exc_info.value.original_error) == 'broken step'
