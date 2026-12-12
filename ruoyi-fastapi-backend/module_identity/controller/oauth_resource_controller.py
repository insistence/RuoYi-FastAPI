"""
身份认证与授权模块：oauth resource controller。

公开接口（按定义顺序）:
    get_system_oauth_resource_list: 获取 OAuth 资源分页列表接口。
    query_system_oauth_resource: 查询 OAuth 资源详情接口。
    add_system_oauth_resource: 新增 OAuth 资源接口。
    edit_system_oauth_resource: 编辑 OAuth 资源接口。
    delete_system_oauth_resources: 批量停用 OAuth 资源接口。
    change_system_oauth_resource_status: 启停 OAuth 资源接口。
    get_system_oauth_scope_list: 获取 OAuth 作用域分页列表接口。
    query_system_oauth_scope: 查询 OAuth 作用域详情接口。
    add_system_oauth_scope: 新增 OAuth 作用域接口。
    edit_system_oauth_scope: 编辑 OAuth 作用域接口。
    delete_system_oauth_scopes: 批量停用 OAuth 作用域接口。
    change_system_oauth_scope_status: 启停 OAuth 作用域接口。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Annotated  # noqa: I001

from fastapi import Path, Query, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from common.annotation.log_annotation import Log
from common.annotation.rate_limit_annotation import ApiRateLimit, ApiRateLimitPreset
from common.aspect.db_session import DBSessionDependency
from common.aspect.interface_auth import UserInterfaceAuthDependency
from common.aspect.pre_auth import CurrentUserDependency, PreAuthDependency
from common.constant import ApiNamespace
from common.enums import BusinessType
from common.router import APIRouterPro
from common.vo import DataResponseModel, PageResponseModel, ResponseBaseModel
from exceptions.exception import ServiceException
from module_admin.entity.vo.user_vo import CurrentUserModel
from module_identity.entity.vo.oauth_resource_vo import (
    ResourceCreateModel,
    ResourcePageQueryModel,
    ResourceStatusModel,
    ResourceUpdateModel,
    ResourceViewModel,
    ScopeModel,
    ScopePageQueryModel,
    ScopeStatusModel,
)
from module_identity.service.oauth_management_service import OAuthResourceManagementService
from module_identity.service.runtime_service import OidcRuntimeService
from utils.log_util import logger
from utils.oidc_util import OidcUtil
from utils.response_util import ResponseUtil


oauth_resource_controller = APIRouterPro(
    prefix='/system/oauth/resource', order_num=22, tags=['系统管理-OAuth Resource'], dependencies=[PreAuthDependency()]
)
oauth_scope_controller = APIRouterPro(
    prefix='/system/oauth/scope', order_num=23, tags=['系统管理-OAuth Scope'], dependencies=[PreAuthDependency()]
)
_MAX_BATCH_SIZE = 100


def _actor(current_user: CurrentUserModel) -> str:
    """
    提取管理操作者标识

    Args:
        current_user (CurrentUserModel): 当前登录用户

    Returns:
        str: 安全截断后的用户名

    Raises:
        ServiceException: 当前用户不可用
    """

    try:
        return OidcUtil.actor_name(
            getattr(getattr(current_user, 'user', None), 'user_name', None), error_message='当前操作者不可用'
        )
    except ValueError as exc:
        raise ServiceException(message=str(exc)) from exc


@oauth_resource_controller.get(
    '/list',
    summary='获取 OAuth 资源分页列表接口',
    description='用于获取 OAuth 资源分页列表',
    response_model=PageResponseModel[ResourceViewModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthResource:list')],
)
async def get_system_oauth_resource_list(
    resource_query: Annotated[ResourcePageQueryModel, Query()], query_db: Annotated[AsyncSession, DBSessionDependency()]
) -> Response:
    """
    获取 OAuth 资源分页列表接口。

    Args:
        resource_query (Annotated[ResourcePageQueryModel, Query()]): 对应业务的查询条件。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    rows = await OAuthResourceManagementService.list_resources(query_db, resource_query)
    total = await OAuthResourceManagementService.count_resources(query_db, resource_query)
    logger.info('OAuth 资源列表查询成功')

    return ResponseUtil.success(rows=rows, dict_content={'total': total})


