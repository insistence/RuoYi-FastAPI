"""
身份认证与授权模块：identity subject dao。

公开接口（按定义顺序）:
    IdentitySubjectDao: Identity Subject 数据库操作层
        get_by_user_id: 按用户编号查询 Identity Subject
        get_by_subject_id: 按主体标识查询 Identity Subject
        list_for_users_for_update: 按用户编号锁定查询 Identity Subject
        create_for_user: 新增用户 Identity Subject
        backfill_for_users: 批量补齐用户 Identity Subject
        increment_auth_version: 递增单个用户认证版本
        increment_auth_versions: 批量递增用户认证版本
        list_missing_user_ids: 查询缺少 Identity Subject 的用户编号

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Iterable, Sequence
from datetime import datetime
from uuid import uuid4

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from module_admin.entity.do.user_do import SysUser
from module_identity.entity.do.identity_subject_do import SysIdentitySubject
from utils.time_util import TimezoneUtil


class IdentitySubjectDao:
    """Identity Subject 数据库操作层"""

    @classmethod
    async def get_by_user_id(
        cls,
        db: AsyncSession,
        user_id: int,
    ) -> SysIdentitySubject | None:
        """
        按用户编号查询 Identity Subject

        Args:
            db (AsyncSession): orm对象
            user_id (int): 用户编号

        Returns:
            SysIdentitySubject | None: Identity Subject，不存在时返回 None
        """

        result = await db.execute(select(SysIdentitySubject).where(SysIdentitySubject.user_id == user_id))

        return result.scalars().first()

    @classmethod
    async def get_by_subject_id(
        cls,
        db: AsyncSession,
        subject_id: str,
    ) -> SysIdentitySubject | None:
        """
        按主体标识查询 Identity Subject

        Args:
            db (AsyncSession): orm对象
            subject_id (str): 主体标识

        Returns:
            SysIdentitySubject | None: Identity Subject，不存在时返回 None
        """

        result = await db.execute(select(SysIdentitySubject).where(SysIdentitySubject.subject_id == subject_id))

        return result.scalars().first()

    @classmethod
    async def list_for_users_for_update(
        cls,
        db: AsyncSession,
        user_ids: Sequence[int],
    ) -> Sequence[SysIdentitySubject]:
        """
        按用户编号锁定查询 Identity Subject

        Args:
            db (AsyncSession): orm对象
            user_ids (Sequence[int]): 用户编号序列

        Returns:
            Sequence[SysIdentitySubject]: 按用户编号排序的 Identity Subject 序列
        """

        result = await db.execute(
            select(SysIdentitySubject)
            .where(SysIdentitySubject.user_id.in_(user_ids))
            .order_by(SysIdentitySubject.user_id)
            .with_for_update()
        )

        return result.scalars().all()

    @classmethod
    async def create_for_user(
        cls,
        db: AsyncSession,
        user_id: int,
        create_by: str | None = None,
        subject_id: str | None = None,
    ) -> SysIdentitySubject:
        """
        新增用户 Identity Subject

        Args:
            db (AsyncSession): orm对象
            user_id (int): 用户编号
            create_by (str | None): 创建人标识
            subject_id (str | None): 主体标识

        Returns:
            SysIdentitySubject: 新建或已存在的 Identity Subject
        """

        existing = await cls.get_by_user_id(db, user_id)
        if existing is not None:
            return existing
        subject = SysIdentitySubject(
            user_id=user_id,
            subject_id=subject_id or str(uuid4()),
            auth_version=1,
            create_by=create_by,
            create_time=TimezoneUtil.utc_now(),
        )
        try:
            async with db.begin_nested():
                db.add(subject)
                await db.flush()
        except IntegrityError:
            existing = await cls.get_by_user_id(db, user_id)
            if existing is not None:
                return existing
            raise
        return subject

    @classmethod
    async def backfill_for_users(
        cls,
        db: AsyncSession,
        user_ids: Iterable[int],
        create_by: str = 'migration',
    ) -> Sequence[SysIdentitySubject]:
        """
        批量补齐用户 Identity Subject

        Args:
            db (AsyncSession): orm对象
            user_ids (Iterable[int]): 用户编号序列
            create_by (str): 创建人标识

        Returns:
            Sequence[SysIdentitySubject]: 补齐后的 Identity Subject 序列
        """

        ids = list(dict.fromkeys(user_ids))
        if not ids:
            return []
        result = await db.execute(select(SysIdentitySubject.user_id).where(SysIdentitySubject.user_id.in_(ids)))
        existing = set(result.scalars().all())
        rows: list[SysIdentitySubject] = []
        for user_id in ids:
            if user_id in existing:
                continue
            rows.append(await cls.create_for_user(db, user_id, create_by=create_by))
        return rows

    @classmethod
    async def increment_auth_version(
        cls,
        db: AsyncSession,
        user_id: int,
        expected_version: int | None = None,
    ) -> bool:
        """
        递增单个用户认证版本

        Args:
            db (AsyncSession): orm对象
            user_id (int): 用户编号
            expected_version (int | None): 期望认证版本

        Returns:
            bool: 是否更新成功
        """

        conditions = [SysIdentitySubject.user_id == user_id]
        if expected_version is not None:
            conditions.append(SysIdentitySubject.auth_version == expected_version)
        result = await db.execute(
            update(SysIdentitySubject)
            .where(*conditions)
            .values(auth_version=SysIdentitySubject.auth_version + 1, update_time=TimezoneUtil.utc_now())
        )

        return bool(result.rowcount)

    @classmethod
    async def increment_auth_versions(
        cls,
        db: AsyncSession,
        user_ids: Sequence[int],
        update_by: str,
        now: datetime | None = None,
    ) -> int:
        """
        批量递增用户认证版本

        Args:
            db (AsyncSession): orm对象
            user_ids (Sequence[int]): 用户编号序列
            update_by (str): 更新人标识
            now (datetime | None): 当前时间

        Returns:
            int: 成功更新的 Identity Subject 数量
        """

        result = await db.execute(
            update(SysIdentitySubject)
            .where(SysIdentitySubject.user_id.in_(user_ids))
            .values(
                auth_version=SysIdentitySubject.auth_version + 1,
                update_by=update_by,
                update_time=now or TimezoneUtil.utc_now(),
            )
        )
        await db.flush()

        return result.rowcount or 0

    @classmethod
    async def list_missing_user_ids(
        cls,
        db: AsyncSession,
        user_ids: Iterable[int] | None = None,
    ) -> list[int]:
        """
        查询缺少 Identity Subject 的用户编号

        Args:
            db (AsyncSession): orm对象
            user_ids (Iterable[int] | None): 用户编号序列

        Returns:
            list[int]: 缺少 Identity Subject 的用户编号列表
        """

        if user_ids is None:
            result = await db.execute(select(SysUser.user_id).where(SysUser.del_flag == '0'))
            ids = list(result.scalars().all())
        else:
            ids = list(dict.fromkeys(user_ids))
        if not ids:
            return []
        result = await db.execute(select(SysIdentitySubject.user_id).where(SysIdentitySubject.user_id.in_(ids)))
        existing = set(result.scalars().all())

        return [user_id for user_id in ids if user_id not in existing]
