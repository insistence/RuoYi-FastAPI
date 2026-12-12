"""
自动化测试：redis keys。

公开接口（按定义顺序）:
    test_oidc_keys_are_isolated_from_legacy_access_token_namespace: Verify oidc keys are isolated from legacy access
        token namespace.
    test_sensitive_identifiers_use_independent_32_byte_pepper: Verify sensitive identifiers use independent 32 byte
        pepper.
    test_unsafe_key_components_are_rejected: Verify unsafe key components are rejected.
    test_digest_components_must_be_sha256_hex: Verify digest components must be sha256 hex.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import pytest  # noqa: I001

from module_identity.redis_keys import OidcRedisKey
from utils.oidc_util import OidcUtil


_SHA256_HEX_LENGTH = 64


def test_oidc_keys_are_isolated_from_legacy_access_token_namespace() -> None:
    """
    Verify oidc keys are isolated from legacy access token namespace.

    Returns:
        None: 无返回值。
    """
    keys = [
        OidcRedisKey.interaction('interaction-id'),
        OidcRedisKey.authorization_code('code-id'),
        OidcRedisKey.sso_session('session-id'),
        OidcRedisKey.user_sessions(7),
        OidcRedisKey.revoked_jti('token-id'),
    ]

    assert all(key.startswith('oidc:') and not key.startswith('access_token:') for key in keys)


def test_sensitive_identifiers_use_independent_32_byte_pepper() -> None:
    """
    Verify sensitive identifiers use independent 32 byte pepper.

    Returns:
        None: 无返回值。
    """
    pepper = 'independent-pepper-value-' + 'x' * 8
    digest = OidcUtil.hash_sensitive_identifier('user@example.com', pepper)

    assert len(digest) == _SHA256_HEX_LENGTH
    assert digest in OidcRedisKey.login_user_rate_limit(digest)
    assert digest in OidcRedisKey.sso_cookie(digest)

    with pytest.raises(ValueError):
        OidcUtil.hash_sensitive_identifier('user@example.com', 'short')
    with pytest.raises(TypeError):
        OidcUtil.hash_sensitive_identifier('user@example.com', 123)  # type: ignore[arg-type]


@pytest.mark.parametrize('value', ['../escape', 'space value', 'a' * 129])
def test_unsafe_key_components_are_rejected(value: str) -> None:
    """
    Verify unsafe key components are rejected.

    Args:
        value (str): 待处理的值。

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValueError):
        OidcRedisKey.interaction(value)


def test_digest_components_must_be_sha256_hex() -> None:
    """
    Verify digest components must be sha256 hex.

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValueError):
        OidcRedisKey.sso_cookie('not-a-digest')
    with pytest.raises(TypeError):
        OidcRedisKey.sso_cookie(123)  # type: ignore[arg-type]
