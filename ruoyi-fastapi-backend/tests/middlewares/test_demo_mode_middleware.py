import pytest
from fastapi import FastAPI, Response, status
from fastapi.testclient import TestClient

from middlewares.demo_mode_middleware import add_demo_mode_middleware


@pytest.fixture
def client() -> TestClient:
    """
    创建部署在网关前缀下的测试应用。

    :return: 放行请求时返回 204 的测试客户端
    """
    app = FastAPI()
    add_demo_mode_middleware(app)
    app.mount('/', Response(status_code=status.HTTP_204_NO_CONTENT))
    return TestClient(app, root_path='/gateway')


@pytest.mark.parametrize(
    ('method', 'path'),
    [
        ('POST', '/gateway/system/oauth/client/1/secret'),
        ('POST', '/monitor/oauth/audit/export'),
        ('PUT', '/tool/gen'),
        ('GET', '/tool/gen/synchDb/sys_user?dataSourceName=default'),
        ('GET', '/tool/gen/genCode/sys_user'),
        ('GET', '/monitor/logininfor/unlock/demo'),
        ('GET', '/system/file/download/123/report.pdf'),
        ('POST', '/auth/interaction/abc/change-password'),
        ('PATCH', '/apps/demo/api/items/1'),
        ('GET', '/common/download'),
        ('POST', '/register'),
        ('POST', '/tool/gen/createTable'),
    ],
)
def test_demo_blocks_operation(client: TestClient, method: str, path: str) -> None:
    """受限请求返回演示模式的业务错误。"""
    response = client.request(method, path)

    assert response.status_code == status.HTTP_200_OK
    assert response.json()['msgKey'] == 'common.demoReadOnly'


@pytest.mark.parametrize(
    ('method', 'path'),
    [
        ('GET', '/gateway/system/oauth/client/list'),
        ('GET', '/monitor/oauth/audit/list'),
        ('GET', '/tool/gen/preview/1'),
        ('GET', '/apps/demo/ui/'),
        ('HEAD', '/apps/demo/ui/assets/app.js'),
        ('POST', '/auth/interaction/abc/login?next=/auth/interaction/abc/change-password'),
        ('POST', '/auth/interaction/abc/change-password-preview'),
        ('POST', '/oauth2/token'),
        ('POST', '/system/oauth2'),
        ('GET', '/community'),
    ],
)
def test_demo_allows_request(client: TestClient, method: str, path: str) -> None:
    """查询、认证交互与仅路径相似的请求继续到达下游。"""
    response = client.request(method, path)

    assert response.status_code == status.HTTP_204_NO_CONTENT
