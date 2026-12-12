"""
自动化测试：main。

公开接口（按定义顺序）:
    test_cli_main_runner_reuses_single_project_runtime_locator: 校验 CLI
        根运行器与导入期参数作用域共享同一个项目定位器实例。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import importlib


def test_cli_main_runner_reuses_single_project_runtime_locator() -> None:
    """
    校验 CLI 根运行器与导入期参数作用域共享同一个项目定位器实例。

    Returns:
        None: None
    """
    cli_main = importlib.import_module('cli.main')

    assert cli_main.CLI_MAIN_RUNNER.project_runtime_locator is cli_main.PROJECT_RUNTIME_LOCATOR
    assert cli_main.CLI_MAIN_RUNNER.import_argv_scope.project_runtime_locator is cli_main.PROJECT_RUNTIME_LOCATOR
