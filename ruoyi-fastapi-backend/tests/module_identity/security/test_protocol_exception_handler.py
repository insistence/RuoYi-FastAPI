"""
自动化测试：protocol exception handler。

公开接口（按定义顺序）:
    test_invalid_client_uses_standard_oauth_json: Verify invalid client uses standard oauth json.
    test_verified_redirect_replaces_protocol_parameters_and_preserves_application_query: Verify verified redirect
        replaces protocol parameters and preserves application query.
    test_invalid_validated_redirect_fails_closed_locally: Verify invalid validated redirect fails closed locally.
    test_interaction_exception_keeps_business_response_boundary: Verify interaction exception keeps business response
        boundary.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI, status
from fastapi.testclient import TestClient

from exceptions.exception import OAuthProtocolException, OidcInteractionException
from exceptions.handle import handle_exception


def _client() -> TestClient:
    app = FastAPI()
    handle_exception(app)

    @app.get('/invalid-client')
    async def invalid_client() -> None:
        """
        Invalid client.

        Returns:
            None: 无返回值。

        Raises:
            OAuthProtocolException: invalid_client
        """
        raise OAuthProtocolException(
            'invalid_client',
            'Client authentication failed',
            status.HTTP_401_UNAUTHORIZED,
            headers={'Cache-Control': 'public, max-age=3600', 'Pragma': 'cache'},
        )

    @app.get('/authorize-error')
    async def authorize_error() -> None:
        """
        Authorize error.

        Returns:
            None: 无返回值。

        Raises:
            OAuthProtocolException: access_denied
        """
        raise OAuthProtocolException(
            'access_denied',
            redirect_uri=(
                'https://client.example/callback?tenant=one&tenant=two&error=old&error_description=old'
                '&error_uri=https%3A%2F%2Fevil.example&code=old&state=old&iss=https%3A%2F%2Fevil.example'
            ),
            state='opaque-state',
            redirect_uri_verified=True,
            issuer='https://auth.example.com',
        )

    @app.get('/invalid-redirect')
    async def invalid_redirect() -> None:
        """
        Invalid redirect.

        Returns:
            None: 无返回值。

        Raises:
            OAuthProtocolException: access_denied
        """
        raise OAuthProtocolException(
            'access_denied',
            redirect_uri='https://client.example/callback#fragment',
            redirect_uri_verified=True,
        )

    @app.get('/interaction')
    async def interaction() -> None:
        """
        Interaction.

        Returns:
            None: 无返回值。

        Raises:
            OidcInteractionException: interaction-1
        """
        raise OidcInteractionException('interaction-1', 'Interaction expired')

    return TestClient(app)


def test_invalid_client_uses_standard_oauth_json() -> None:
    """
    Verify invalid client uses standard oauth json.

    Returns:
        None: 无返回值。
    """
    response = _client().get('/invalid-client')

    assert response.status_code == status.HTTP_401_UNAUTHORIZED
    assert response.json()['error'] == 'invalid_client'
    assert response.headers['cache-control'] == 'no-store'
    assert response.headers['pragma'] == 'no-cache'
    assert response.headers['www-authenticate'] == 'Basic realm="oauth2/token"'
    assert 'success' not in response.json()


def test_verified_redirect_replaces_protocol_parameters_and_preserves_application_query() -> None:
    """
    Verify verified redirect replaces protocol parameters and preserves application query.

    Returns:
        None: 无返回值。
    """
    response = _client().get('/authorize-error', follow_redirects=False)

    assert response.status_code == status.HTTP_303_SEE_OTHER
    assert response.headers['location'] == (
        'https://client.example/callback?tenant=one&tenant=two&error=access_denied&state=opaque-state'
        '&iss=https%3A%2F%2Fauth.example.com'
    )
    assert response.headers['cache-control'] == 'no-store'
    assert response.headers['pragma'] == 'no-cache'


def test_invalid_validated_redirect_fails_closed_locally() -> None:
    """
    Verify invalid validated redirect fails closed locally.

    Returns:
        None: 无返回值。
    """
    response = _client().get('/invalid-redirect', follow_redirects=False)

    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert 'location' not in response.headers
    assert response.json()['error'] == 'server_error'


def test_interaction_exception_keeps_business_response_boundary() -> None:
    """
    Verify interaction exception keeps business response boundary.

    Returns:
        None: 无返回值。
    """
    response = _client().get('/interaction')

    assert response.status_code == status.HTTP_200_OK
    assert response.json()['code'] is not None
    assert response.json()['data'] == 'interaction-1'
    assert 'error' not in response.json()
    assert response.headers['cache-control'] == 'no-store'
    assert response.headers['pragma'] == 'no-cache'
