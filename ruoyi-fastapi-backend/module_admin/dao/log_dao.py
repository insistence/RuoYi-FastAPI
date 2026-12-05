from datetime import date, datetime
from typing import Any

from sqlalchemy import ColumnElement, Table, and_, case, delete, func, select, true
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute

from common.vo import PageModel
from module_admin.entity.do.log_do import SysLogininfor, SysOperLog
from module_admin.entity.vo.log_vo import (
    LoginActivityDay,
    LoginAnalyticsModel,
    LoginClientCount,
    LogininforModel,
    LoginLogPageQueryModel,
    OperLogModel,
    OperLogPageQueryModel,
    RecentLogin,
)
from utils.common_util import SnakeCaseUtil
from utils.page_util import PageUtil
from utils.time_util import TimezoneUtil


def _log_order(
    table: Table,
    query: OperLogPageQueryModel | LoginLogPageQueryModel,
    time_column: str,
) -> ColumnElement[Any]:
    """
    根据查询参数选择日志排序列，缺少有效排序条件时按日志时间倒序。

    :param table: 日志表
    :param query: 含排序字段和方向的日志查询参数
    :param time_column: 日志时间列名
    :return: SQL 排序表达式
    """
    if query.order_by_column and query.is_asc:
        column = table.c.get(SnakeCaseUtil.camel_to_snake(query.order_by_column))
        if column is not None:
            return column.asc() if query.is_asc == 'ascending' else column.desc()
    return table.c[time_column].desc()


class OperationLogDao:
    """操作日志管理模块数据库操作层。"""

    @classmethod
    async def get_operation_log_list(
        cls, db: AsyncSession, query_object: OperLogPageQueryModel, is_page: bool = False
    ) -> PageModel[dict[str, Any]] | list[dict[str, Any]]:
        """
        根据查询参数获取操作日志列表信息。

        :param db: orm对象
        :param query_object: 查询参数对象
        :param is_page: 是否开启分页
        :return: 操作日志列表信息对象
        """
        order_by_column = _log_order(SysOperLog.get_table(), query_object, 'oper_time')
        time_range = TimezoneUtil.local_date_strings_to_utc(
            query_object.begin_time, query_object.end_time, timezone_name=TimezoneUtil.get_request_timezone()
        )
        query = (
            select(SysOperLog)
            .where(
                SysOperLog.title.like(f'%{query_object.title}%') if query_object.title else true(),
                SysOperLog.oper_name.like(f'%{query_object.oper_name}%') if query_object.oper_name else true(),
                SysOperLog.business_type == query_object.business_type if query_object.business_type else true(),
                SysOperLog.status == query_object.status if query_object.status else true(),
                SysOperLog.oper_time >= time_range[0] if time_range and time_range[0] is not None else true(),
                SysOperLog.oper_time < time_range[1] if time_range and time_range[1] is not None else true(),
            )
            .distinct()
            .order_by(order_by_column)
        )
        operation_log_list: PageModel[dict[str, Any]] | list[dict[str, Any]] = await PageUtil.paginate(
            db, query, query_object.page_num, query_object.page_size, is_page
        )

        return operation_log_list

    @classmethod
    async def add_operation_log_dao(cls, db: AsyncSession, operation_log: OperLogModel) -> SysOperLog:
        """
        新增操作日志数据库操作。

        :param db: orm对象
        :param operation_log: 操作日志对象
        :return: 新增校验结果
        """
        db_operation_log = SysOperLog(**operation_log.model_dump())
        db.add(db_operation_log)
        await db.flush()

        return db_operation_log

    @classmethod
    async def delete_operation_log_dao(cls, db: AsyncSession, operation_log: OperLogModel) -> None:
        """
        删除操作日志数据库操作。

        :param db: orm对象
        :param operation_log: 操作日志对象
        """
        await db.execute(delete(SysOperLog).where(SysOperLog.oper_id.in_([operation_log.oper_id])))

    @classmethod
    async def clear_operation_log_dao(cls, db: AsyncSession) -> None:
        """
        清除操作日志数据库操作。

        :param db: orm对象
        """
        await db.execute(delete(SysOperLog))


