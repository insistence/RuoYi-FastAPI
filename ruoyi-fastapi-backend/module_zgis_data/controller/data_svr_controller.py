"""
通用数据服务控制器。

对应 Java: com.zgis.module.data.control.DataSvrControl。

说明：
- Java 每个端点的 ``@RequestParam("_auth") String token`` 为登录态查询参数，本移植按要求
  不声明（FastAPI 自动忽略未声明的 query 参数），参数只从请求体读取。
- 返回普通 ``dict``（CxRet 结构）。

公开接口（按定义顺序）:
    query_id: 根据ID查询。对应 Java 端点：POST /queryId。
    query_id0: 根据ID0查询。对应 Java 端点：POST /queryId0。
    query_all: 查询所有数据。对应 Java 端点：POST /queryAll。
    query: 通用查询。对应 Java 端点：POST /query。
    query_sql: 查询模板SQL。对应 Java 端点：POST /querySql。
    query_seq: 查询序列。对应 Java 端点：POST /querySeq。
    stat: 统计。对应 Java 端点：POST /stat。
    insert_no_id: 添加数据(无ID)。对应 Java 端点：POST /insertNoId。
    insert_with_id: 添加数据(有ID)。对应 Java 端点：POST /insertWithId。
    inserts_no_id: 添加多条数据(无ID)。对应 Java 端点：POST /insertsNoId。
    del_data: 删除数据。对应 Java 端点：POST /del。
    dels: 删除多条数据。对应 Java 端点：POST /dels。
    update: 修改数据。对应 Java 端点：POST /update。
    updates: 修改多条数据。对应 Java 端点：POST /updates。
    call_proc: 调用存储过程。对应 Java 端点：POST /callProc。
    batch: 批量操作。对应 Java 端点：POST /batch。
    init: 初始化缓存数据。对应 Java 端点：GET/POST /init。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Annotated  # noqa: I001

from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from common.aspect.db_session import DBSessionDependency
from common.router import APIRouterPro
from module_zgis_data.service.data_svr_service import SvrDataService


data_svr_controller = APIRouterPro(prefix='/zgis/DataSvr', order_num=100, tags=['管理后台 - data模块'])


async def _read_params(request: Request) -> dict:
    """
    读取请求体参数。

    Args:
        request (Request): 请求对象

    Returns:
        dict: 请求体 dict，解析失败或非对象时返回空 dict
    """
    try:
        params = await request.json()
    except Exception:
        return {}
    return params if isinstance(params, dict) else {}


@data_svr_controller.post('/queryId', summary='根据ID查询', description='通用服务-根据ID查询单条数据')
async def query_id(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    根据ID查询。对应 Java 端点：POST /queryId。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 查询结果
    """
    params = await _read_params(request)
    return await SvrDataService.query_id(query_db, params, request.app.state.redis)


