"""
自动化测试：oidc messages。

公开接口（按定义顺序）:
    test_protocol_exception_has_chinese_diagnostics_and_compatible_wire_description: Verify protocol exception has
        chinese diagnostics and compatible wire description.
    test_code_only_exception_keeps_optional_protocol_description_absent: Verify code only exception keeps optional
        protocol description absent.
    test_chinese_interaction_message_keeps_redirect_protocol_ascii_and_state_unchanged: Verify chinese interaction
        message keeps redirect protocol ascii and state unchanged.
    test_unknown_diagnostic_is_not_exposed_as_protocol_description: Verify unknown diagnostic is not exposed as protocol
        description.
    test_revocation_exception_localizes_diagnostics_without_changing_protocol_fields: Verify revocation exception
        localizes diagnostics without changing protocol fields.
    test_backchannel_exception_keeps_audit_code_independent_from_chinese_diagnostics: Verify backchannel exception keeps
        audit code independent from chinese diagnostics.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from urllib.parse import parse_qs, urlsplit

import pytest
from fastapi import FastAPI, status
from fastapi.testclient import TestClient

from exceptions.exception import OAuthProtocolException, OidcInteractionException
from exceptions.handle import handle_exception
from module_identity.security.backchannel_transport import PermanentBackchannelError
from module_identity.service.token_protocol_service import RevocationError


@pytest.mark.parametrize(
    ('error', 'description', 'message'),
    [
        ('invalid_client', 'Client authentication failed', '客户端认证失败'),
        ('invalid_scope', 'Requested scope is not authorized', '请求的权限范围尚未获准'),
        ('server_error', 'Token endpoint is unavailable', '令牌服务暂不可用'),
    ],
)
def test_protocol_exception_has_chinese_diagnostics_and_compatible_wire_description(
    error: str,
    description: str,
    message: str,
) -> None:
    """
    Verify protocol exception has chinese diagnostics and compatible wire description.

    Args:
        error (str): Error 参数。
        description (str): Description 参数。
        message (str): Message 参数。

    Returns:
        None: 无返回值。
    """
    exception = OAuthProtocolException(error, description)

    assert str(exception) == exception.message == message
    assert exception.as_dict() == {'error': error, 'error_description': description}


def test_code_only_exception_keeps_optional_protocol_description_absent() -> None:
    """
    Verify code only exception keeps optional protocol description absent.

    Returns:
        None: 无返回值。
    """
    exception = OAuthProtocolException('invalid_scope')

    assert str(exception) == '请求的权限范围无效'
    assert exception.as_dict() == {'error': 'invalid_scope'}


def test_chinese_interaction_message_keeps_redirect_protocol_ascii_and_state_unchanged() -> None:
    """
    Verify chinese interaction message keeps redirect protocol ascii and state unchanged.

    Returns:
        None: 无返回值。
    """
    app = FastAPI()
    handle_exception(app)
    interaction = OidcInteractionException(
        'interaction-id',
        '权限范围策略已变更，请重新授权',
        error='invalid_scope',
        redirect_uri='https://client.example/callback?tenant=one',
        state='opaque-state',
        redirect_uri_verified=True,
    )

    @app.get('/authorize')
    async def authorize() -> None:
        """
        Authorize.

        Returns:
            None: 无返回值。

        Raises:
            interaction.as_protocol_exception: 未满足当前函数显式校验的约束时抛出。
        """
        raise interaction.as_protocol_exception()

    with TestClient(app) as client:
        response = client.get('/authorize', follow_redirects=False)

    assert response.status_code == status.HTTP_303_SEE_OTHER
    assert str(interaction) == '权限范围策略已变更，请重新授权'
    location = response.headers['location']
    assert location.isascii()
    assert parse_qs(urlsplit(location).query) == {
        'tenant': ['one'],
        'error': ['invalid_scope'],
        'error_description': ['Scope policy has changed'],
        'state': ['opaque-state'],
    }
    assert response.headers['cache-control'] == 'no-store'


@pytest.mark.parametrize('description', ['内部诊断：private-marker', 'dependency\nprivate-marker'])
def test_unknown_diagnostic_is_not_exposed_as_protocol_description(description: str) -> None:
    """
    Verify unknown diagnostic is not exposed as protocol description.

    Args:
        description (str): Description 参数。

    Returns:
        None: 无返回值。
    """
    app = FastAPI()
    handle_exception(app)

    @app.get('/token')
    async def token() -> None:
        """
        Token.

        Returns:
            None: 无返回值。

        Raises:
            OAuthProtocolException: server_error
        """
        raise OAuthProtocolException('server_error', description, status_code=503)

    with TestClient(app) as client:
        response = client.get('/token')

    assert response.status_code == status.HTTP_503_SERVICE_UNAVAILABLE
    assert response.json() == {'error': 'server_error', 'error_description': 'Authorization service is unavailable'}
    assert 'private-marker' not in response.text
    assert response.headers['cache-control'] == 'no-store'


def test_revocation_exception_localizes_diagnostics_without_changing_protocol_fields() -> None:
    """
    Verify revocation exception localizes diagnostics without changing protocol fields.

    Returns:
        None: 无返回值。
    """
    exception = RevocationError('invalid_client', 'Client authentication failed')

    assert str(exception) == exception.message == '客户端认证失败'
    assert exception.error == 'invalid_client'
    assert exception.description == 'Client authentication failed'


def test_backchannel_exception_keeps_audit_code_independent_from_chinese_diagnostics() -> None:
    """
    Verify backchannel exception keeps audit code independent from chinese diagnostics.

    Returns:
        None: 无返回值。
    """
    exception = PermanentBackchannelError('invalid retry payload', '后端退出通知重试载荷无效')

    assert str(exception) == exception.message == '后端退出通知重试载荷无效'
    assert exception.failure_code == 'invalid retry payload'
