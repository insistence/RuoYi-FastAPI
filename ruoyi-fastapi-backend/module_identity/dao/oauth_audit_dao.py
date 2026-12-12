"""
身份认证与授权模块：oauth audit dao。

公开接口（按定义顺序）:
    OAuthAuditDao: OAuth Audit 数据库操作层
        append: 新增 OAuth Audit 日志并刷新主键
        bulk_append: 批量新增 OAuth Audit 日志
        list_page: 分页查询 OAuth Audit 日志
        list_admin_page: 分页查询管理端 OAuth Audit 日志
        count_admin: 统计管理端 OAuth Audit 日志数量
        archive_before: 归档指定时间前的 OAuth Audit 日志

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Iterable, Sequence
from datetime import datetime

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from module_identity.entity.do.oauth_audit_do import SysOAuthAuditArchive, SysOAuthAuditLog


class OAuthAuditDao:
    """OAuth Audit 数据库操作层"""

    @classmethod
    async def append(
        cls,
        db: AsyncSession,
        event: SysOAuthAuditLog,
    ) -> SysOAuthAuditLog:
        """
        新增 OAuth Audit 日志并刷新主键

        Args:
            db (AsyncSession): orm对象
            event (SysOAuthAuditLog): OAuth Audit 日志对象

        Returns:
            SysOAuthAuditLog: 已写入的 OAuth Audit 日志对象
        """

        db.add(event)
        await db.flush()

        return event

    @classmethod
    async def bulk_append(
        cls,
        db: AsyncSession,
        events: Iterable[SysOAuthAuditLog],
    ) -> None:
        """
        批量新增 OAuth Audit 日志

        Args:
            db (AsyncSession): orm对象
            events (Iterable[SysOAuthAuditLog]): OAuth Audit 日志对象序列

        Returns:
            None: None
        """

        rows = list(events)
        if rows:
            db.add_all(rows)
            await db.flush()

    @classmethod
    async def list_page(
        cls,
        db: AsyncSession,
        offset: int = 0,
        limit: int = 50,
        client_id: str | None = None,
        user_id: int | None = None,
        event_type: str | None = None,
        result: str | None = None,
        before: datetime | None = None,
    ) -> Sequence[SysOAuthAuditLog]:
        """
        分页查询 OAuth Audit 日志

        Args:
            db (AsyncSession): orm对象
            offset (int): 分页偏移量
            limit (int): 分页大小
            client_id (str | None): Client 公开标识
            user_id (int | None): 用户编号
            event_type (str | None): 审计事件类型
            result (str | None): 审计结果
            before (datetime | None): 归档截止时间

        Returns:
            Sequence[SysOAuthAuditLog]: OAuth Audit 日志序列
        """

        conditions = []
        if client_id:
            conditions.append(SysOAuthAuditLog.client_id == client_id)
        if user_id is not None:
            conditions.append(SysOAuthAuditLog.user_id == user_id)
        if event_type:
            conditions.append(SysOAuthAuditLog.event_type == event_type)
        if result:
            conditions.append(SysOAuthAuditLog.result == result)
        if before is not None:
            conditions.append(SysOAuthAuditLog.create_time < before)
        query = select(SysOAuthAuditLog).where(*conditions).order_by(SysOAuthAuditLog.event_id.desc())
        query = query.offset(max(offset, 0)).limit(min(max(limit, 1), 500))
        rows = await db.execute(query)

        return rows.scalars().all()

    @classmethod
    def _conditions(
        cls,
        *,
        client_id: str | None = None,
        user_id: int | None = None,
        event_type: str | None = None,
        result: str | None = None,
        risk_level: str | None = None,
        start_time: datetime | None = None,
        end_time: datetime | None = None,
    ) -> list:
        """
        构造 OAuth Audit 查询条件

        Args:
            client_id (str | None): Client 公开标识
            user_id (int | None): 用户编号
            event_type (str | None): 审计事件类型
            result (str | None): 审计结果
            risk_level (str | None): 审计风险级别
            start_time (datetime | None): 查询开始时间
            end_time (datetime | None): 查询结束时间

        Returns:
            list: SQLAlchemy 条件列表
        """

        conditions = []
        if client_id:
            conditions.append(SysOAuthAuditLog.client_id == client_id)
        if user_id is not None:
            conditions.append(SysOAuthAuditLog.user_id == user_id)
        if event_type:
            conditions.append(SysOAuthAuditLog.event_type == event_type)
        if result:
            conditions.append(SysOAuthAuditLog.result == result)
        if risk_level:
            conditions.append(SysOAuthAuditLog.risk_level == risk_level)
        if start_time is not None:
            conditions.append(SysOAuthAuditLog.create_time >= start_time)
        if end_time is not None:
            conditions.append(SysOAuthAuditLog.create_time <= end_time)
        return conditions

    @classmethod
    async def list_admin_page(
        cls,
        db: AsyncSession,
        *,
        offset: int,
        limit: int,
        client_id: str | None = None,
        user_id: int | None = None,
        event_type: str | None = None,
        result: str | None = None,
        risk_level: str | None = None,
        start_time: datetime | None = None,
        end_time: datetime | None = None,
    ) -> Sequence[SysOAuthAuditLog]:
        """
        分页查询管理端 OAuth Audit 日志

        Args:
            db (AsyncSession): orm对象
            offset (int): 分页偏移量
            limit (int): 分页大小
            client_id (str | None): Client 公开标识
            user_id (int | None): 用户编号
            event_type (str | None): 审计事件类型
            result (str | None): 审计结果
            risk_level (str | None): 审计风险级别
            start_time (datetime | None): 查询开始时间
            end_time (datetime | None): 查询结束时间

        Returns:
            Sequence[SysOAuthAuditLog]: 管理端 OAuth Audit 日志序列
        """

        query = (
            select(SysOAuthAuditLog)
            .where(
                *cls._conditions(
                    client_id=client_id,
                    user_id=user_id,
                    event_type=event_type,
                    result=result,
                    risk_level=risk_level,
                    start_time=start_time,
                    end_time=end_time,
                )
            )
            .order_by(SysOAuthAuditLog.event_id.desc())
            .offset(max(offset, 0))
            .limit(min(max(limit, 1), 5000))
        )
        rows = await db.execute(query)

        return rows.scalars().all()

    @classmethod
    async def count_admin(
        cls,
        db: AsyncSession,
        *,
        client_id: str | None = None,
        user_id: int | None = None,
        event_type: str | None = None,
        result: str | None = None,
        risk_level: str | None = None,
        start_time: datetime | None = None,
        end_time: datetime | None = None,
    ) -> int:
        """
        统计管理端 OAuth Audit 日志数量

        Args:
            db (AsyncSession): orm对象
            client_id (str | None): Client 公开标识
            user_id (int | None): 用户编号
            event_type (str | None): 审计事件类型
            result (str | None): 审计结果
            risk_level (str | None): 审计风险级别
            start_time (datetime | None): 查询开始时间
            end_time (datetime | None): 查询结束时间

        Returns:
            int: 符合条件的 OAuth Audit 日志数量
        """

        result = await db.execute(
            select(func.count())
            .select_from(SysOAuthAuditLog)
            .where(
                *cls._conditions(
                    client_id=client_id,
                    user_id=user_id,
                    event_type=event_type,
                    result=result,
                    risk_level=risk_level,
                    start_time=start_time,
                    end_time=end_time,
                )
            )
        )

        return int(result.scalar_one())

    @classmethod
    async def archive_before(
        cls,
        db: AsyncSession,
        before: datetime,
        limit: int = 1000,
    ) -> int:
        """
        归档指定时间前的 OAuth Audit 日志

        Args:
            db (AsyncSession): orm对象
            before (datetime): 归档截止时间
            limit (int): 单次归档数量上限

        Returns:
            int: 已归档的 OAuth Audit 日志数量
        """

        result = await db.execute(
            select(SysOAuthAuditLog)
            .where(SysOAuthAuditLog.create_time < before)
            .order_by(SysOAuthAuditLog.event_id)
            .limit(min(max(limit, 1), 5000))
            .with_for_update()
        )
        rows = result.scalars().all()
        if not rows:
            return 0
        fields = tuple(column.name for column in SysOAuthAuditLog.__table__.columns)
        db.add_all([SysOAuthAuditArchive(**{field: getattr(row, field) for field in fields}) for row in rows])
        await db.flush()
        event_ids = [row.event_id for row in rows]
        await db.execute(delete(SysOAuthAuditLog).where(SysOAuthAuditLog.event_id.in_(event_ids)))

        return len(event_ids)
