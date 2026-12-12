"""
自动化测试：oidc key vo。

公开接口（按定义顺序）:
    test_public_jwk_rejects_private_rsa_parameters: Verify public jwk rejects private rsa parameters.
    test_rotation_request_rejects_missing_timezone: Verify rotation request rejects missing timezone.
    test_rotation_request_normalizes_offset_to_utc: Verify rotation request normalizes offset to utc.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from datetime import datetime, timezone

import pytest
from pydantic import ValidationError

from module_identity.entity.vo.oidc_key_vo import OidcKeyRotateModel, OidcKeyViewModel


def test_public_jwk_rejects_private_rsa_parameters() -> None:
    """
    Verify public jwk rejects private rsa parameters.

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValidationError):
        OidcKeyViewModel(
            kid='key-1',
            status='active',
            publishAt='2026-01-01T00:00:00Z',
            publicJwk={
                'kty': 'RSA',
                'use': 'sig',
                'kid': 'key-1',
                'alg': 'RS256',
                'n': 'n',
                'e': 'AQAB',
                'd': 'private',
            },
        )


@pytest.mark.parametrize('value', ['2026-08-28 10:00:00', datetime(2026, 8, 28, 10, 0)])
def test_rotation_request_rejects_missing_timezone(value: object) -> None:
    """
    Verify rotation request rejects missing timezone.

    Args:
        value (object): 待处理的值。

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValidationError):
        OidcKeyRotateModel(kid='key-1', publishAt=value)


def test_rotation_request_normalizes_offset_to_utc() -> None:
    """
    Verify rotation request normalizes offset to utc.

    Returns:
        None: 无返回值。
    """
    model = OidcKeyRotateModel(kid='key-1', publishAt='2026-08-28T10:00:00+08:00')
    assert model.publish_at == datetime(2026, 8, 28, 2, 0, tzinfo=timezone.utc)
    assert model.model_dump(mode='json', by_alias=True)['publishAt'] == '2026-08-28T02:00:00.000Z'
