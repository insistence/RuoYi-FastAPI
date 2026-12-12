"""
自动化测试：client auth。

公开接口（按定义顺序）:
    test_basic_credentials_decode_both_form_sides_and_colon: Verify basic credentials decode both form sides and colon.
    test_basic_requires_strict_standard_base64: Verify basic requires strict standard base64.
    test_basic_rejects_other_schemes_and_missing_space: Verify basic rejects other schemes and missing space.
    test_authentication_preserves_domain_error_for_malformed_basic: 工具解析失败仍由认证入口转换为客户端认证失败。
    test_public_and_confidential_client_policy: Verify public and confidential client policy.
    test_client_pkce_grant_and_uri_policy: Verify client pkce grant and uri policy.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import base64

import pytest

from module_identity.entity.vo.oauth_client_vo import ClientCreateModel, ClientUriModel
from module_identity.security.client_auth import (
    ClientAuthenticationError,
    authenticate_client,
    hash_client_secret,
)
from utils.oidc_util import OidcUtil


@pytest.mark.parametrize('scheme', ['Basic', 'basic', 'BASIC', 'bAsIc'])
def test_basic_credentials_decode_both_form_sides_and_colon(scheme: str) -> None:
    """
    Verify basic credentials decode both form sides and colon.

    Args:
        scheme (str): Scheme 参数。

    Returns:
        None: 无返回值。
    """
    raw = 'client+id:secret%2Bvalue%3A2'
    header = scheme + ' ' + base64.b64encode(raw.encode()).decode()

    assert OidcUtil.parse_basic_credentials(header) == ('client id', 'secret+value:2')


def test_basic_requires_strict_standard_base64() -> None:
    """
    Verify basic requires strict standard base64.

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValueError):
        OidcUtil.parse_basic_credentials('Basic !!!not-base64!!!')


@pytest.mark.parametrize('prefix', ['', 'Bearer ', 'BasicX ', ' Basic ', 'Basic\t'])
def test_basic_rejects_other_schemes_and_missing_space(prefix: str) -> None:
    """
    Verify basic rejects other schemes and missing space.

    Args:
        prefix (str): Prefix 参数。

    Returns:
        None: 无返回值。
    """
    header = prefix + base64.b64encode(b'client:SecretCase').decode()
    with pytest.raises(ValueError):
        OidcUtil.parse_basic_credentials(header)


@pytest.mark.parametrize('authorization', ['Basic !!!!', 'Bearer abc', 'Basic Y2xpZW50'])
def test_authentication_preserves_domain_error_for_malformed_basic(authorization: str) -> None:
    """
    工具解析失败仍由认证入口转换为客户端认证失败。

    Args:
        authorization (str): Authorization 参数。

    Returns:
        None: 无返回值。
    """
    client = {'client_id': 'client', 'client_type': 'confidential', 'status': '0'}
    with pytest.raises(ClientAuthenticationError, match='客户端认证信息无效'):
        authenticate_client(client, authorization)


def test_public_and_confidential_client_policy() -> None:
    """
    Verify public and confidential client policy.

    Returns:
        None: 无返回值。
    """
    public = {
        'client_id': 'public-app',
        'client_type': 'public',
        'token_endpoint_auth_method': 'none',
        'status': '0',
    }
    assert authenticate_client(public, client_id='public-app').auth_method == 'none'
    with pytest.raises(ClientAuthenticationError):
        authenticate_client(public, client_id='public-app', client_secret='unexpected')

    secret = OidcUtil.generate_client_secret()
    confidential = {
        'client_id': 'server-app',
        'client_type': 'confidential',
        'token_endpoint_auth_method': 'client_secret_basic',
        'secret_hash': hash_client_secret(secret),
        'status': '0',
    }
    header = 'Basic ' + base64.b64encode(f'server-app:{secret}'.encode()).decode()
    assert authenticate_client(confidential, header).client_id == 'server-app'
    with pytest.raises(ClientAuthenticationError):
        authenticate_client(confidential, header, client_secret='body-secret')
    with pytest.raises(ClientAuthenticationError):
        authenticate_client(confidential, client_id='server-app', client_secret=secret)
    for status in (None, '1', 'disabled'):
        invalid = {**confidential, 'status': status}
        with pytest.raises(ClientAuthenticationError):
            authenticate_client(invalid, header)


def test_client_pkce_grant_and_uri_policy() -> None:
    """
    Verify client pkce grant and uri policy.

    Returns:
        None: 无返回值。
    """
    with pytest.raises(ValueError):
        ClientCreateModel(
            client_name='public',
            client_type='public',
            token_endpoint_auth_method='none',
            grant_types=['authorization_code'],
            require_pkce=False,
        )
    with pytest.raises(ValueError):
        ClientUriModel(uri_type='redirect', uri='https://client.example/callback#fragment')
    with pytest.raises(ValueError):
        ClientUriModel(uri_type='cors_origin', uri='https://client.example/path')
    with pytest.raises(ValueError):
        ClientCreateModel(
            client_name='missing-callback',
            client_type='confidential',
            token_endpoint_auth_method='client_secret_basic',
        )
    with pytest.raises(ValueError):
        ClientCreateModel(
            client_name='refresh-only',
            client_type='confidential',
            token_endpoint_auth_method='client_secret_basic',
            grant_types=['refresh_token'],
            response_types=[],
        )

    credentials_only = ClientCreateModel(
        client_name='credentials-only',
        client_type='confidential',
        token_endpoint_auth_method='client_secret_basic',
        grant_types=['client_credentials'],
        redirect_uris=[],
    )
    assert credentials_only.grant_types == ['client_credentials']
    assert credentials_only.response_types == []
    with pytest.raises(ValueError):
        ClientCreateModel(
            client_name='public-credentials',
            client_type='public',
            token_endpoint_auth_method='none',
            grant_types=['client_credentials'],
            response_types=[],
        )
    with pytest.raises(ValueError):
        ClientCreateModel(
            client_name='wrong-code-response',
            client_type='confidential',
            token_endpoint_auth_method='client_secret_basic',
            grant_types=['authorization_code'],
            response_types=[],
            redirect_uris=['https://client.example/callback'],
        )

    valid = {
        'client_name': 'server',
        'client_type': 'confidential',
        'token_endpoint_auth_method': 'client_secret_basic',
        'redirect_uris': ['https://client.example/callback'],
        'post_logout_redirect_uris': ['https://client.example/logout'],
        'backchannel_logout_uris': ['https://client.example/backchannel'],
        'cors_origins': ['https://client.example:8443'],
    }
    assert ClientCreateModel(**valid).cors_origins == ['https://client.example:8443']
    for field in ('redirect_uris', 'post_logout_redirect_uris', 'backchannel_logout_uris', 'cors_origins'):
        with pytest.raises(ValueError):
            ClientCreateModel(**{**valid, field: ['https://user:password@client.example/callback']})