@data_svr_controller.post('/queryId0', summary='根据ID0查询', description='通用服务-根据ID0查询数据')
async def query_id0(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    根据ID0查询。对应 Java 端点：POST /queryId0。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 查询结果
    """
    params = await _read_params(request)
    return await SvrDataService.query_id0(query_db, params, request.app.state.redis)


@data_svr_controller.post('/queryAll', summary='查询所有数据', description='通用服务-查询所有数据（支持排除字段）')
async def query_all(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    查询所有数据。对应 Java 端点：POST /queryAll。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 查询结果
    """
    params = await _read_params(request)
    return await SvrDataService.query_all(query_db, params, request.app.state.redis)


@data_svr_controller.post('/query', summary='通用查询', description='通用服务-单表/联合/内置SQL/条件/分页/部分列查询')
async def query(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    通用查询。对应 Java 端点：POST /query。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 查询结果
    """
    params = await _read_params(request)
    return await SvrDataService.query(query_db, params, '1', request.app.state.redis)


@data_svr_controller.post('/querySql', summary='查询模板SQL', description='通用服务-按 cx_sqlexp 模板执行 SQL 查询')
async def query_sql(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    查询模板SQL。对应 Java 端点：POST /querySql。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 查询结果
    """
    params = await _read_params(request)
    return await SvrDataService.query_sql(query_db, params, '1', request.app.state.redis)


@data_svr_controller.post('/querySeq', summary='查询序列', description='通用服务-查询表的序列值')
async def query_seq(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    查询序列。对应 Java 端点：POST /querySeq。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 查询结果
    """
    params = await _read_params(request)
    return await SvrDataService.query_seq(query_db, params, request.app.state.redis)


@data_svr_controller.post('/stat', summary='统计', description='通用服务-单表/多表/内置SQL/条件/统计函数')
async def stat(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    统计。对应 Java 端点：POST /stat。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 统计结果
    """
    params = await _read_params(request)
    return await SvrDataService.stat(query_db, params, request.app.state.redis)


@data_svr_controller.post('/insertNoId', summary='添加数据(无ID)', description='通用服务-添加一条数据（自增ID）')
async def insert_no_id(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    添加数据(无ID)。对应 Java 端点：POST /insertNoId。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 添加结果
    """
    params = await _read_params(request)
    return await SvrDataService.insert_no_id(query_db, params, request.app.state.redis)


@data_svr_controller.post('/insertWithId', summary='添加数据(有ID)', description='通用服务-添加一条数据（指定ID）')
async def insert_with_id(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    添加数据(有ID)。对应 Java 端点：POST /insertWithId。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 添加结果
    """
    params = await _read_params(request)
    return await SvrDataService.insert_with_id(query_db, params, request.app.state.redis)


@data_svr_controller.post('/insertsNoId', summary='添加多条数据(无ID)', description='通用服务-批量添加数据（自增ID）')
async def inserts_no_id(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    添加多条数据(无ID)。对应 Java 端点：POST /insertsNoId。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 添加结果
    """
    params = await _read_params(request)
    return await SvrDataService.inserts_no_id(query_db, params, request.app.state.redis)


@data_svr_controller.post('/del', summary='删除数据', description='通用服务-根据ID删除一条数据')
async def del_data(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    删除数据。对应 Java 端点：POST /del。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 删除结果
    """
    params = await _read_params(request)
    return await SvrDataService.del_(query_db, params, request.app.state.redis)


@data_svr_controller.post('/dels', summary='删除多条数据', description='通用服务-根据ID删除多条数据')
async def dels(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    删除多条数据。对应 Java 端点：POST /dels。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 删除结果
    """
    params = await _read_params(request)
    return await SvrDataService.dels(query_db, params, request.app.state.redis)


@data_svr_controller.post('/update', summary='修改数据', description='通用服务-根据ID修改一条数据')
async def update(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    修改数据。对应 Java 端点：POST /update。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 更新结果
    """
    params = await _read_params(request)
    return await SvrDataService.update(query_db, params, request.app.state.redis)


@data_svr_controller.post('/updates', summary='修改多条数据', description='通用服务-根据ID修改多条数据')
async def updates(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    修改多条数据。对应 Java 端点：POST /updates。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 更新结果
    """
    params = await _read_params(request)
    return await SvrDataService.updates(query_db, params, request.app.state.redis)


@data_svr_controller.post('/callProc', summary='调用存储过程', description='通用服务-调用 cx_sqlpro 配置的存储过程')
async def call_proc(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    调用存储过程。对应 Java 端点：POST /callProc。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 调用结果
    """
    params = await _read_params(request)
    return await SvrDataService.call_proc(query_db, params, request.app.state.redis)


@data_svr_controller.post('/batch', summary='批量操作', description='通用服务-批量增删改查（按 type 分派）')
async def batch(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    批量操作。对应 Java 端点：POST /batch。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 处理结果
    """
    params = await _read_params(request)
    return await SvrDataService.batch(query_db, params, request.app.state.redis)


@data_svr_controller.api_route(
    '/init', methods=['GET', 'POST'], summary='初始化缓存数据', description='通用服务-读取各配置表的格式化缓存数据'
)
async def init(request: Request, query_db: Annotated[AsyncSession, DBSessionDependency()]) -> dict:
    """
    初始化缓存数据。对应 Java 端点：GET/POST /init。

    Args:
        request (Request): 请求对象
        query_db (Annotated[AsyncSession, DBSessionDependency()]): 数据库会话

    Returns:
        dict: 初始化结果
    """
    params = await _read_params(request)
    return await SvrDataService.init(query_db, params, request.app.state.redis)
