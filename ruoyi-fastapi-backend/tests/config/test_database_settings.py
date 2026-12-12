"""
自动化测试：database settings。

公开接口（按定义顺序）:
    test_db_sources_json_is_parsed_and_password_is_secret: Verify db sources json is parsed and password is secret.
    test_postgresql_uses_sqlglot_postgres_dialect: Verify postgresql uses sqlglot postgres dialect.
    test_data_source_allows_disabling_pool_recycle: Verify data source allows disabling pool recycle.
    test_data_source_rejects_invalid_connect_timeout: Verify data source rejects invalid connect timeout.
    test_database_settings_rejects_empty_or_unknown_default: Verify database settings rejects empty or unknown default.
    test_database_settings_rejects_invalid_source_name: Verify database settings rejects invalid source name.
    test_database_settings_does_not_expose_legacy_flat_fields: Verify database settings does not expose legacy flat
        fields.
    test_get_source_rejects_unconfigured_name: Verify get source rejects unconfigured name.
    test_malformed_sources_json_does_not_echo_password: Verify malformed sources json does not echo password.
    test_invalid_source_fields_do_not_echo_password: Verify invalid source fields do not echo password.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import json  # noqa: I001

import pytest
from pydantic import SecretStr, ValidationError

from config.env import DataBaseSettings, DataSourceNotFoundException, DataSourceSettings


DEFAULT_CONNECT_TIMEOUT = 10


def _source(**overrides: object) -> dict[str, object]:
    values: dict[str, object] = {
        'db_type': 'mysql',
        'db_host': 'db.example.test',
        'db_port': 3306,
        'db_username': 'app',
        'db_password': 'super-secret',
        'db_database': 'appdb',
    }
    values.update(overrides)
    return values


def test_db_sources_json_is_parsed_and_password_is_secret(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify db sources json is parsed and password is secret.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    monkeypatch.setenv('DB_DEFAULT_SOURCE', 'primary')
    monkeypatch.setenv('DB_SOURCES', json.dumps({'primary': _source()}))

    settings = DataBaseSettings(_env_file=None)
    source = settings.default_source

    assert settings.get_source() is source
    assert isinstance(source.db_password, SecretStr)
    assert source.db_password.get_secret_value() == 'super-secret'
    assert source.db_connect_timeout == DEFAULT_CONNECT_TIMEOUT
    assert 'super-secret' not in repr(source)
    assert source.sqlglot_parse_dialect == 'mysql'


def test_postgresql_uses_sqlglot_postgres_dialect() -> None:
    """
    Verify postgresql uses sqlglot postgres dialect.

    Returns:
        None: 无返回值。
    """
    source = DataSourceSettings(**_source(db_type='postgresql', db_port=5432))

    assert source.sqlglot_parse_dialect == 'postgres'


def test_data_source_allows_disabling_pool_recycle() -> None:
    """
    Verify data source allows disabling pool recycle.

    Returns:
        None: 无返回值。
    """
    source = DataSourceSettings(**_source(db_pool_recycle=-1))

    assert source.db_pool_recycle == -1


@pytest.mark.parametrize('db_connect_timeout', [0, -1])
def test_data_source_rejects_invalid_connect_timeout(db_connect_timeout: int) -> None:
    """
    Verify data source rejects invalid connect timeout.

    Args:
        db_connect_timeout (int): Db connect timeout 参数。

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValidationError):
        DataSourceSettings(**_source(db_connect_timeout=db_connect_timeout))


@pytest.mark.parametrize(
    ('field', 'value', 'message'),
    [
        ('DB_SOURCES', '{}', 'DB_SOURCES 不能为空'),
        ('DB_DEFAULT_SOURCE', 'missing', '默认数据源不存在'),
    ],
)
def test_database_settings_rejects_empty_or_unknown_default(
    monkeypatch: pytest.MonkeyPatch,
    field: str,
    value: str,
    message: str,
) -> None:
    """
    Verify database settings rejects empty or unknown default.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。
        field (str): Field 参数。
        value (str): 待处理的值。
        message (str): Message 参数。

    Returns:
        None: 无返回值。
    """
    monkeypatch.setenv('DB_SOURCES', json.dumps({'primary': _source()}))
    monkeypatch.setenv('DB_DEFAULT_SOURCE', 'primary')
    monkeypatch.setenv(field, value)

    with pytest.raises(ValidationError, match=message):
        DataBaseSettings(_env_file=None)


def test_database_settings_rejects_invalid_source_name() -> None:
    """
    Verify database settings rejects invalid source name.

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValidationError, match='数据源名称不合法'):
        DataBaseSettings(
            _env_file=None,
            db_default_source='Primary',
            db_sources={'Primary': DataSourceSettings(**_source())},
        )


def test_database_settings_does_not_expose_legacy_flat_fields() -> None:
    """
    Verify database settings does not expose legacy flat fields.

    Returns:
        None: 无返回值。
    """
    settings = DataBaseSettings(
        _env_file=None,
        db_sources={'primary': DataSourceSettings(**_source())},
    )

    assert not hasattr(settings, 'db_type')
    assert not hasattr(settings, 'db_password')


def test_get_source_rejects_unconfigured_name() -> None:
    """
    Verify get source rejects unconfigured name.

    Returns:
        None: 无返回值。
    """
    settings = DataBaseSettings(
        _env_file=None,
        db_sources={'primary': DataSourceSettings(**_source())},
    )

    with pytest.raises(DataSourceNotFoundException):
        settings.get_source('reporting')


def test_malformed_sources_json_does_not_echo_password(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify malformed sources json does not echo password.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    secret = 'must-not-leak'
    monkeypatch.setenv('DB_SOURCES', f'{{"primary":{{"db_password":"{secret}"')

    with pytest.raises(ValueError, match='DB_SOURCES JSON 格式错误') as exc_info:
        DataBaseSettings(_env_file=None)

    assert secret not in str(exc_info.value)


def test_invalid_source_fields_do_not_echo_password(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify invalid source fields do not echo password.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    secret = 'valid-json-secret'
    monkeypatch.setenv('DB_SOURCES', json.dumps({'primary': {'db_type': 'mysql', 'db_password': secret}}))

    with pytest.raises(ValidationError) as exc_info:
        DataBaseSettings(_env_file=None)

    assert secret not in str(exc_info.value)
