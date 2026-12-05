import asyncio
import hashlib
import json
import os
import uuid
from collections.abc import Iterator, Mapping, Sequence
from datetime import timedelta
from typing import Any, Literal, overload

from fastapi import Request
from redis import asyncio as aioredis
from redis.typing import XReadGroupResponse, XReadGroupStreamResponse
from sqlalchemy.ext.asyncio import AsyncSession

from common.vo import CrudResponseModel, PageModel
from config.database import DataSourceRegistry
from config.env import LogConfig
from exceptions.exception import ServiceException
from i18n.message import I18nMessage
from i18n.translation import TranslationUtil
from middlewares.trace_middleware.ctx import TraceCtx
from module_admin.dao.file_access_dao import FileAccessLogDao
from module_admin.dao.log_dao import LoginLogDao, OperationLogDao
from module_admin.entity.vo.file_vo import FileAccessLogModel
from module_admin.entity.vo.log_vo import (
    DeleteLoginLogModel,
    DeleteOperLogModel,
    LoginAnalyticsModel,
    LogininforModel,
    LoginLogPageQueryModel,
    OperLogModel,
    OperLogPageQueryModel,
    UnlockUser,
)
from module_admin.service.dict_service import DictDataService
from utils.excel_util import ExcelUtil
from utils.log_util import LogSanitizer, logger
from utils.time_util import TimezoneUtil

LogStreamBatch = tuple[str | bytes, list[tuple[str | bytes, dict[str, str]]]]


class OperationLogService:
    """操作日志管理模块服务层。"""

    @classmethod
    @overload
    async def get_operation_log_list_services(
        cls, query_db: AsyncSession, query_object: OperLogPageQueryModel, is_page: Literal[True]
    ) -> PageModel[dict[str, Any]]: ...

    @classmethod
    @overload
    async def get_operation_log_list_services(
        cls, query_db: AsyncSession, query_object: OperLogPageQueryModel, is_page: Literal[False] = False
    ) -> list[dict[str, Any]]: ...

    @classmethod
    async def get_operation_log_list_services(
        cls, query_db: AsyncSession, query_object: OperLogPageQueryModel, is_page: bool = False
    ) -> PageModel[dict[str, Any]] | list[dict[str, Any]]:
        """
        获取操作日志列表信息service。

        :param query_db: orm对象
        :param query_object: 查询参数对象
        :param is_page: 是否开启分页
        :return: 操作日志列表信息对象
        """
        operation_log_list_result = await OperationLogDao.get_operation_log_list(query_db, query_object, is_page)

        return operation_log_list_result

    @classmethod
    async def add_operation_log_services(cls, query_db: AsyncSession, page_object: OperLogModel) -> CrudResponseModel:
        """
        新增操作日志service。

        :param query_db: orm对象
        :param page_object: 新增操作日志对象
        :return: 新增操作日志校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        """
        try:
            await OperationLogDao.add_operation_log_dao(query_db, page_object)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='新增成功', msg_key='common.added')
        except Exception as e:
            await query_db.rollback()
            raise e

    @classmethod
    async def delete_operation_log_services(
        cls, query_db: AsyncSession, page_object: DeleteOperLogModel
    ) -> CrudResponseModel:
        """
        删除操作日志信息service。

        :param query_db: orm对象
        :param page_object: 删除操作日志对象
        :return: 删除操作日志校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        :raises ServiceException: 传入操作日志id为空
        """
        if page_object.oper_ids:
            oper_id_list = page_object.oper_ids.split(',')
            try:
                for oper_id in oper_id_list:
                    await OperationLogDao.delete_operation_log_dao(query_db, OperLogModel(oper_id=oper_id))
                await query_db.commit()
                return CrudResponseModel(is_success=True, message='删除成功', msg_key='common.deleted')
            except Exception as e:
                await query_db.rollback()
                raise e
        else:
            raise ServiceException(message='传入操作日志id为空', msg_key='log.operationIdRequired')

    @classmethod
    async def clear_operation_log_services(cls, query_db: AsyncSession) -> CrudResponseModel:
        """
        清除操作日志信息service。

        :param query_db: orm对象
        :return: 清除操作日志校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        """
        try:
            await OperationLogDao.clear_operation_log_dao(query_db)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='清除成功', msg_key='common.cleared')
        except Exception as e:
            await query_db.rollback()
            raise e

    @classmethod
    async def export_operation_log_list_services(
        cls, request: Request, operation_log_list: list[dict[str, Any]]
    ) -> bytes:
        """
        导出操作日志信息service。

        :param request: Request对象
        :param operation_log_list: 操作日志信息列表
        :return: 操作日志信息对应excel的二进制数据
        """
        # 创建一个映射字典，将英文键映射到中文键
        mapping_dict = {
            'operId': I18nMessage('日志编号', msg_key='export.logId'),
            'title': I18nMessage('系统模块', msg_key='export.module'),
            'businessType': I18nMessage('操作类型', msg_key='export.operationType'),
            'method': I18nMessage('方法名称', msg_key='export.method'),
            'requestMethod': I18nMessage('请求方式', msg_key='export.requestMethod'),
            'operName': I18nMessage('操作人员', msg_key='export.operator'),
            'deptName': I18nMessage('部门名称', msg_key='export.deptName'),
            'operUrl': I18nMessage('请求URL', msg_key='export.requestUrl'),
            'operIp': I18nMessage('操作地址', msg_key='export.operationIp'),
            'operLocation': I18nMessage('操作地点', msg_key='export.operationLocation'),
            'operParam': I18nMessage('请求参数', msg_key='export.requestParams'),
            'jsonResult': I18nMessage('返回参数', msg_key='export.responseParams'),
            'status': I18nMessage('操作状态', msg_key='export.operationStatus'),
            'error_msg': I18nMessage('错误消息', msg_key='export.errorMessage'),
            'operTime': I18nMessage('操作日期', msg_key='export.operationDate'),
            'costTime': I18nMessage('消耗时间（毫秒）', msg_key='export.duration'),
        }

        operation_type_list = await DictDataService.query_dict_data_list_from_cache_services(
            request.app.state.redis, dict_type='sys_oper_type'
        )
        operation_type_option = [
            {
                'label': TranslationUtil.resolve(item.get('dictLabel') or '', item.get('dictLabelI18n')),
                'value': item.get('dictValue'),
            }
            for item in operation_type_list
        ]
        operation_type_option_dict = {item.get('value'): item for item in operation_type_option}

        for item in operation_log_list:
            if item.get('status') == 0:
                item['status'] = I18nMessage('成功', msg_key='export.success')
            else:
                item['status'] = I18nMessage('失败', msg_key='export.failure')
            if str(item.get('businessType')) in operation_type_option_dict:
                item['businessType'] = operation_type_option_dict[str(item.get('businessType'))]['label']
        binary_data = ExcelUtil.export_list2excel(operation_log_list, mapping_dict)

        return binary_data


