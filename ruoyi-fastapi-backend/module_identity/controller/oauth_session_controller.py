"""
身份认证与授权模块：oauth session controller。

公开接口（按定义顺序）:
    list_oauth_sessions: 获取 OAuth 会话分页列表接口。
    revoke_user_oauth_sessions: 撤销用户 OAuth 会话接口。
    get_oauth_session: 查询 OAuth 会话详情接口。
    revoke_oauth_sessions: 批量撤销 OAuth 会话接口。
    list_oauth_grants: 获取 OAuth 授权分页列表接口。
    list_oauth_access_policies: 获取用户应用访问策略分页列表接口。
    get_oauth_grant: 查询 OAuth 授权详情接口。
    revoke_oauth_grants: 批量撤销 OAuth 授权接口。
    set_oauth_client_access: 更新用户应用访问策略接口。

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
from module_identity.entity.vo.oauth_session_vo import (
    AccessPolicyModel,
    AccessPolicyPageQueryModel,
    GrantAccessModel,
    GrantModel,
    GrantPageQueryModel,
    SessionPageQueryModel,
    SessionRevokeModel,
    SsoSessionModel,
)
from module_identity.service.oauth_session_management_service import OAuthSessionManagementService
from utils.oidc_util import OidcUtil
from utils.response_util import ResponseUtil


oauth_session_controller = APIRouterPro(
    prefix='/system/oauth/session', order_num=22, tags=['系统管理-OAuth Session'], dependencies=[PreAuthDependency()]
)
oauth_grant_controller = APIRouterPro(
    prefix='/system/oauth/grant', order_num=23, tags=['系统管理-OAuth Grant'], dependencies=[PreAuthDependency()]
)
_MAX_BATCH_SIZE = 100


def _actor(user: CurrentUserModel) -> str:
    """
    提取管理操作者标识

    Args:
        user (CurrentUserModel): 当前登录用户

    Returns:
        str: 安全截断后的用户名

    Raises:
        ServiceException: 当前用户不可用
    """

    try:
        return OidcUtil.actor_name(
            getattr(getattr(user, 'user', None), 'user_name', None), error_message='当前操作者不可用'
        )
    except ValueError as exc:
        raise ServiceException(message=str(exc)) from exc


@oauth_session_controller.get(
    '/list',
    summary='获取 OAuth 会话分页列表接口',
    description='用于获取 OAuth 会话分页列表',
    response_model=PageResponseModel[SsoSessionModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthSession:list')],
)
async def list_oauth_sessions(
    query: Annotated[SessionPageQueryModel, Query()], query_db: Annotated[AsyncSession, DBSessionDependency()]
) -> Response:
    """
    获取 OAuth 会话分页列表接口。

    Args:
        query (Annotated[SessionPageQueryModel, Query()]): 查询参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    rows, total = await OAuthSessionManagementService.list_sessions(query_db, query)

    return ResponseUtil.success(rows=rows, dict_content={'total': total})


