"""
自动化测试：app run。

公开接口（按定义顺序）:
    test_app_run_wizard_execs_nested_cli_after_confirmation: Verify app run wizard execs nested cli after confirmation.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from types import ModuleType, SimpleNamespace

from pytest import MonkeyPatch


def test_app_run_wizard_execs_nested_cli_after_confirmation(
    monkeypatch: MonkeyPatch,
    app_run_flow: ModuleType,
) -> None:
    """
    Verify app run wizard execs nested cli after confirmation.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。
        app_run_flow (ModuleType): App run flow 参数。

    Returns:
        None: 无返回值。
    """
    captured: dict[str, object] = {}
    answers = iter(['dev', False, True])
    monkeypatch.setattr(
        app_run_flow.AppRunWizardFlow,
        'prompt_service',
        SimpleNamespace(
            prompt_env=lambda default_env='dev': next(answers),
            prompt_confirm=lambda prompt_text, default_value=False: next(answers),
        ),
    )
    monkeypatch.setattr(
        app_run_flow.AppRunWizardFlow.context_factory,
        'build_readonly',
        lambda env, output: SimpleNamespace(env=env, output=output),
    )
    monkeypatch.setattr(
        app_run_flow.AppRunWizardFlow,
        'nested_live_command_runner',
        lambda *arguments: captured.update({'arguments': arguments}),
    )

    app_run_flow.run_app_run_wizard()

    assert captured['arguments'] == ('app', 'run', '--env=dev')
