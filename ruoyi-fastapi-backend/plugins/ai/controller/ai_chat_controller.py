"""
插件模块：ai chat controller。

公开接口（按定义顺序）:
    send_chat_message: 发送对话消息。
    get_user_chat_config: 获取用户对话配置。
    save_user_chat_config: 保存用户对话配置。
    get_chat_session_list: 获取会话列表。
    delete_chat_session: 删除会话。
    get_chat_session_detail: 获取会话消息详情。
    cancel_chat_run: 取消对话。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Annotated  # noqa: I001

from fastapi import Body, Path, Request, Response
from fastapi.responses import StreamingResponse
from sqlalchemy import ColumnElement
from sqlalchemy.ext.asyncio import AsyncSession

from common.annotation.cache_annotation import ApiCache, ApiCacheEvict
from common.annotation.log_annotation import Log
from common.annotation.rate_limit_annotation import ApiRateLimit, ApiRateLimitPreset
from common.aspect.data_scope import DataScopeDependency
from common.aspect.db_session import DBSessionDependency
from common.aspect.interface_auth import UserInterfaceAuthDependency
from common.aspect.pre_auth import CurrentUserDependency, PreAuthDependency
from common.constant import ApiGroup, ApiNamespace
from common.enums import BusinessType
from common.router import APIRouterPro
from common.vo import DataResponseModel, ResponseBaseModel
from module_admin.entity.vo.user_vo import CurrentUserModel
from plugins.ai.entity.do.ai_model_do import AiModels
from plugins.ai.entity.vo.ai_chat_vo import (
    AiChatConfigModel,
    AiChatRequestModel,
    AiChatSessionBaseModel,
    AiChatSessionModel,
)
from plugins.ai.service.ai_chat_service import AiChatService
from plugins.ai.service.ai_model_service import AiModelService
from utils.log_util import logger
from utils.response_util import ResponseUtil


ai_chat_controller = APIRouterPro(
    prefix='/ai/chat',
    order_num=19,
    tags=['AI管理-AI对话'],
    dependencies=[PreAuthDependency(), UserInterfaceAuthDependency('ai:chat:list')],
)


@ai_chat_controller.post(
    '/send',
    summary='发送对话消息',
    description='流式返回对话结果',
    response_class=StreamingResponse,
    responses={
        200: {
            'description': '流式返回对话结果',
            'content': {
                'text/event-stream': {},
            },
        }
    },
)
@ApiRateLimit(namespace=ApiNamespace.AI_CHAT_SEND, preset=ApiRateLimitPreset.USER_INTERACTIVE_HIGH_FREQ)
async def send_chat_message(
    request: Request,
    chat_req: AiChatRequestModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
    data_scope_sql: Annotated[ColumnElement, DataScopeDependency(AiModels)],
) -> StreamingResponse:
    """
    发送对话消息。

    Args:
        request (Request): 当前 HTTP 请求。
        chat_req (AiChatRequestModel): Chat req 参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。
        data_scope_sql (Annotated[ColumnElement, DataScopeDependency(AiModels)]): 当前用户可访问数据的 SQL 条件。

    Returns:
        StreamingResponse: HTTP 响应。
    """
    user_id = current_user.user.user_id if current_user and current_user.user else 1
    if not current_user.user.admin:
        await AiModelService.check_ai_model_data_scope_services(query_db, chat_req.model_id, data_scope_sql)
    chat_stream = AiChatService.chat_services(query_db, chat_req, user_id)
    logger.info(f'用户{user_id}发送对话消息成功')

    return StreamingResponse(content=chat_stream, media_type='text/event-stream')


@ai_chat_controller.get(
    '/config',
    summary='获取用户对话配置',
    description='获取当前用户的AI对话配置',
    response_model=DataResponseModel[AiChatConfigModel],
)
@ApiCache(namespace=ApiNamespace.AI_CHAT_CONFIG)
async def get_user_chat_config(
    request: Request,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    获取用户对话配置。

    Args:
        request (Request): 当前 HTTP 请求。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    user_id = current_user.user.user_id
    ai_chat_config_detail_result = await AiChatService.ai_chat_config_detail_services(query_db, user_id)
    logger.info(f'获取user_id为{user_id}的对话配置成功')

    return ResponseUtil.success(data=ai_chat_config_detail_result)


@ai_chat_controller.put(
    '/config',
    summary='保存用户对话配置',
    description='保存当前用户的AI对话配置',
    response_model=DataResponseModel[AiChatConfigModel],
)
@ApiCacheEvict(namespaces=ApiGroup.AI_CHAT_CONFIG_MUTATION)
@Log(title='AI对话配置管理', business_type=BusinessType.INSERT)
async def save_user_chat_config(
    request: Request,
    ai_chat_config: AiChatConfigModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    保存用户对话配置。

    Args:
        request (Request): 当前 HTTP 请求。
        ai_chat_config (AiChatConfigModel): Ai chat config 参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    user_id = current_user.user.user_id if current_user and current_user.user else 1
    save_ai_chat_config_result = await AiChatService.save_ai_chat_config_services(query_db, user_id, ai_chat_config)
    logger.info(save_ai_chat_config_result.message)

    return ResponseUtil.success(msg=save_ai_chat_config_result.message)


@ai_chat_controller.get(
    '/session/list',
    summary='获取会话列表',
    description='获取用户的会话列表',
    response_model=DataResponseModel[list[AiChatSessionBaseModel]],
)
async def get_chat_session_list(
    request: Request,
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    获取会话列表。

    Args:
        request (Request): 当前 HTTP 请求。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    result = await AiChatService.get_chat_session_list_services(current_user.user.user_id)
    logger.info('获取成功')

    return ResponseUtil.success(data=result)


@ai_chat_controller.delete(
    '/session/{session_id}',
    summary='删除会话',
    description='删除指定会话',
    response_model=ResponseBaseModel,
)
@Log(title='AI对话会话管理', business_type=BusinessType.DELETE)
async def delete_chat_session(
    request: Request,
    session_id: Annotated[str, Path(description='会话ID')],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    删除会话。

    Args:
        request (Request): 当前 HTTP 请求。
        session_id (Annotated[str, Path(description='会话ID')]): session 标识。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    delete_chat_session_result = await AiChatService.delete_chat_session_services(
        session_id,
        current_user.user.user_id,
    )
    logger.info(delete_chat_session_result.message)

    return ResponseUtil.success(msg=delete_chat_session_result.message)


@ai_chat_controller.get(
    '/session/{session_id}',
    summary='获取会话消息详情',
    description='获取指定会话的消息详情',
    response_model=DataResponseModel[AiChatSessionModel],
)
async def get_chat_session_detail(
    request: Request,
    session_id: Annotated[str, Path(description='会话ID')],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    获取会话消息详情。

    Args:
        request (Request): 当前 HTTP 请求。
        session_id (Annotated[str, Path(description='会话ID')]): session 标识。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    chat_session_detail_result = await AiChatService.get_chat_session_detail_services(
        session_id,
        current_user.user.user_id,
    )
    logger.info(f'获取session_id为{session_id}的信息成功')

    return ResponseUtil.success(data=chat_session_detail_result)


@ai_chat_controller.post(
    '/cancel',
    summary='取消对话',
    description='取消正在进行的对话',
    response_model=ResponseBaseModel,
)
@ApiRateLimit(namespace=ApiNamespace.AI_CHAT_CANCEL, preset=ApiRateLimitPreset.USER_INTERACTIVE_HIGH_FREQ)
async def cancel_chat_run(
    request: Request,
    run_id: Annotated[str, Body(embed=True, description='运行ID', alias='runId')],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    取消对话。

    Args:
        request (Request): 当前 HTTP 请求。
        run_id (Annotated[str, Body(embed=True, description='运行ID', alias='runId')]): run 标识。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    cancel_result = await AiChatService.cancel_run_services(run_id, current_user.user.user_id)
    logger.info(cancel_result.message)

    return ResponseUtil.success(msg=cancel_result.message)