@oauth_resource_controller.get(
    '/{resource_id}',
    summary='查询 OAuth 资源详情接口',
    description='用于查询 OAuth 资源详情',
    response_model=DataResponseModel[ResourceViewModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthResource:list')],
)
async def query_system_oauth_resource(
    resource_id: Annotated[str, Path(min_length=1, max_length=64)],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    查询 OAuth 资源详情接口。

    Args:
        resource_id (Annotated[str, Path(min_length=1, max_length=64)]): resource 标识。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    return ResponseUtil.success(data=await OAuthResourceManagementService.detail_resource(query_db, resource_id))


@oauth_resource_controller.post(
    '',
    summary='新增 OAuth 资源接口',
    description='用于新增 OAuth 资源',
    response_model=DataResponseModel[ResourceViewModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthResource:add')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_RESOURCE_CREATE, preset=ApiRateLimitPreset.USER_COMMON_MUTATION)
@Log(title='OAuth 资源管理', business_type=BusinessType.INSERT)
async def add_system_oauth_resource(
    request: Request,
    payload: ResourceCreateModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    新增 OAuth 资源接口。

    Args:
        request (Request): 当前 HTTP 请求。
        payload (ResourceCreateModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    return ResponseUtil.success(
        data=await OAuthResourceManagementService.create_resource(
            query_db, payload, _actor(current_user), after_commit=OidcRuntimeService.cors_snapshot_callback(request.app)
        )
    )


@oauth_resource_controller.put(
    '',
    summary='编辑 OAuth 资源接口',
    description='用于编辑 OAuth 资源',
    response_model=DataResponseModel[ResourceViewModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthResource:edit')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_RESOURCE_UPDATE, preset=ApiRateLimitPreset.USER_SECURITY_MUTATION)
@Log(title='OAuth 资源管理', business_type=BusinessType.UPDATE)
async def edit_system_oauth_resource(
    request: Request,
    payload: ResourceUpdateModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    编辑 OAuth 资源接口。

    Args:
        request (Request): 当前 HTTP 请求。
        payload (ResourceUpdateModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    return ResponseUtil.success(
        data=await OAuthResourceManagementService.update_resource(
            query_db, payload, _actor(current_user), after_commit=OidcRuntimeService.cors_snapshot_callback(request.app)
        )
    )


@oauth_resource_controller.delete(
    '/{resource_ids}',
    summary='批量停用 OAuth 资源接口',
    description='用于批量停用 OAuth 资源',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthResource:remove')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_RESOURCE_DISABLE, preset=ApiRateLimitPreset.USER_DESTRUCTIVE_MUTATION)
@Log(title='OAuth 资源管理', business_type=BusinessType.DELETE)
async def delete_system_oauth_resources(
    request: Request,
    resource_ids: Annotated[str, Path(min_length=1, max_length=6500)],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    批量停用 OAuth 资源接口。

    Args:
        request (Request): 当前 HTTP 请求。
        resource_ids (Annotated[str, Path(min_length=1, max_length=6500)]): resource 标识集合。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。

    Raises:
        ServiceException: 未满足当前函数显式校验的约束时抛出。
    """
    actor = _actor(current_user)
    try:
        batch_ids = OidcUtil.split_batch(resource_ids, 'resource_ids', max_size=_MAX_BATCH_SIZE)
    except ValueError as exc:
        raise ServiceException(message=str(exc)) from exc
    await OAuthResourceManagementService.disable_resources(
        query_db,
        batch_ids,
        actor,
        after_commit=OidcRuntimeService.cors_snapshot_callback(request.app),
    )

    return ResponseUtil.success(msg='OAuth 资源已停用')


@oauth_resource_controller.put(
    '/changeStatus',
    summary='启停 OAuth 资源接口',
    description='用于启用或停用 OAuth 资源',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthResource:edit')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_RESOURCE_STATUS, preset=ApiRateLimitPreset.USER_SECURITY_MUTATION)
@Log(title='OAuth 资源管理', business_type=BusinessType.UPDATE)
async def change_system_oauth_resource_status(
    request: Request,
    payload: ResourceStatusModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    启停 OAuth 资源接口。

    Args:
        request (Request): 当前 HTTP 请求。
        payload (ResourceStatusModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    result = await OAuthResourceManagementService.change_resource_status(
        query_db, payload, _actor(current_user), after_commit=OidcRuntimeService.cors_snapshot_callback(request.app)
    )

    return ResponseUtil.success(data=result)


@oauth_scope_controller.get(
    '/list',
    summary='获取 OAuth 作用域分页列表接口',
    description='用于获取 OAuth 作用域分页列表',
    response_model=PageResponseModel[ScopeModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthScope:list')],
)
async def get_system_oauth_scope_list(
    scope_query: Annotated[ScopePageQueryModel, Query()], query_db: Annotated[AsyncSession, DBSessionDependency()]
) -> Response:
    """
    获取 OAuth 作用域分页列表接口。

    Args:
        scope_query (Annotated[ScopePageQueryModel, Query()]): 对应业务的查询条件。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    rows = await OAuthResourceManagementService.list_scopes(query_db, scope_query)
    total = await OAuthResourceManagementService.count_scopes(query_db, scope_query)

    return ResponseUtil.success(rows=rows, dict_content={'total': total})


@oauth_scope_controller.get(
    '/{scope_code}',
    summary='查询 OAuth 作用域详情接口',
    description='用于查询 OAuth 作用域详情',
    response_model=DataResponseModel[ScopeModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthScope:list')],
)
async def query_system_oauth_scope(
    scope_code: Annotated[str, Path(min_length=1, max_length=100)],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    查询 OAuth 作用域详情接口。

    Args:
        scope_code (Annotated[str, Path(min_length=1, max_length=100)]): Scope code 参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    return ResponseUtil.success(data=await OAuthResourceManagementService.detail_scope(query_db, scope_code))


@oauth_scope_controller.post(
    '',
    summary='新增 OAuth 作用域接口',
    description='用于新增 OAuth 作用域',
    response_model=DataResponseModel[ScopeModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthScope:add')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_SCOPE_CREATE, preset=ApiRateLimitPreset.USER_COMMON_MUTATION)
@Log(title='OAuth 权限范围管理', business_type=BusinessType.INSERT)
async def add_system_oauth_scope(
    request: Request,
    payload: ScopeModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    新增 OAuth 作用域接口。

    Args:
        request (Request): 当前 HTTP 请求。
        payload (ScopeModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    return ResponseUtil.success(
        data=await OAuthResourceManagementService.create_scope(
            query_db, payload, _actor(current_user), after_commit=OidcRuntimeService.cors_snapshot_callback(request.app)
        )
    )


@oauth_scope_controller.put(
    '',
    summary='编辑 OAuth 作用域接口',
    description='用于编辑 OAuth 作用域',
    response_model=DataResponseModel[ScopeModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthScope:edit')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_SCOPE_UPDATE, preset=ApiRateLimitPreset.USER_SECURITY_MUTATION)
@Log(title='OAuth 权限范围管理', business_type=BusinessType.UPDATE)
async def edit_system_oauth_scope(
    request: Request,
    payload: ScopeModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    编辑 OAuth 作用域接口。

    Args:
        request (Request): 当前 HTTP 请求。
        payload (ScopeModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    return ResponseUtil.success(
        data=await OAuthResourceManagementService.update_scope(
            query_db, payload, _actor(current_user), after_commit=OidcRuntimeService.cors_snapshot_callback(request.app)
        )
    )


@oauth_scope_controller.delete(
    '/{scope_codes}',
    summary='批量停用 OAuth 作用域接口',
    description='用于批量停用 OAuth 作用域',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthScope:remove')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_SCOPE_DISABLE, preset=ApiRateLimitPreset.USER_DESTRUCTIVE_MUTATION)
@Log(title='OAuth 权限范围管理', business_type=BusinessType.DELETE)
async def delete_system_oauth_scopes(
    request: Request,
    scope_codes: Annotated[str, Path(min_length=1, max_length=10000)],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    批量停用 OAuth 作用域接口。

    Args:
        request (Request): 当前 HTTP 请求。
        scope_codes (Annotated[str, Path(min_length=1, max_length=10000)]): Scope codes 参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。

    Raises:
        ServiceException: 未满足当前函数显式校验的约束时抛出。
    """
    actor = _actor(current_user)
    try:
        batch_ids = OidcUtil.split_batch(scope_codes, 'scope_codes', max_size=_MAX_BATCH_SIZE)
    except ValueError as exc:
        raise ServiceException(message=str(exc)) from exc
    await OAuthResourceManagementService.disable_scopes(
        query_db,
        batch_ids,
        actor,
        after_commit=OidcRuntimeService.cors_snapshot_callback(request.app),
    )

    return ResponseUtil.success(msg='OAuth 权限范围已停用')


@oauth_scope_controller.put(
    '/changeStatus',
    summary='启停 OAuth 作用域接口',
    description='用于启用或停用 OAuth 作用域',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthScope:edit')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_SCOPE_STATUS, preset=ApiRateLimitPreset.USER_SECURITY_MUTATION)
@Log(title='OAuth 权限范围管理', business_type=BusinessType.UPDATE)
async def change_system_oauth_scope_status(
    request: Request,
    payload: ScopeStatusModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    启停 OAuth 作用域接口。

    Args:
        request (Request): 当前 HTTP 请求。
        payload (ScopeStatusModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    result = await OAuthResourceManagementService.change_scope_status(
        query_db, payload, _actor(current_user), after_commit=OidcRuntimeService.cors_snapshot_callback(request.app)
    )

    return ResponseUtil.success(data=result)
