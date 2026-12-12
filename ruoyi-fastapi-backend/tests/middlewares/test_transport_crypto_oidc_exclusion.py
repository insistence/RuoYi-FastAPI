"""
自动化测试：transport crypto oidc exclusion。

公开接口（按定义顺序）:
    test_standard_oidc_paths_are_always_excluded_from_transport_envelope: Verify standard oidc paths are always excluded
        from transport envelope.
    test_interaction_api_is_not_implicitly_excluded: Verify interaction api is not implicitly excluded.
    test_app_root_path_is_removed_before_oidc_exclusion: Verify app root path is removed before oidc exclusion.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import pytest

from config.env import AppConfig, TransportCryptoConfig
from middlewares.transport_crypto_middleware import TransportCryptoMiddleware


def test_standard_oidc_paths_are_always_excluded_from_transport_envelope(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify standard oidc paths are always excluded from transport envelope.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    monkeypatch.setattr(TransportCryptoConfig, 'transport_crypto_exclude_paths', '')

    assert all(
        TransportCryptoMiddleware._is_excluded_path(path) for path in TransportCryptoMiddleware._STANDARD_OIDC_PATHS
    )


def test_interaction_api_is_not_implicitly_excluded() -> None:
    """
    Verify interaction api is not implicitly excluded.

    Returns:
        None: 无返回值。
    """
    assert not TransportCryptoMiddleware._is_excluded_path('/auth/interaction/interaction-id/login')


def test_app_root_path_is_removed_before_oidc_exclusion(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify app root path is removed before oidc exclusion.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    monkeypatch.setattr(AppConfig, 'app_root_path', '/dev-api')

    normalized_path = TransportCryptoMiddleware._normalize_path('/dev-api/oauth2/token')

    assert normalized_path == '/oauth2/token'
    assert TransportCryptoMiddleware._is_excluded_path(normalized_path)
