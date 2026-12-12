"""
自动化测试：context factory。

公开接口（按定义顺序）:
    test_suppress_sqlalchemy_logs_disables_echo_for_all_sources: Verify suppress sqlalchemy logs disables echo for all
        sources.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import logging
from types import SimpleNamespace
from unittest.mock import MagicMock

from pytest import MonkeyPatch

from cli.core import context_factory
from cli.core.context_factory import CliRuntimeState


def test_suppress_sqlalchemy_logs_disables_echo_for_all_sources(monkeypatch: MonkeyPatch) -> None:
    """
    Verify suppress sqlalchemy logs disables echo for all sources.

    Args:
        monkeypatch (MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    sources = {
        'primary': SimpleNamespace(db_echo=True),
        'reporting': SimpleNamespace(db_echo=True),
    }
    env_module = SimpleNamespace(DataBaseConfig=SimpleNamespace(db_sources=sources))
    loggers: dict[str, MagicMock] = {}

    monkeypatch.setattr(context_factory, 'import_module', lambda _name: env_module)

    def get_logger(name: str) -> MagicMock:
        """
        Get logger.

        Args:
            name (str): Name 参数。

        Returns:
            MagicMock: 查询或读取的结果。
        """
        logger = MagicMock()
        loggers[name] = logger
        return logger

    monkeypatch.setattr(
        context_factory,
        'logging',
        SimpleNamespace(WARNING=logging.WARNING, getLogger=get_logger),
    )

    state = CliRuntimeState()
    state.suppress_sqlalchemy_logs()

    assert all(not source.db_echo for source in sources.values())
    assert state.sqlalchemy_logs_suppressed is True
    assert set(loggers) == {
        'sqlalchemy',
        'sqlalchemy.engine',
        'sqlalchemy.engine.Engine',
        'sqlalchemy.pool',
    }
    for logger in loggers.values():
        logger.setLevel.assert_called_once_with(logging.WARNING)