class LoginLogService:
    """登录日志管理模块服务层。"""

    @classmethod
    async def get_login_analytics(cls, db: AsyncSession, days: int) -> LoginAnalyticsModel:
        """
        根据请求时区统计截至今天的连续自然日。

        :param db: 数据库会话
        :param days: 统计天数
        :return: 登录分析概览
        """
        zone = TimezoneUtil.get_request_timezone()
        today = TimezoneUtil.to_business_time(TimezoneUtil.utc_now(), zone).date()
        dates = [today - timedelta(days=offset) for offset in reversed(range(days))]
        bounds = [TimezoneUtil.local_date_range_to_utc(day, day, zone) for day in dates]
        return await LoginLogDao.get_login_analytics(db, dates, bounds)

    @classmethod
    @overload
    async def get_login_log_list_services(
        cls, query_db: AsyncSession, query_object: LoginLogPageQueryModel, is_page: Literal[True]
    ) -> PageModel[dict[str, Any]]: ...

    @classmethod
    @overload
    async def get_login_log_list_services(
        cls, query_db: AsyncSession, query_object: LoginLogPageQueryModel, is_page: Literal[False] = False
    ) -> list[dict[str, Any]]: ...

    @classmethod
    async def get_login_log_list_services(
        cls, query_db: AsyncSession, query_object: LoginLogPageQueryModel, is_page: bool = False
    ) -> PageModel[dict[str, Any]] | list[dict[str, Any]]:
        """
        获取登录日志列表信息service。

        :param query_db: orm对象
        :param query_object: 查询参数对象
        :param is_page: 是否开启分页
        :return: 登录日志列表信息对象
        """
        operation_log_list_result = await LoginLogDao.get_login_log_list(query_db, query_object, is_page)

        return operation_log_list_result

    @classmethod
    async def add_login_log_services(cls, query_db: AsyncSession, page_object: LogininforModel) -> CrudResponseModel:
        """
        新增登录日志service。

        :param query_db: orm对象
        :param page_object: 新增登录日志对象
        :return: 新增登录日志校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        """
        try:
            await LoginLogDao.add_login_log_dao(query_db, page_object)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='新增成功', msg_key='common.added')
        except Exception as e:
            await query_db.rollback()
            raise e

    @classmethod
    async def delete_login_log_services(
        cls, query_db: AsyncSession, page_object: DeleteLoginLogModel
    ) -> CrudResponseModel:
        """
        删除操作日志信息service。

        :param query_db: orm对象
        :param page_object: 删除操作日志对象
        :return: 删除操作日志校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        :raises ServiceException: 传入登录日志id为空
        """
        if page_object.info_ids:
            info_id_list = page_object.info_ids.split(',')
            try:
                for info_id in info_id_list:
                    await LoginLogDao.delete_login_log_dao(query_db, LogininforModel(info_id=info_id))
                await query_db.commit()
                return CrudResponseModel(is_success=True, message='删除成功', msg_key='common.deleted')
            except Exception as e:
                await query_db.rollback()
                raise e
        else:
            raise ServiceException(message='传入登录日志id为空', msg_key='log.signInIdRequired')

    @classmethod
    async def clear_login_log_services(cls, query_db: AsyncSession) -> CrudResponseModel:
        """
        清除操作日志信息service。

        :param query_db: orm对象
        :return: 清除操作日志校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        """
        try:
            await LoginLogDao.clear_login_log_dao(query_db)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='清除成功', msg_key='common.cleared')
        except Exception as e:
            await query_db.rollback()
            raise e

    @classmethod
    async def unlock_user_services(cls, request: Request, unlock_user: UnlockUser) -> CrudResponseModel:
        """
        解除用户因登录失败触发的锁定。

        :param request: 当前 HTTP 请求
        :param unlock_user: 解锁用户模型
        :return: ``CrudResponseModel`` 实例
        :raises ServiceException: 该用户未锁定
        """
        locked_user = await request.app.state.redis.get(f'account_lock:{unlock_user.user_name}')
        if locked_user:
            await request.app.state.redis.delete(f'account_lock:{unlock_user.user_name}')
            return CrudResponseModel(is_success=True, message='解锁成功', msg_key='auth.unlocked')
        raise ServiceException(message='该用户未锁定', msg_key='log.userNotLocked')

    @staticmethod
    async def export_login_log_list_services(login_log_list: list[dict[str, Any]]) -> bytes:
        """
        导出登录日志信息service。

        :param login_log_list: 登录日志信息列表
        :return: 登录日志信息对应excel的二进制数据
        """
        # 创建一个映射字典，将英文键映射到中文键
        mapping_dict = {
            'infoId': I18nMessage('访问编号', msg_key='export.accessId'),
            'userName': I18nMessage('用户名称', msg_key='export.userName'),
            'ipaddr': I18nMessage('登录地址', msg_key='export.signInIp'),
            'loginLocation': I18nMessage('登录地点', msg_key='export.signInLocation'),
            'browser': I18nMessage('浏览器', msg_key='export.browser'),
            'os': I18nMessage('操作系统', msg_key='export.operatingSystem'),
            'status': I18nMessage('登录状态', msg_key='export.signInStatus'),
            'msg': I18nMessage('操作信息', msg_key='export.operationMessage'),
            'loginTime': I18nMessage('登录日期', msg_key='export.signInDate'),
        }

        for item in login_log_list:
            if item.get('status') == '0':
                item['status'] = I18nMessage('成功', msg_key='export.success')
            else:
                item['status'] = I18nMessage('失败', msg_key='export.failure')
        binary_data = ExcelUtil.export_list2excel(login_log_list, mapping_dict)

        return binary_data


