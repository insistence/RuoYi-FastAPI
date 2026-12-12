"""
插件模块：runner。

公开接口（按定义顺序）:
    PluginLifecycleStepFailed: 插件生命周期步骤执行失败。
    PluginLifecycleStepStop: 插件生命周期步骤中止结果。
    PluginLifecycleStep: 插件生命周期声明式步骤。
    PluginLifecycleStepRunResult: 插件生命周期步骤运行结果。
    PluginLifecycleStepRunner: 插件生命周期声明式步骤运行器。
        run: 按顺序执行生命周期步骤。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Awaitable, Callable  # noqa: I001
from dataclasses import dataclass
from typing import Generic, TypeVar

from ..responses import PluginLifecycleResponse


TContext = TypeVar('TContext')
TStepResult = PluginLifecycleResponse | None


class PluginLifecycleStepFailed(Exception):
    """插件生命周期步骤执行失败。"""

    def __init__(
        self,
        step_name: str,
        original_error: Exception,
    ) -> None:
        """
        初始化生命周期步骤失败异常。

        Args:
            step_name (str): 失败步骤名称
            original_error (Exception): 原始异常

        Returns:
            None: 无返回值。
        """
        super().__init__(str(original_error))
        self.step_name = step_name
        self.original_error = original_error


@dataclass(slots=True)
class PluginLifecycleStepStop:
    """插件生命周期步骤中止结果。"""

    step_name: str
    payload: PluginLifecycleResponse


@dataclass(slots=True)
class PluginLifecycleStep(Generic[TContext]):
    """插件生命周期声明式步骤。"""

    name: str
    handler: Callable[[TContext], Awaitable[TStepResult]]


@dataclass(slots=True)
class PluginLifecycleStepRunResult(Generic[TContext]):
    """插件生命周期步骤运行结果。"""

    context: TContext
    stop: PluginLifecycleStepStop | None = None


class PluginLifecycleStepRunner(Generic[TContext]):
    """插件生命周期声明式步骤运行器。"""

    def __init__(self, steps: list[PluginLifecycleStep[TContext]]) -> None:
        """
        初始化生命周期步骤运行器。

        Args:
            steps (list[PluginLifecycleStep[TContext]]): 生命周期步骤列表

        Returns:
            None: 无返回值。
        """
        self.steps = steps

    async def run(self, context: TContext) -> PluginLifecycleStepRunResult[TContext]:
        """
        按顺序执行生命周期步骤。

        Args:
            context (TContext): 生命周期上下文

        Returns:
            PluginLifecycleStepRunResult[TContext]: 生命周期运行结果

        Raises:
            PluginLifecycleStepFailed: 未满足当前函数显式校验的约束时抛出。
        """
        for step in self.steps:
            try:
                payload = await step.handler(context)
            except Exception as exc:
                raise PluginLifecycleStepFailed(step.name, exc) from exc
            if payload is not None:
                return PluginLifecycleStepRunResult(context=context, stop=PluginLifecycleStepStop(step.name, payload))

        return PluginLifecycleStepRunResult(context=context)
