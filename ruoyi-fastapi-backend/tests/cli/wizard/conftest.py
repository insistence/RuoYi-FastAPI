"""
自动化测试：conftest。

公开接口（按定义顺序）:
    backend_dir: Backend dir.
    load_module: Load module.
    cli_main: Cli main.
    app_run_flow: App run flow.
    cache_clear_flow: Cache clear flow.
    db_upgrade_flow: Db upgrade flow.
    gen_export_flow: Gen export flow.
    gen_import_flow: Gen import flow.
    prod_check_flow: Prod check flow.
    exit_codes: Exit codes.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import importlib  # noqa: I001
import sys
from collections.abc import Callable
from pathlib import Path
from types import ModuleType

import pytest


BACKEND_DIR = Path(__file__).resolve().parents[3]

if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))


def _load_module(module_name: str) -> ModuleType:
    sys.modules.pop(module_name, None)
    sys.modules.pop('cli', None)
    return importlib.import_module(module_name)


@pytest.fixture
def backend_dir() -> Path:
    """
    Backend dir.

    Returns:
        Path: 处理结果。
    """
    return BACKEND_DIR


@pytest.fixture
def load_module() -> Callable[[str], ModuleType]:
    """
    Load module.

    Returns:
        Callable[[str], ModuleType]: 处理结果。
    """
    return _load_module


@pytest.fixture
def cli_main(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    Cli main.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.main')


@pytest.fixture
def app_run_flow(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    App run flow.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.wizard.flows.app_run')


@pytest.fixture
def cache_clear_flow(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    Cache clear flow.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.wizard.flows.cache_clear')


@pytest.fixture
def db_upgrade_flow(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    Db upgrade flow.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.wizard.flows.db_upgrade')


@pytest.fixture
def gen_export_flow(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    Gen export flow.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.wizard.flows.gen_export')


@pytest.fixture
def gen_import_flow(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    Gen import flow.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.wizard.flows.gen_import')


@pytest.fixture
def prod_check_flow(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    Prod check flow.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.wizard.flows.prod_check')


@pytest.fixture
def exit_codes(load_module: Callable[[str], ModuleType]) -> ModuleType:
    """
    Exit codes.

    Args:
        load_module (Callable[[str], ModuleType]): Load module 参数。

    Returns:
        ModuleType: 处理结果。
    """
    return load_module('cli.exit_codes')