class LoginLogDao:
    """登录日志管理模块数据库操作层。"""

    @staticmethod
    async def _client_counts(
        db: AsyncSession, field: InstrumentedAttribute[str | None], period: ColumnElement[bool]
    ) -> list[LoginClientCount]:
        """
        按客户端名称统计前四项，其余类别合并为一项。

        :param db: 数据库会话
        :param field: 浏览器或操作系统列
        :param period: 登录时间范围
        :return: 登录次数分布
        """
        limit = 4
        name = func.nullif(func.trim(field), '').label('client_name')
        count = func.count()
        query = (
            select(name, count).where(period).group_by('client_name').order_by(count.desc(), func.coalesce(name, ''))
        )
        rows = (await db.execute(query)).all()
        items = [LoginClientCount(name=label, value=value) for label, value in rows[:limit]]
        if len(rows) > limit:
            items.append(LoginClientCount(name=None, value=sum(value for _, value in rows[limit:]), other=True))
        return items

    @classmethod
    async def get_login_analytics(
        cls, db: AsyncSession, dates: list[date], utc_bounds: list[tuple[datetime, datetime]]
    ) -> LoginAnalyticsModel:
        """
        对完整区间聚合，仅为最近登录列表读取四行展示字段。

        :param db: 数据库会话
        :param dates: 从早到晚排列的本地日期
        :param utc_bounds: 各自然日对应的 UTC 半开区间
        :return: 所选期间的登录活动及客户端分布
        """
        log = SysLogininfor
        period = and_(log.login_time >= utc_bounds[0][0], log.login_time < utc_bounds[-1][1])
        # 用本地午夜对应的 UTC 边界分桶，夏令时切换时也无需依赖数据库时区表。
        day_index = case(
            *((log.login_time < end, i) for i, (_, end) in enumerate(utc_bounds[:-1])),
            else_=len(dates) - 1,
        ).label('day_index')
        counts = await db.execute(
            select(day_index, log.status, func.count()).where(period).group_by('day_index', log.status)
        )
        daily = [LoginActivityDay(date=day) for day in dates]
        failed = 0
        for index, status, count in counts:
            daily[index].total += count
            if status == '0':
                daily[index].success += count
            elif status == '1':
                failed += count

        all_time_total = (await db.execute(select(func.count()).select_from(log))).scalar_one()
        account = func.nullif(func.trim(log.user_name), '')
        active_accounts = (
            await db.execute(select(func.count(account.distinct())).where(period, log.status == '0'))
        ).scalar_one()
        recent = await db.execute(
            select(log.user_name, log.login_time, log.status)
            .where(period)
            .order_by(log.login_time.desc(), log.info_id.desc())
            .limit(4)
        )
        return LoginAnalyticsModel(
            all_time_total=all_time_total,
            total=sum(day.total for day in daily),
            success=sum(day.success for day in daily),
            failed=failed,
            active_accounts=active_accounts,
            daily=daily,
            browsers=await cls._client_counts(db, log.browser, period),
            systems=await cls._client_counts(db, log.os, period),
            recent=[RecentLogin.model_validate(row) for row in recent.mappings()],
        )

    @classmethod
    async def get_login_log_list(
        cls, db: AsyncSession, query_object: LoginLogPageQueryModel, is_page: bool = False
    ) -> PageModel[dict[str, Any]] | list[dict[str, Any]]:
        """
        根据查询参数获取登录日志列表信息。

        :param db: orm对象
        :param query_object: 查询参数对象
        :param is_page: 是否开启分页
        :return: 登录日志列表信息对象
        """
        order_by_column = _log_order(SysLogininfor.get_table(), query_object, 'login_time')
        time_range = TimezoneUtil.local_date_strings_to_utc(
            query_object.begin_time, query_object.end_time, timezone_name=TimezoneUtil.get_request_timezone()
        )
        query = (
            select(SysLogininfor)
            .where(
                SysLogininfor.ipaddr.like(f'%{query_object.ipaddr}%') if query_object.ipaddr else true(),
                SysLogininfor.user_name.like(f'%{query_object.user_name}%') if query_object.user_name else true(),
                SysLogininfor.status == query_object.status if query_object.status else true(),
                SysLogininfor.login_time >= time_range[0] if time_range and time_range[0] is not None else true(),
                SysLogininfor.login_time < time_range[1] if time_range and time_range[1] is not None else true(),
            )
            .distinct()
            .order_by(order_by_column)
        )
        login_log_list: PageModel[dict[str, Any]] | list[dict[str, Any]] = await PageUtil.paginate(
            db, query, query_object.page_num, query_object.page_size, is_page
        )

        return login_log_list

    @classmethod
    async def add_login_log_dao(cls, db: AsyncSession, login_log: LogininforModel) -> SysLogininfor:
        """
        新增登录日志数据库操作。

        :param db: orm对象
        :param login_log: 登录日志对象
        :return: 新增校验结果
        """
        db_login_log = SysLogininfor(**login_log.model_dump())
        db.add(db_login_log)
        await db.flush()

        return db_login_log

    @classmethod
    async def delete_login_log_dao(cls, db: AsyncSession, login_log: LogininforModel) -> None:
        """
        删除登录日志数据库操作。

        :param db: orm对象
        :param login_log: 登录日志对象
        """
        await db.execute(delete(SysLogininfor).where(SysLogininfor.info_id.in_([login_log.info_id])))

    @classmethod
    async def clear_login_log_dao(cls, db: AsyncSession) -> None:
        """
        清除登录日志数据库操作。

        :param db: orm对象
        """
        await db.execute(delete(SysLogininfor))
