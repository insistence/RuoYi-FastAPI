"""
命令行工具模块：controller。

公开接口（按定义顺序）:
    DevCommandController: 开发命令控制器。
        lint: 执行 Ruff 格式化与静态检查。
        test: 执行项目测试。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.core import (
    DEFAULT_CORE_SERVICES,
    CliContextFactory,
    CliExecutionService,
)
from cli.runtime.dev import DEVELOPMENT_RUNTIME, DevelopmentRuntimeService

from .presenter import DevCommandPresenter


class DevCommandController:
    """
    开发命令控制器。

    该控制器负责组织 `dev` 命令组的上下文准备、runtime 调用、
    payload 注入，以及基于输出格式选择 presenter 或直接返回 JSON。

    Attributes:
        context_factory: CLI 上下文工厂
        execution_service: CLI 执行服务
        presenter: 开发命令文本渲染器
    """

    def __init__(
        self,
        *,
        context_factory: CliContextFactory | None = None,
        execution_service: CliExecutionService | None = None,
        presenter: DevCommandPresenter | None = None,
        runtime_service: DevelopmentRuntimeService | None = None,
    ) -> None:
        """
        初始化开发命令控制器。

        Args:
            context_factory (CliContextFactory | None): CLI 上下文工厂
            execution_service (CliExecutionService | None): CLI 执行服务
            presenter (DevCommandPresenter | None): 开发命令文本渲染器
            runtime_service (DevelopmentRuntimeService | None): 开发运行时服务

        Returns:
            None: None
        """
        self.context_factory = context_factory or DEFAULT_CORE_SERVICES.context_factory
        self.execution_service = execution_service or DEFAULT_CORE_SERVICES.execution_service
        self.presenter = presenter or DevCommandPresenter()
        self.runtime_service = runtime_service or DEVELOPMENT_RUNTIME

    def lint(
        self,
        targets: list[str] | None,
        env: str,
        output: str,
        *,
        check_only: bool,
        fix: bool,
        unsafe_fixes: bool,
    ) -> None:
        """
        执行 Ruff 格式化与静态检查。

        Args:
            targets (list[str] | None): 待检查路径列表
            env (str): 当前命令运行环境
            output (str): 输出格式
            check_only (bool): 是否仅检查不写回
            fix (bool): 是否自动修复可修复问题
            unsafe_fixes (bool): 是否允许不安全修复

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.runtime_service.run_lint(targets, check_only=check_only, fix=fix, unsafe_fixes=unsafe_fixes)
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_dev_lint_text,
        )

    def test(
        self,
        targets: list[str] | None,
        env: str,
        output: str,
        *,
        keyword: str,
        maxfail: int,
        quiet: bool,
    ) -> None:
        """
        执行项目测试。

        Args:
            targets (list[str] | None): 测试目标路径列表
            env (str): 当前命令运行环境
            output (str): 输出格式
            keyword (str): pytest 关键字过滤表达式
            maxfail (int): 最大失败数
            quiet (bool): 是否启用简洁输出

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.runtime_service.run_tests(targets, keyword=keyword, maxfail=maxfail, quiet=quiet)
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_dev_test_text,
        )
