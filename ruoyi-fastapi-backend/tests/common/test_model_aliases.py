import pytest
from fastapi import FastAPI, status
from fastapi.testclient import TestClient

from module_admin.controller.user_controller import user_controller
from module_admin.entity.vo.user_vo import UpdateUserProfileModel
from module_identity.controller.oidc_key_controller import oidc_key_controller


@pytest.mark.parametrize('field', ['nick_name', 'nickName'])
def test_profile_accepts_both_input_names_and_returns_camel_case(field: str) -> None:
    """资料请求接受两种字段名，响应和接口文档统一使用驼峰别名。"""
    app = FastAPI()

    @app.post('/profile', summary='更新资料', description='校验并返回提交的用户资料。')
    async def profile(body: UpdateUserProfileModel) -> UpdateUserProfileModel:
        return body

    profile_model = UpdateUserProfileModel(nick_name='小王')
    with TestClient(app) as client:
        response = client.post('/profile', json={field: '小王'})
    assert response.status_code == status.HTTP_200_OK
    assert response.json() == profile_model.model_dump(by_alias=True)
    assert response.json()['nickName'] == '小王'
    schema = app.openapi()['components']['schemas']['UpdateUserProfileModel']
    assert 'nickName' in schema['properties']
    assert 'nick_name' not in schema['properties']


def test_frontend_response_schemas_include_payload_and_time() -> None:
    """管理端生成客户端时应得到真实的列表、语言版本及 RFC 3339 时刻类型。"""
    app = FastAPI()
    app.include_router(user_controller)
    app.include_router(oidc_key_controller)
    document = app.openapi()
    schemas = document['components']['schemas']
    paths = document['paths']
    key_list = paths['/system/oauth/key/list']['get']
    key_ref = key_list['responses']['200']['content']['application/json']['schema']['$ref']
    key_schema = schemas[key_ref.rsplit('/', 1)[1]]
    assert {'rows', 'total', 'ready', 'enabled', 'readinessReason', 'readinessCheckedAt'} <= set(key_schema['required'])
    assert {'pageNum', 'pageSize', 'hasNext'}.isdisjoint(key_schema['properties'])
    assert key_schema['properties']['readinessCheckedAt']['format'] == 'date-time'
    assert key_schema['properties']['time']['format'] == 'date-time'
    locale_route = paths['/system/user/profile/locale']['put']
    locale_ref = locale_route['responses']['200']['content']['application/json']['schema']['$ref']
    preference_ref = schemas[locale_ref.rsplit('/', 1)[1]]['properties']['data']['$ref']
    preference_schema = schemas[preference_ref.rsplit('/', 1)[1]]
    assert set(preference_schema['required']) == {'locale', 'revision'}
    assert preference_schema['properties']['revision']['type'] == 'string'
