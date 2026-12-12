"""
自动化测试：database registry。

公开接口（按定义顺序）:
    test_database_urls_use_structured_url_and_hide_password: Verify database urls use structured url and hide password.
    test_engine_factories_use_driver_specific_connect_timeout: Verify engine factories use driver specific connect
        timeout.
    test_async_session_factory_disables_expiration_after_commit: Verify async session factory disables expiration after
        commit.
    test_health_check_rejects_non_utc_database_session: Verify health check rejects non utc database session.
    test_initialize_can_suppress_worker_startup_logs: Verify initialize can suppress worker startup logs.
    test_initialize_logs_source_name: Verify initialize logs source name.
    test_optional_source_recovers_after_cooldown: Verify optional source recovers after cooldown.
    test_optional_engine_creation_failure_degrades_and_recovers: Verify optional engine creation failure degrades and
        recovers.
    test_required_engine_creation_failure_disposes_other_sources: Verify required engine creation failure disposes other
        sources.
    test_initialize_logs_all_sources_and_safe_failure_details: Verify initialize logs all sources and safe failure
        details.
    test_invalidated_operational_error_marks_source_down_then_recovers: Verify invalidated operational error marks
        source down then recovers.
    test_non_invalidated_operational_error_does_not_mark_source_down: Verify non invalidated operational error does not
        mark source down.
    test_multiple_sources_have_independent_engines_and_factories: Verify multiple sources have independent engines and
        factories.
    test_dispose_all_releases_sync_and_async_engines: Verify dispose all releases sync and async engines.
    test_dispose_all_attempts_every_engine_when_disposal_fails: Verify dispose all attempts every engine when disposal
        fails.
    test_dependency_provider_is_cached_per_source: Verify dependency provider is cached per source.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import AsyncGenerator  # noqa: I001
from contextlib import asynccontextmanager
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, call

import pytest
from sqlalchemy import URL
from sqlalchemy.exc import OperationalError
from typing_extensions import Self

from common.aspect.db_session import DBSessionDependency, get_db_session_provider
from config import database
from exceptions.exception import DataSourceInitializationException, DataSourceUnavailableException


EXPECTED_CONNECT_TIMEOUT = 7


def _source(*, required: bool = True) -> SimpleNamespace:
    return SimpleNamespace(
        db_type='mysql',
        db_host='db.example',
        db_port=3306,
        db_username='user',
        db_password='p@ss/w0rd',
        db_database='application',
        db_echo=False,
        db_connect_timeout=7,
        db_max_overflow=1,
        db_pool_size=1,
        db_pool_recycle=60,
        db_pool_timeout=2,
        db_required=required,
    )


def test_database_urls_use_structured_url_and_hide_password() -> None:
    """
    Verify database urls use structured url and hide password.

    Returns:
        None: 无返回值。
    """
    config = _source()
    async_url = database.build_async_sqlalchemy_database_url(config)
    sync_url = database.build_sync_sqlalchemy_database_url(config)

    assert isinstance(async_url, URL)
    assert async_url.drivername == 'mysql+asyncmy'
    assert sync_url.drivername == 'mysql+pymysql'
    assert async_url.password == 'p@ss/w0rd'
    assert 'p@ss' not in repr(async_url)


@pytest.mark.parametrize(
    ('db_type', 'db_port', 'async_timeout_key', 'sync_timeout_key'),
    [
        ('mysql', 3306, 'connect_timeout', 'connect_timeout'),
        ('postgresql', 5432, 'timeout', 'connect_timeout'),
    ],
)
def test_engine_factories_use_driver_specific_connect_timeout(
    monkeypatch: pytest.MonkeyPatch,
    db_type: str,
    db_port: int,
    async_timeout_key: str,
    sync_timeout_key: str,
) -> None:
    """
    Verify engine factories use driver specific connect timeout.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。
        db_type (str): 数据库类型。
        db_port (int): Db port 参数。
        async_timeout_key (str): Async timeout key 参数。
        sync_timeout_key (str): Sync timeout key 参数。

    Returns:
        None: 无返回值。
    """
    config = _source()
    config.db_type = db_type
    config.db_port = db_port
    async_engine = object()
    sync_engine = object()
    captured_options: dict[str, dict[str, object]] = {}

    def create_async_engine(_url: URL, **options: object) -> object:
        """
        Create async engine.

        Args:
            _url (URL): Url 参数。
            **options (object): Options 参数。

        Returns:
            object: 处理结果。
        """
        captured_options['async'] = options
        return async_engine

    def create_sync_engine(_url: URL, **options: object) -> object:
        """
        Create sync engine.

        Args:
            _url (URL): Url 参数。
            **options (object): Options 参数。

        Returns:
            object: 处理结果。
        """
        captured_options['sync'] = options
        return sync_engine

    monkeypatch.setattr(database, 'create_async_engine', create_async_engine)
    monkeypatch.setattr(database, 'create_engine', create_sync_engine)

    assert database.create_async_db_engine(config=config) is async_engine
    assert database.create_sync_db_engine(config=config) is sync_engine
    async_connect_args = captured_options['async']['connect_args']
    sync_connect_args = captured_options['sync']['connect_args']
    assert async_connect_args[async_timeout_key] == EXPECTED_CONNECT_TIMEOUT
    assert sync_connect_args[sync_timeout_key] == EXPECTED_CONNECT_TIMEOUT
    if db_type == 'mysql':
        assert async_connect_args['init_command'] == "SET time_zone = '+00:00'"
        assert sync_connect_args['init_command'] == "SET time_zone = '+00:00'"
    else:
        assert async_connect_args['server_settings'] == {'timezone': 'UTC'}
        assert sync_connect_args['options'] == '-c timezone=UTC'
    assert captured_options['async']['pool_use_lifo'] is True
    assert captured_options['sync']['pool_use_lifo'] is True


def test_async_session_factory_disables_expiration_after_commit() -> None:
    """
    Verify async session factory disables expiration after commit.

    Returns:
        None: 无返回值。
    """
    factory = database.create_async_session_factory(MagicMock())

    assert factory.kw['expire_on_commit'] is False


class _Begin:
    """Begin test helper."""

    def __init__(
        self,
        should_fail: bool = False,
        session_timezone: str = '+00:00',
    ) -> None:
        self.should_fail = should_fail
        self.session_timezone = session_timezone

    async def __aenter__(self) -> Self:
        if self.should_fail:
            raise RuntimeError('password=secret')
        return self

    async def __aexit__(self, *_args: object) -> bool:
        return False

    async def execute(self, statement: object) -> SimpleNamespace:
        """
        Execute.

        Args:
            statement (object): 待执行的数据库语句。

        Returns:
            SimpleNamespace: 处理结果。
        """
        scalar_value = 1 if str(statement) == 'SELECT 1' else self.session_timezone
        return SimpleNamespace(scalar_one=lambda: scalar_value)


class _Engine:
    """Engine test helper."""

    def __init__(self) -> None:
        self.should_fail = True
        self.session_timezone = '+00:00'
        self.dispose = AsyncMock()

    def begin(self) -> _Begin:
        """
        Begin.

        Returns:
            _Begin: 处理结果。
        """
        return _Begin(self.should_fail, self.session_timezone)


@pytest.mark.asyncio
async def test_health_check_rejects_non_utc_database_session(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify health check rejects non utc database session.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    engine = _Engine()
    engine.should_fail = False
    engine.session_timezone = 'SYSTEM'
    monkeypatch.setattr(database, 'create_async_db_engine', lambda config: engine)
    registry = database._DataSourceRegistry(
        SimpleNamespace(db_default_source='primary', db_sources={'primary': _source()})
    )

    with pytest.raises(DataSourceInitializationException) as exc_info:
        await registry.initialize(log_enabled=False)

    assert exc_info.value.error_type == 'RuntimeError'
    assert registry._runtimes == {}


@pytest.mark.asyncio
async def test_initialize_can_suppress_worker_startup_logs(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify initialize can suppress worker startup logs.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    primary_engine = _Engine()
    primary_engine.should_fail = False
    optional_engine = _Engine()
    monkeypatch.setattr(
        database,
        'create_async_db_engine',
        lambda config: primary_engine if config.db_required else optional_engine,
    )
    registry = database._DataSourceRegistry(
        SimpleNamespace(
            db_default_source='primary',
            db_sources={'primary': _source(), 'reporting': _source(required=False)},
        )
    )
    source_logger = MagicMock()
    monkeypatch.setattr(database, 'logger', source_logger)

    await registry.initialize(log_enabled=False)

    source_logger.bind.assert_not_called()
    assert registry._runtimes['primary'].available
    assert not registry._runtimes['reporting'].available

    optional_engine.should_fail = False
    registry._runtimes['reporting'].next_retry_at = None
    async with registry.connection('reporting'):
        pass
    source_logger.bind.assert_not_called()
    await registry.dispose_all()


@pytest.mark.asyncio
async def test_initialize_logs_source_name(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify initialize logs source name.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    engine = _Engine()
    engine.should_fail = False
    monkeypatch.setattr(database, 'create_async_db_engine', lambda config: engine)
    registry = database._DataSourceRegistry(
        SimpleNamespace(db_default_source='primary', db_sources={'primary': _source()})
    )
    source_logger = MagicMock()
    monkeypatch.setattr(database, 'logger', source_logger)

    await registry.initialize()

    source_logger.bind.assert_called_once_with(
        data_source='primary', database_type='mysql', required=True, session_timezone='+00:00'
    )
    source_logger.bind.return_value.info.assert_called_once_with('✅ 数据源 primary 初始化成功，sessionTimeZone=+00:00')
    await registry.dispose_all()


@pytest.mark.asyncio
async def test_optional_source_recovers_after_cooldown(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify optional source recovers after cooldown.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    primary_engine = _Engine()
    primary_engine.should_fail = False
    optional_engine = _Engine()
    monkeypatch.setattr(
        database,
        'create_async_db_engine',
        lambda config: primary_engine if config.db_required else optional_engine,
    )
    settings = SimpleNamespace(
        db_default_source='primary',
        db_sources={'primary': _source(), 'reporting': _source(required=False)},
    )
    registry = database._DataSourceRegistry(settings)

    await registry.initialize()
    assert not registry._runtimes['reporting'].available
    optional_engine.should_fail = False
    runtime = registry._runtimes['reporting']
    runtime.next_retry_at = None
    async with registry.connection('reporting'):
        pass
    assert runtime.available
    await registry.dispose_all()


@pytest.mark.asyncio
async def test_optional_engine_creation_failure_degrades_and_recovers(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify optional engine creation failure degrades and recovers.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    primary_config = _source()
    optional_config = _source(required=False)
    primary_engine = _Engine()
    primary_engine.should_fail = False
    optional_engine = _Engine()
    optional_engine.should_fail = False
    optional_creation_fails = True

    def create_engine(config: SimpleNamespace) -> _Engine:
        """
        Create engine.

        Args:
            config (SimpleNamespace): Config 参数。

        Returns:
            _Engine: 处理结果。

        Raises:
            ModuleNotFoundError: driver is not installed
        """
        nonlocal optional_creation_fails
        if config is optional_config and optional_creation_fails:
            raise ModuleNotFoundError('driver is not installed')
        return optional_engine if config is optional_config else primary_engine

    monkeypatch.setattr(database, 'create_async_db_engine', create_engine)
    registry = database._DataSourceRegistry(
        SimpleNamespace(
            db_default_source='primary',
            db_sources={'primary': primary_config, 'reporting': optional_config},
        )
    )

    await registry.initialize()
    runtime = registry._runtimes['reporting']
    assert runtime.async_engine is None
    assert not runtime.available

    optional_creation_fails = False
    runtime.next_retry_at = None
    async with registry.connection('reporting'):
        pass

    assert runtime.async_engine is optional_engine
    assert runtime.available
    await registry.dispose_all()


@pytest.mark.asyncio
async def test_required_engine_creation_failure_disposes_other_sources(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify required engine creation failure disposes other sources.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    primary_config = _source()
    optional_config = _source(required=False)
    optional_engine = _Engine()
    optional_engine.should_fail = False

    def create_engine(config: SimpleNamespace) -> _Engine:
        """
        Create engine.

        Args:
            config (SimpleNamespace): Config 参数。

        Returns:
            _Engine: 处理结果。

        Raises:
            ModuleNotFoundError: required driver is not installed
        """
        if config is primary_config:
            raise ModuleNotFoundError('required driver is not installed')
        return optional_engine

    monkeypatch.setattr(database, 'create_async_db_engine', create_engine)
    registry = database._DataSourceRegistry(
        SimpleNamespace(
            db_default_source='primary',
            db_sources={'primary': primary_config, 'reporting': optional_config},
        )
    )

    with pytest.raises(DataSourceInitializationException):
        await registry.initialize()

    optional_engine.dispose.assert_awaited_once_with()
    assert registry._runtimes == {}


@pytest.mark.asyncio
async def test_initialize_logs_all_sources_and_safe_failure_details(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify initialize logs all sources and safe failure details.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    primary_engine = _Engine()
    reporting_engine = _Engine()
    reporting_engine.should_fail = False
    monkeypatch.setattr(
        database,
        'create_async_db_engine',
        lambda config: primary_engine if config.db_required else reporting_engine,
    )
    registry = database._DataSourceRegistry(
        SimpleNamespace(
            db_default_source='primary',
            db_sources={'primary': _source(), 'reporting': _source(required=False)},
        )
    )
    source_logger = MagicMock()
    monkeypatch.setattr(database, 'logger', source_logger)

    with pytest.raises(DataSourceInitializationException) as exc_info:
        await registry.initialize()

    assert exc_info.value.error_type == 'RuntimeError'
    assert exc_info.value.error_code is None
    assert source_logger.bind.call_args_list == [
        call(
            data_source='primary',
            database_type='mysql',
            required=True,
            error_type='RuntimeError',
            error_code=None,
        ),
        call(data_source='reporting', database_type='mysql', required=False, session_timezone='+00:00'),
    ]
    source_logger.bind.return_value.error.assert_called_once_with(
        '❌ 必需数据源 primary 连接检查失败，错误类型：RuntimeError'
    )
    source_logger.bind.return_value.info.assert_called_once_with(
        '✅ 数据源 reporting 初始化成功，sessionTimeZone=+00:00'
    )
    assert 'secret' not in str(source_logger.mock_calls)


@pytest.mark.asyncio
async def test_invalidated_operational_error_marks_source_down_then_recovers(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify invalidated operational error marks source down then recovers.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    engine = _Engine()
    engine.should_fail = False
    monkeypatch.setattr(database, 'create_async_db_engine', lambda config: engine)
    registry = database._DataSourceRegistry(
        SimpleNamespace(db_default_source='primary', db_sources={'primary': _source()})
    )
    await registry.initialize()
    runtime = registry._runtimes['primary']
    session_closed = False

    @asynccontextmanager
    async def session_factory() -> AsyncGenerator[object, None]:
        """
        Session factory.

        Yields:
            AsyncGenerator[object, None]: 迭代产生的结果。
        """
        nonlocal session_closed
        try:
            yield object()
        finally:
            session_closed = True

    runtime.async_session_factory = session_factory
    with pytest.raises(DataSourceUnavailableException):
        async with registry.session():
            raise OperationalError(
                'SELECT 1',
                {},
                RuntimeError('connection lost'),
                connection_invalidated=True,
            )

    assert session_closed
    assert not runtime.available
    with pytest.raises(DataSourceUnavailableException):
        async with registry.session():
            pass

    runtime.next_retry_at = None
    async with registry.session() as session:
        assert session is not None
    assert runtime.available
    await registry.dispose_all()


@pytest.mark.asyncio
async def test_non_invalidated_operational_error_does_not_mark_source_down(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify non invalidated operational error does not mark source down.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    engine = _Engine()
    engine.should_fail = False
    monkeypatch.setattr(database, 'create_async_db_engine', lambda config: engine)
    registry = database._DataSourceRegistry(
        SimpleNamespace(db_default_source='primary', db_sources={'primary': _source()})
    )
    await registry.initialize()
    runtime = registry._runtimes['primary']

    @asynccontextmanager
    async def session_factory() -> AsyncGenerator[object, None]:
        """
        Session factory.

        Yields:
            AsyncGenerator[object, None]: 迭代产生的结果。
        """
        yield object()

    runtime.async_session_factory = session_factory

    with pytest.raises(OperationalError):
        async with registry.session():
            raise OperationalError('UPDATE sys_user', {}, RuntimeError('deadlock'))

    assert runtime.available
    assert runtime.next_retry_at is None
    await registry.dispose_all()


@pytest.mark.asyncio
async def test_multiple_sources_have_independent_engines_and_factories(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify multiple sources have independent engines and factories.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    primary_config = _source()
    reporting_config = _source(required=False)
    engines = {id(primary_config): _Engine(), id(reporting_config): _Engine()}
    for engine in engines.values():
        engine.should_fail = False
    monkeypatch.setattr(database, 'create_async_db_engine', lambda config: engines[id(config)])
    registry = database._DataSourceRegistry(
        SimpleNamespace(
            db_default_source='primary',
            db_sources={'primary': primary_config, 'reporting': reporting_config},
        )
    )

    await registry.initialize()

    assert registry.get_async_engine() is engines[id(primary_config)]
    assert registry.get_async_engine('reporting') is engines[id(reporting_config)]
    assert (
        registry._runtimes['primary'].async_session_factory is not registry._runtimes['reporting'].async_session_factory
    )
    await registry.dispose_all()


@pytest.mark.asyncio
async def test_dispose_all_releases_sync_and_async_engines(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify dispose all releases sync and async engines.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    engine = _Engine()
    engine.should_fail = False
    sync_engine = MagicMock()
    monkeypatch.setattr(database, 'create_async_db_engine', lambda config: engine)
    monkeypatch.setattr(database, 'create_sync_db_engine', lambda config: sync_engine)
    registry = database._DataSourceRegistry(
        SimpleNamespace(db_default_source='primary', db_sources={'primary': _source()})
    )
    await registry.initialize()
    assert registry.get_sync_engine() is sync_engine

    await registry.dispose_all()

    sync_engine.dispose.assert_called_once_with()
    engine.dispose.assert_awaited_once_with()
    assert registry._runtimes == {}


@pytest.mark.asyncio
async def test_dispose_all_attempts_every_engine_when_disposal_fails(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify dispose all attempts every engine when disposal fails.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    registry = database._DataSourceRegistry(
        SimpleNamespace(
            db_default_source='primary',
            db_sources={'primary': _source(), 'reporting': _source(required=False)},
        )
    )
    primary = registry._runtime('primary')
    reporting = registry._runtime('reporting')
    primary.sync_engine = MagicMock()
    reporting.sync_engine = MagicMock()
    primary.sync_engine.dispose.side_effect = RuntimeError('sync failed')
    primary.async_engine = MagicMock()
    reporting.async_engine = MagicMock()
    primary.async_engine.dispose = AsyncMock(side_effect=RuntimeError('async failed'))
    reporting.async_engine.dispose = AsyncMock()
    source_logger = MagicMock()
    monkeypatch.setattr(database, 'logger', source_logger)

    await registry.dispose_all()

    primary.sync_engine.dispose.assert_called_once_with()
    reporting.sync_engine.dispose.assert_called_once_with()
    primary.async_engine.dispose.assert_awaited_once_with()
    reporting.async_engine.dispose.assert_awaited_once_with()
    expected_warning_count = 2
    assert source_logger.bind.return_value.warning.call_count == expected_warning_count
    assert registry._runtimes == {}


def test_dependency_provider_is_cached_per_source() -> None:
    """
    Verify dependency provider is cached per source.

    Returns:
        None: 无返回值。
    """
    assert get_db_session_provider('reporting') is get_db_session_provider('reporting')
    assert get_db_session_provider('reporting') is not get_db_session_provider('archive')
    assert DBSessionDependency('reporting').dependency is get_db_session_provider('reporting')
