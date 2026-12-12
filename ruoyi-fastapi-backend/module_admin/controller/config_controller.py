"""
系统管理模块：config controller。

公开接口（按定义顺序）:
    get_system_config_list: 获取参数分页列表接口。
    add_system_config: 新增参数接口。
    edit_system_config: 编辑参数接口。
    refresh_system_config: 刷新参数缓存接口。
    delete_system_config: 删除参数接口。
    query_detail_system_config: 获取参数详情接口。
    query_system_config: 根据参数键查询参数值接口。
    export_system_config_list: 导出参数列表接口。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Annotated  # noqa: I001

from fastapi import Form, Path, Query, Request, Response
from fastapi.responses import StreamingResponse
from pydantic_validation_decorator import ValidateFields
from sqlalchemy.ext.asyncio import AsyncSession

from common.annotation.cache_annotation import ApiCache, ApiCacheEvict
from common.annotation.log_annotation import Log
from common.annotation.rate_limit_annotation import ApiRateLimit, ApiRateLimitPreset
from common.aspect.db_session import DBSessionDependency
from common.aspect.interface_auth import UserInterfaceAuthDependency
from common.aspect.pre_auth import CurrentUserDependency, PreAuthDependency
from common.constant import ApiGroup, ApiNamespace
from common.enums import BusinessType
from common.router import APIRouterPro
from common.vo import DataResponseModel, PageResponseModel, ResponseBaseModel
from module_admin.entity.vo.config_vo import ConfigModel, ConfigPageQueryModel, DeleteConfigModel
from module_admin.entity.vo.user_vo import CurrentUserModel
from module_admin.service.config_service import ConfigService
from utils.common_util import bytes2file_response
from utils.log_util import logger
from utils.response_util import ResponseUtil


config_controller = APIRouterPro(
    prefix='/system/config', order_num=9, tags=['系统管理-参数管理'], dependencies=[PreAuthDependency()]
)


@config_controller.get(
    '/list',
    summary='获取参数分页列表接口',
    description='用于获取参数分页列表',
    response_model=PageResponseModel[ConfigModel],
    dependencies=[UserInterfaceAuthDependency('system:config:list')],
)
@ApiCache(namespace=ApiNamespace.SYSTEM_CONFIG_LIST)
async def get_system_config_list(
    request: Request,
    config_page_query: Annotated[ConfigPageQueryModel, Query()],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    获取参数分页列表接口。

    Args:
        request (Request): 当前 HTTP 请求。
        config_page_query (Annotated[ConfigPageQueryModel, Query()]): 对应业务的查询条件。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    # 获取分页数据
    config_page_query_result = await ConfigService.get_config_list_services(query_db, config_page_query, is_page=True)
    logger.info('获取成功')

    return ResponseUtil.success(model_content=config_page_query_result)


@config_controller.post(
    '',
    summary='新增参数接口',
    description='用于新增参数',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:config:add')],
)
@ValidateFields(validate_model='add_config')
@ApiCacheEvict(namespaces=ApiGroup.CONFIG_MUTATION)
@Log(title='参数管理', business_type=BusinessType.INSERT)
async def add_system_config(
    request: Request,
    add_config: ConfigModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    新增参数接口。

    Args:
        request (Request): 当前 HTTP 请求。
        add_config (ConfigModel): Add config 参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    add_config.create_by = current_user.user.user_name
    add_config.update_by = current_user.user.user_name
    add_config_result = await ConfigService.add_config_services(request, query_db, add_config)
    logger.info(add_config_result.message)

    return ResponseUtil.success(msg=add_config_result.message)


@config_controller.put(
    '',
    summary='编辑参数接口',
    description='用于编辑参数',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:config:edit')],
)
@ValidateFields(validate_model='edit_config')
@ApiCacheEvict(namespaces=ApiGroup.CONFIG_MUTATION)
@Log(title='参数管理', business_type=BusinessType.UPDATE)
async def edit_system_config(
    request: Request,
    edit_config: ConfigModel,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
    current_user: Annotated[CurrentUserModel, CurrentUserDependency()],
) -> Response:
    """
    编辑参数接口。

    Args:
        request (Request): 当前 HTTP 请求。
        edit_config (ConfigModel): Edit config 参数。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。
        current_user (Annotated[CurrentUserModel, CurrentUserDependency()]): 当前已认证用户。

    Returns:
        Response: HTTP 响应。
    """
    edit_config.update_by = current_user.user.user_name
    edit_config_result = await ConfigService.edit_config_services(request, query_db, edit_config)
    logger.info(edit_config_result.message)

    return ResponseUtil.success(msg=edit_config_result.message)


@config_controller.delete(
    '/refreshCache',
    summary='刷新参数缓存接口',
    description='用于刷新参数缓存',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:config:remove')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_CONFIG_REFRESH_CACHE, preset=ApiRateLimitPreset.USER_COMMON_MUTATION)
@Log(title='参数管理', business_type=BusinessType.UPDATE)
async def refresh_system_config(
    request: Request,
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    刷新参数缓存接口。

    Args:
        request (Request): 当前 HTTP 请求。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    refresh_config_result = await ConfigService.refresh_sys_config_services(request, query_db)
    logger.info(refresh_config_result.message)

    return ResponseUtil.success(msg=refresh_config_result.message)


@config_controller.delete(
    '/{config_ids}',
    summary='删除参数接口',
    description='用于删除参数',
    response_model=ResponseBaseModel,
    dependencies=[UserInterfaceAuthDependency('system:config:remove')],
)
@ApiCacheEvict(namespaces=ApiGroup.CONFIG_MUTATION)
@Log(title='参数管理', business_type=BusinessType.DELETE)
async def delete_system_config(
    request: Request,
    config_ids: Annotated[str, Path(description='需要删除的参数主键')],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    删除参数接口。

    Args:
        request (Request): 当前 HTTP 请求。
        config_ids (Annotated[str, Path(description='需要删除的参数主键')]): config 标识集合。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    delete_config = DeleteConfigModel(configIds=config_ids)
    delete_config_result = await ConfigService.delete_config_services(request, query_db, delete_config)
    logger.info(delete_config_result.message)

    return ResponseUtil.success(msg=delete_config_result.message)


@config_controller.get(
    '/{config_id}',
    summary='获取参数详情接口',
    description='用于获取指定参数的详细信息',
    response_model=DataResponseModel[ConfigModel],
    dependencies=[UserInterfaceAuthDependency('system:config:query')],
)
@ApiCache(namespace=ApiNamespace.SYSTEM_CONFIG_DETAIL)
async def query_detail_system_config(
    request: Request,
    config_id: Annotated[int, Path(description='参数主键')],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    获取参数详情接口。

    Args:
        request (Request): 当前 HTTP 请求。
        config_id (Annotated[int, Path(description='参数主键')]): config 标识。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    config_detail_result = await ConfigService.config_detail_services(query_db, config_id)
    logger.info(f'获取config_id为{config_id}的信息成功')

    return ResponseUtil.success(data=config_detail_result)


@config_controller.get(
    '/configKey/{config_key}',
    summary='根据参数键查询参数值接口',
    description='用于根据参数键从缓存中查询参数值',
    response_model=ResponseBaseModel,
)
async def query_system_config(request: Request, config_key: str) -> Response:
    """
    根据参数键查询参数值接口。

    Args:
        request (Request): 当前 HTTP 请求。
        config_key (str): 配置键名。

    Returns:
        Response: HTTP 响应。
    """
    # 获取全量数据
    config_query_result = await ConfigService.query_config_list_from_cache_services(request.app.state.redis, config_key)
    logger.info('获取成功')

    return ResponseUtil.success(msg=config_query_result)


@config_controller.post(
    '/export',
    summary='导出参数列表接口',
    description='用于导出当前符合查询条件的参数列表数据',
    response_class=StreamingResponse,
    responses={
        200: {
            'description': '流式返回参数列表excel文件',
            'content': {
                'application/octet-stream': {},
            },
        }
    },
    dependencies=[UserInterfaceAuthDependency('system:config:export')],
)
@ApiRateLimit(namespace=ApiNamespace.SYSTEM_CONFIG_EXPORT, preset=ApiRateLimitPreset.USER_RESOURCE_EXPORT)
@Log(title='参数管理', business_type=BusinessType.EXPORT)
async def export_system_config_list(
    request: Request,
    config_page_query: Annotated[ConfigPageQueryModel, Form()],
    query_db: Annotated[AsyncSession, DBSessionDependency()],
) -> Response:
    """
    导出参数列表接口。

    Args:
        request (Request): 当前 HTTP 请求。
        config_page_query (Annotated[ConfigPageQueryModel, Form()]): 对应业务的查询条件。
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 当前请求使用的异步数据库会话。

    Returns:
        Response: HTTP 响应。
    """
    # 获取全量数据
    config_query_result = await ConfigService.get_config_list_services(query_db, config_page_query, is_page=False)
    config_export_result = await ConfigService.export_config_list_services(config_query_result)
    logger.info('导出成功')

    return ResponseUtil.streaming(data=bytes2file_response(config_export_result))