class LogQueueService:
    """日志队列服务。"""

    @classmethod
    def _build_event_id(cls, request_id: str, log_type: str, source: str) -> str:
        """
        生成日志事件唯一标识。

        :param request_id: 请求唯一标识
        :param log_type: 日志类型
        :param source: 日志来源
        :return: 事件唯一标识
        """
        if not request_id:
            return uuid.uuid4().hex
        base = f'{request_id}:{log_type}:{source}'
        return hashlib.md5(base.encode('utf-8')).hexdigest()

    @classmethod
    async def _xadd_event(cls, redis: aioredis.Redis, event_type: str, payload: dict[str, object], source: str) -> None:
        """
        写入日志事件到Redis Streams。

        :param redis: Redis连接对象
        :param event_type: 事件类型
        :param payload: 事件负载
        :param source: 日志来源
        """
        request_id = TraceCtx.get_request_id()
        trace_id = TraceCtx.get_trace_id()
        span_id = TraceCtx.get_span_id()
        event_id = cls._build_event_id(request_id, event_type, source)
        await redis.xadd(
            LogConfig.log_stream_key,
            {
                'event_id': event_id,
                'event_type': event_type,
                'request_id': request_id,
                'trace_id': trace_id,
                'span_id': span_id,
                'payload': json.dumps(payload, ensure_ascii=False, default=str),
            },
            maxlen=LogConfig.log_stream_maxlen,
            approximate=True,
        )

    @classmethod
    async def enqueue_login_log(cls, request: Request, login_log: LogininforModel, source: str) -> None:
        """
        登录日志入队。

        :param request: Request对象
        :param login_log: 登录日志模型
        :param source: 日志来源
        """
        payload = LogSanitizer.sanitize_data(login_log.model_dump(mode='json', by_alias=True, exclude_none=True))
        await cls._xadd_event(request.app.state.redis, 'login', payload, source)

    @classmethod
    async def enqueue_operation_log(cls, request: Request, operation_log: OperLogModel, source: str) -> None:
        """
        操作日志入队。

        :param request: Request对象
        :param operation_log: 操作日志模型
        :param source: 日志来源
        """
        payload = LogSanitizer.sanitize_data(operation_log.model_dump(mode='json', by_alias=True, exclude_none=True))
        await cls._xadd_event(request.app.state.redis, 'operation', payload, source)

    @classmethod
    async def enqueue_file_access_log(cls, request: Request, file_access_log: FileAccessLogModel, source: str) -> None:
        """
        文件访问审计日志入队。

        :param request: Request对象
        :param file_access_log: 文件访问审计日志模型
        :param source: 日志来源
        """
        payload = LogSanitizer.sanitize_data(file_access_log.model_dump(mode='json', by_alias=True, exclude_none=True))
        await cls._xadd_event(request.app.state.redis, 'file_access', payload, source)