@oauth_session_controller.delete(
    '/user/{user_id}',
    summary='撤销用户 OAuth 会话接口',
    description='用于撤销指定用户的 OAuth 会话',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthSession:revoke')],
)
@ApiRateLimit(
    namespace=ApiNamespace.SYSTEM_OAUTH_SESSION_USER_REVOKE, preset=ApiRateLimitPreset.USER_DESTRUCTIVE_MUTATION
)
@Log(title='OAuth 会话管理', business_type=BusinessType.DELETE)
async def revoke_user_oauth_sessions(
    request: Request,
    user_id: Annotated[int, Path(gt=0)],
    payload: SessionRevokeModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    撤销用户 OAuth 会话接口。

    Args:
        request (Request): 当前 HTTP 请求。
        user_id (Annotated[int, Path(gt=0)]): 用户唯一标识。
        payload (SessionRevokeModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    count = await OAuthSessionManagementService.revoke_user(
        query_db, request.app.state.redis, user_id, _actor(current_user), payload.reason
    )

    return ResponseUtil.success(msg='单点登录会话已撤销', data={'count': count})


@oauth_session_controller.get(
    '/{sid}',
    summary='查询 OAuth 会话详情接口',
    description='用于查询 OAuth 会话详情',
    response_model=DataResponseModel[SsoSessionModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthSession:list')],
)
async def get_oauth_session(
    sid: Annotated[str, Path(min_length=1, max_length=64)], query_db: Annotated[AsyncSession, DBSessionDependency()]
) -> Response:
    """
    查询 OAuth 会话详情接口。

    Args:
        sid (Annotated[str, Path(min_length=1, max_length=64)]): 会话标识。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。

    Raises:
        ServiceException: 未满足当前函数显式校验的约束时抛出。
    """
    data = await OAuthSessionManagementService.get_session(query_db, sid)
    if data is None:
        raise ServiceException(message='会话不存在')
    return ResponseUtil.success(data=data)


@oauth_session_controller.delete(
    '/{sids}',
    summary='批量撤销 OAuth 会话接口',
    description='用于批量撤销 OAuth 会话',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthSession:revoke')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_SESSION_REVOKE, preset=ApiRateLimitPreset.USER_DESTRUCTIVE_MUTATION)
@Log(title='OAuth 会话管理', business_type=BusinessType.DELETE)
async def revoke_oauth_sessions(
    request: Request,
    sids: Annotated[str, Path(min_length=1, max_length=6500)],
    payload: SessionRevokeModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    批量撤销 OAuth 会话接口。

    Args:
        request (Request): 当前 HTTP 请求。
        sids (Annotated[str, Path(min_length=1, max_length=6500)]): Sids 参数。
        payload (SessionRevokeModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。

    Raises:
        ServiceException: 未满足当前函数显式校验的约束时抛出。
    """
    try:
        batch_ids = OidcUtil.split_batch(sids, 'sids', max_size=_MAX_BATCH_SIZE, validate_all_first=True)
    except ValueError as exc:
        raise ServiceException(message=str(exc)) from exc
    count = await OAuthSessionManagementService.revoke_sessions(
        query_db, request.app.state.redis, batch_ids, _actor(current_user), payload.reason
    )

    return ResponseUtil.success(msg='单点登录会话已撤销', data={'count': count})


@oauth_grant_controller.get(
    '/list',
    summary='获取 OAuth 授权分页列表接口',
    description='用于获取 OAuth 授权分页列表',
    response_model=PageResponseModel[GrantModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthGrant:list')],
)
async def list_oauth_grants(
    query: Annotated[GrantPageQueryModel, Query()], query_db: Annotated[AsyncSession, DBSessionDependency()]
) -> Response:
    """
    获取 OAuth 授权分页列表接口。

    Args:
        query (Annotated[GrantPageQueryModel, Query()]): 查询参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    rows, total = await OAuthSessionManagementService.list_grants(query_db, query)

    return ResponseUtil.success(rows=rows, dict_content={'total': total})


@oauth_grant_controller.get(
    '/access/list',
    summary='获取用户应用访问策略分页列表接口',
    description='用于查询独立访问策略，包含尚未授权过的用户与应用',
    response_model=PageResponseModel[AccessPolicyModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthGrant:list')],
)
async def list_oauth_access_policies(
    query: Annotated[AccessPolicyPageQueryModel, Query()], query_db: Annotated[AsyncSession, DBSessionDependency()]
) -> Response:
    """
    获取用户应用访问策略分页列表接口。

    Args:
        query (Annotated[AccessPolicyPageQueryModel, Query()]): 查询参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    rows, total = await OAuthSessionManagementService.list_access_policies(query_db, query)

    return ResponseUtil.success(rows=rows, dict_content={'total': total})


@oauth_grant_controller.get(
    '/{grant_id}',
    summary='查询 OAuth 授权详情接口',
    description='用于查询 OAuth 授权详情',
    response_model=DataResponseModel[GrantModel],
    dependencies=[UserInterfaceAuthDependency('system:oauthGrant:list')],
)
async def get_oauth_grant(
    grant_id: Annotated[str, Path(min_length=1, max_length=64)],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    查询 OAuth 授权详情接口。

    Args:
        grant_id (Annotated[str, Path(min_length=1, max_length=64)]): grant 标识。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。

    Raises:
        ServiceException: 未满足当前函数显式校验的约束时抛出。
    """
    data = await OAuthSessionManagementService.get_grant(query_db, grant_id)
    if data is None:
        raise ServiceException(message='授权记录不存在')
    return ResponseUtil.success(data=data)


@oauth_grant_controller.delete(
    '/{grant_ids}',
    summary='批量撤销 OAuth 授权接口',
    description='撤销选中记录所属用户对应用的全部现有授权，重新同意后可再次访问',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthGrant:revoke')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_GRANT_REVOKE, preset=ApiRateLimitPreset.USER_DESTRUCTIVE_MUTATION)
@Log(title='OAuth 授权管理', business_type=BusinessType.DELETE)
async def revoke_oauth_grants(
    request: Request,
    grant_ids: Annotated[str, Path(min_length=1, max_length=6500)],
    payload: SessionRevokeModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    批量撤销 OAuth 授权接口。

    Args:
        request (Request): 当前 HTTP 请求。
        grant_ids (Annotated[str, Path(min_length=1, max_length=6500)]): grant 标识集合。
        payload (SessionRevokeModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。

    Raises:
        ServiceException: 未满足当前函数显式校验的约束时抛出。
    """
    try:
        batch_ids = OidcUtil.split_batch(grant_ids, 'grant_ids', max_size=_MAX_BATCH_SIZE, validate_all_first=True)
    except ValueError as exc:
        raise ServiceException(message=str(exc)) from exc
    count = await OAuthSessionManagementService.revoke_grants(query_db, batch_ids, _actor(current_user), payload.reason)

    return ResponseUtil.success(msg='OAuth 授权已撤销', data={'count': count})


@oauth_grant_controller.put(
    '/user/{user_id}/client/{client_id}/access',
    summary='更新用户应用访问策略接口',
    description='用于禁止用户访问应用或解除禁止，解除后仍需重新授权',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:oauthGrant:revoke')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_OAUTH_GRANT_ACCESS, preset=ApiRateLimitPreset.USER_DESTRUCTIVE_MUTATION)
@Log(title='OAuth 授权管理', business_type=BusinessType.UPDATE)
async def set_oauth_client_access(
    request: Request,
    user_id: Annotated[int, Path(gt=0)],
    client_id: Annotated[str, Path(min_length=1, max_length=128)],
    payload: GrantAccessModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    更新用户应用访问策略接口。

    Args:
        request (Request): 当前 HTTP 请求。
        user_id (Annotated[int, Path(gt=0)]): 用户唯一标识。
        client_id (Annotated[str, Path(min_length=1, max_length=128)]): 客户端唯一标识。
        payload (GrantAccessModel): 输入数据。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    count = await OAuthSessionManagementService.set_access(
        query_db, user_id, client_id, payload.blocked, _actor(current_user), payload.reason
    )
    return ResponseUtil.success(
        msg='已禁止用户访问该应用' if payload.blocked else '已解除禁止，请重新授权',
        data={'count': count, 'accessStatus': 'blocked' if payload.blocked else 'allowed'},
    )