class LogAggregatorService:
    """日志聚合消费服务。"""

    @classmethod
    async def _ensure_group(cls, redis: aioredis.Redis) -> None:
        """
        初始化消费组。

        :param redis: Redis连接对象
        :raises Exception: 创建 Redis 消费组失败且原因不是消费组已存在
        """
        try:
            await redis.xgroup_create(
                name=LogConfig.log_stream_key,
                groupname=LogConfig.log_stream_group,
                id='0-0',
                mkstream=True,
            )
        except Exception as exc:
            if 'BUSYGROUP' not in str(exc):
                raise

    @classmethod
    async def _acquire_dedup(cls, redis: aioredis.Redis, event_id: str) -> bool:
        """
        获取去重锁。

        :param redis: Redis连接对象
        :param event_id: 事件唯一标识
        :return: 是否获取成功
        """
        if not event_id:
            return False
        key = f'{LogConfig.log_stream_dedup_prefix}:{event_id}'
        return bool(await redis.set(key, '1', nx=True, ex=LogConfig.log_stream_dedup_ttl))

    @classmethod
    async def _release_dedup(cls, redis: aioredis.Redis, event_id: str) -> None:
        """
        释放去重锁。

        :param redis: Redis连接对象
        :param event_id: 事件唯一标识
        """
        if not event_id:
            return
        await redis.delete(f'{LogConfig.log_stream_dedup_prefix}:{event_id}')

    @classmethod
    async def _claim_pending(cls, redis: aioredis.Redis, consumer_name: str) -> None:
        """
        认领并处理超时未确认的消息。

        :param redis: Redis连接对象
        :param consumer_name: 消费者名称
        """
        if LogConfig.log_stream_claim_idle_ms <= 0:
            return
        start_id = '0-0'
        while True:
            result = await redis.xautoclaim(
                name=LogConfig.log_stream_key,
                groupname=LogConfig.log_stream_group,
                consumername=consumer_name,
                min_idle_time=LogConfig.log_stream_claim_idle_ms,
                start_id=start_id,
                count=LogConfig.log_stream_claim_batch_size,
            )
            if not result:
                return
            next_start_id, messages = result[0], result[1]
            if messages:
                await cls._process_messages(redis, LogConfig.log_stream_key, messages)
            if not messages or next_start_id == start_id:
                return
            start_id = next_start_id

    @staticmethod
    def _stream_batches(
        response: XReadGroupResponse,
    ) -> Iterator[LogStreamBatch]:
        """
        将 Redis 的流读取响应整理成每个流一批消息，兼容 RESP2 和 RESP3。

        :param response: 消费组的读取结果
        :yield: 流名称和保留顺序的消息列表
        """
        streams = response.items() if isinstance(response, dict) else response
        for stream_name, entries in streams:
            batch = LogAggregatorService._decode_stream_batch(stream_name, entries)
            if batch is not None:
                yield batch

    @staticmethod
    def _decode_stream_batch(
        stream_name: str | bytes, entries: XReadGroupStreamResponse | list[XReadGroupStreamResponse]
    ) -> LogStreamBatch | None:
        """
        解码单个日志流的消息字段，并跳过已删除的消息。

        :param stream_name: Redis 返回的流名称
        :param entries: 当前流的消息或旧版 RESP3 返回的嵌套消息列表
        :return: 流名称与消息列表，没有有效消息时返回 None
        """
        messages = []
        for item in entries:
            for message_id, fields, *_ in item if isinstance(item, list) else (item,):
                if message_id is not None:
                    decoded_fields = {
                        key.decode() if isinstance(key, bytes) else key: value.decode()
                        if isinstance(value, bytes)
                        else value
                        for key, value in (fields or {}).items()
                    }
                    messages.append((message_id, decoded_fields))
        return (stream_name, messages) if messages else None

    @classmethod
    async def consume_stream(cls, redis: aioredis.Redis) -> None:
        """
        消费日志队列。

        :param redis: Redis连接对象
        :raises asyncio.CancelledError: 异步操作被取消时
        """
        await cls._ensure_group(redis)
        consumer_name = f'{LogConfig.log_stream_consumer_prefix}-{os.getpid()}-{uuid.uuid4().hex[:6]}'
        last_claim_time = 0.0
        while True:
            try:
                now = asyncio.get_running_loop().time()
                if now - last_claim_time >= LogConfig.log_stream_claim_interval_ms / 1000:
                    await cls._claim_pending(redis, consumer_name)
                    last_claim_time = now
                result = await redis.xreadgroup(
                    groupname=LogConfig.log_stream_group,
                    consumername=consumer_name,
                    streams={LogConfig.log_stream_key: '>'},
                    count=LogConfig.log_stream_batch_size,
                    block=LogConfig.log_stream_block_ms,
                )
                if not result:
                    continue
                for stream_name, messages in cls._stream_batches(result):
                    await cls._process_messages(redis, stream_name, messages)
            except asyncio.CancelledError:
                raise
            except Exception as exc:
                logger.error(f'日志聚合消费异常: {exc}')
                await asyncio.sleep(1)

    @classmethod
    async def _process_messages(
        cls, redis: aioredis.Redis, stream_name: str | bytes, messages: Sequence[tuple[str | bytes, Mapping[str, str]]]
    ) -> None:
        """
        处理消息并落库。

        :param redis: Redis连接对象
        :param stream_name: Stream名称
        :param messages: 消息列表
        :raises Exception: 事务失败并回滚后重新抛出原异常
        """
        if not messages:
            return
        async with DataSourceRegistry.session() as session:
            ack_ids: list[str | bytes] = []
            dedup_event_ids: list[str] = []
            try:
                for message_id, data in messages:
                    event_type = data.get('event_type')
                    event_id = data.get('event_id')
                    payload_raw = data.get('payload') or '{}'
                    if not isinstance(event_id, str) or event_type not in {'login', 'operation', 'file_access'}:
                        ack_ids.append(message_id)
                        continue
                    acquired = await cls._acquire_dedup(redis, event_id)
                    if not acquired:
                        ack_ids.append(message_id)
                        continue
                    dedup_event_ids.append(event_id)
                    payload = json.loads(payload_raw)
                    if event_type == 'login':
                        await LoginLogDao.add_login_log_dao(session, LogininforModel(**payload))
                    elif event_type == 'operation':
                        await OperationLogDao.add_operation_log_dao(session, OperLogModel(**payload))
                    elif event_type == 'file_access':
                        await FileAccessLogDao.add_file_access_log_dao(session, FileAccessLogModel(**payload))
                    ack_ids.append(message_id)
                if ack_ids:
                    await session.commit()
                    await redis.xack(stream_name, LogConfig.log_stream_group, *ack_ids)
            except Exception:
                await session.rollback()
                for event_id in dedup_event_ids:
                    await cls._release_dedup(redis, event_id)
                raise
