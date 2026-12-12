"""
身份认证与授权模块：oauth token dao。

公开接口（按定义顺序）:
    OAuthTokenDao: OAuth Token 数据库操作层
        create: 新增 OAuth Refresh Token 并刷新主键
        get_by_token_id: 按 Token 标识查询 OAuth Refresh Token
        get_by_hash: 按 Token 摘要查询 OAuth Refresh Token
        lock_family: 锁定查询 OAuth Refresh Token 家族
        family_is_active: 查询 OAuth Refresh Token 家族是否活跃
        list_for_sid_for_update: 按 Session 标识锁定查询 Refresh Token
        mark_used: 标记 OAuth Refresh Token 已使用
        mark_reuse_detected: 标记 OAuth Refresh Token 重用
        refresh_token_family_reuse: 处理 OAuth Refresh Token 家族重用
        revoke_family: 撤销 OAuth Refresh Token 家族
        revoke_for_user: 撤销用户的 OAuth Refresh Token
        revoke_for_users: 批量撤销用户的 OAuth Refresh Token
        expire_due: 处理已到期的 OAuth Refresh Token

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Sequence
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from module_identity.entity.do.oauth_grant_do import SysOAuthRefreshToken
from utils.time_util import TimezoneUtil


class OAuthTokenDao:
    """OAuth Token 数据库操作层"""

    @classmethod
    async def create(
        cls,
        db: AsyncSession,
        row: SysOAuthRefreshToken,
    ) -> SysOAuthRefreshToken:
        """
        新增 OAuth Refresh Token 并刷新主键

        Args:
            db (AsyncSession): orm对象
            row (SysOAuthRefreshToken): OAuth Refresh Token 对象

        Returns:
            SysOAuthRefreshToken: 已写入的 OAuth Refresh Token
        """

        db.add(row)
        await db.flush()

        return row

    @classmethod
    async def get_by_token_id(
        cls,
        db: AsyncSession,
        token_id: str,
        for_update: bool = False,
    ) -> SysOAuthRefreshToken | None:
        """
        按 Token 标识查询 OAuth Refresh Token

        Args:
            db (AsyncSession): orm对象
            token_id (str): Token 公开标识
            for_update (bool): 是否锁定查询结果

        Returns:
            SysOAuthRefreshToken | None: OAuth Refresh Token，不存在时返回 None
        """

        query = select(SysOAuthRefreshToken).where(SysOAuthRefreshToken.token_id == token_id)
        if for_update:
            query = query.with_for_update()
        result = await db.execute(query)

        return result.scalars().first()

    @classmethod
    async def get_by_hash(
        cls,
        db: AsyncSession,
        token_hash: str,
        for_update: bool = False,
    ) -> SysOAuthRefreshToken | None:
        """
        按 Token 摘要查询 OAuth Refresh Token

        Args:
            db (AsyncSession): orm对象
            token_hash (str): Token 摘要
            for_update (bool): 是否锁定查询结果

        Returns:
            SysOAuthRefreshToken | None: OAuth Refresh Token，不存在时返回 None
        """

        query = select(SysOAuthRefreshToken).where(SysOAuthRefreshToken.token_hash == token_hash)
        if for_update:
            query = query.with_for_update()
        result = await db.execute(query)

        return result.scalars().first()

    @classmethod
    async def lock_family(
        cls,
        db: AsyncSession,
        family_id: str,
    ) -> Sequence[SysOAuthRefreshToken]:
        """
        锁定查询 OAuth Refresh Token 家族

        Args:
            db (AsyncSession): orm对象
            family_id (str): Token 家族标识

        Returns:
            Sequence[SysOAuthRefreshToken]: OAuth Refresh Token 序列
        """

        result = await db.execute(
            select(SysOAuthRefreshToken)
            .where(SysOAuthRefreshToken.family_id == family_id)
            .order_by(SysOAuthRefreshToken.issued_at)
            .with_for_update()
        )

        return result.scalars().all()

    @classmethod
    async def family_is_active(
        cls,
        db: AsyncSession,
        family_id: str,
    ) -> bool:
        """
        查询 OAuth Refresh Token 家族是否活跃

        Args:
            db (AsyncSession): orm对象
            family_id (str): Token 家族标识

        Returns:
            bool: OAuth Refresh Token 家族是否活跃
        """

        rows = await cls.lock_family(db, family_id)

        return bool(rows) and not any(row.status in {'revoked', 'reuse_detected', 'family_revoked'} for row in rows)

    @classmethod
    async def list_for_sid_for_update(
        cls,
        db: AsyncSession,
        sid: str,
    ) -> Sequence[SysOAuthRefreshToken]:
        """
        按 Session 标识锁定查询 Refresh Token

        Args:
            db (AsyncSession): orm对象
            sid (str): SSO Session 标识

        Returns:
            Sequence[SysOAuthRefreshToken]: SSO Session 关联的 Refresh Token 序列
        """

        result = await db.execute(select(SysOAuthRefreshToken).where(SysOAuthRefreshToken.sid == sid).with_for_update())

        return result.scalars().all()

    @classmethod
    async def mark_used(
        cls,
        db: AsyncSession,
        token_id: str,
        replaced_by_token_id: str | None = None,
        *,
        now: datetime | None = None,
    ) -> bool:
        """
        标记 OAuth Refresh Token 已使用

        Args:
            db (AsyncSession): orm对象
            token_id (str): Token 公开标识
            replaced_by_token_id (str | None): 替换 Token 标识
            now (datetime | None): 当前时间

        Returns:
            bool: 是否更新成功
        """

        values: dict[str, object] = {'status': 'used', 'last_used_at': now or TimezoneUtil.utc_now()}
        if replaced_by_token_id is not None:
            values['replaced_by_token_id'] = replaced_by_token_id
        result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(SysOAuthRefreshToken.token_id == token_id, SysOAuthRefreshToken.status == 'active')
            .values(**values)
        )

        return bool(result.rowcount)

    @classmethod
    async def mark_reuse_detected(
        cls,
        db: AsyncSession,
        token_id: str,
        reason: str = 'refresh_token_reuse',
    ) -> bool:
        """
        标记 OAuth Refresh Token 重用

        Args:
            db (AsyncSession): orm对象
            token_id (str): Token 公开标识
            reason (str): 撤销或标记原因

        Returns:
            bool: 是否更新成功
        """

        now = TimezoneUtil.utc_now()
        result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(SysOAuthRefreshToken.token_id == token_id)
            .values(status='reuse_detected', reuse_detected_at=now, revoked_at=now, revoke_reason=reason)
        )

        return bool(result.rowcount)

    @classmethod
    async def refresh_token_family_reuse(
        cls,
        db: AsyncSession,
        family_id: str,
        offending_token_id: str,
        reason: str = 'refresh_token_reuse',
        *,
        now: datetime | None = None,
    ) -> int:
        """
        处理 OAuth Refresh Token 家族重用

        Args:
            db (AsyncSession): orm对象
            family_id (str): Token 家族标识
            offending_token_id (str): 检测到重用的 Token 标识
            reason (str): 撤销或标记原因
            now (datetime | None): 当前时间

        Returns:
            int: 已撤销的 OAuth Refresh Token 数量
        """

        await cls.lock_family(db, family_id)
        current = now or TimezoneUtil.utc_now()
        other_result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(
                SysOAuthRefreshToken.family_id == family_id,
                SysOAuthRefreshToken.token_id != offending_token_id,
                SysOAuthRefreshToken.status.not_in(['revoked', 'expired', 'reuse_detected']),
            )
            .values(status='revoked', revoked_at=current, revoke_reason=reason)
        )
        offending_result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(SysOAuthRefreshToken.family_id == family_id, SysOAuthRefreshToken.token_id == offending_token_id)
            .values(status='reuse_detected', reuse_detected_at=current, revoked_at=current, revoke_reason=reason)
        )

        return (other_result.rowcount or 0) + (offending_result.rowcount or 0)

    @classmethod
    async def revoke_family(
        cls,
        db: AsyncSession,
        family_id: str,
        reason: str | None = None,
    ) -> int:
        """
        撤销 OAuth Refresh Token 家族

        Args:
            db (AsyncSession): orm对象
            family_id (str): Token 家族标识
            reason (str | None): 撤销或标记原因

        Returns:
            int: 已撤销的 OAuth Refresh Token 数量
        """

        result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(
                SysOAuthRefreshToken.family_id == family_id, SysOAuthRefreshToken.status.not_in(['revoked', 'expired'])
            )
            .values(status='revoked', revoked_at=TimezoneUtil.utc_now(), revoke_reason=reason)
        )
        await db.flush()

        return result.rowcount or 0

    @classmethod
    async def revoke_for_user(
        cls,
        db: AsyncSession,
        user_id: int,
        reason: str | None = None,
    ) -> int:
        """
        撤销用户的 OAuth Refresh Token

        Args:
            db (AsyncSession): orm对象
            user_id (int): 用户编号
            reason (str | None): 撤销或标记原因

        Returns:
            int: 已撤销的 OAuth Refresh Token 数量
        """

        result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(SysOAuthRefreshToken.user_id == user_id, SysOAuthRefreshToken.status.not_in(['revoked', 'expired']))
            .values(status='revoked', revoked_at=TimezoneUtil.utc_now(), revoke_reason=reason)
        )

        return result.rowcount or 0

    @classmethod
    async def revoke_for_users(
        cls,
        db: AsyncSession,
        user_ids: Sequence[int],
        reason: str | None = None,
        now: datetime | None = None,
    ) -> int:
        """
        批量撤销用户的 OAuth Refresh Token

        Args:
            db (AsyncSession): orm对象
            user_ids (Sequence[int]): 用户编号序列
            reason (str | None): 撤销或标记原因
            now (datetime | None): 当前时间

        Returns:
            int: 已撤销的 OAuth Refresh Token 数量
        """

        result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(
                SysOAuthRefreshToken.user_id.in_(user_ids),
                SysOAuthRefreshToken.status.not_in(['revoked', 'expired', 'reuse_detected']),
            )
            .values(status='revoked', revoked_at=now or TimezoneUtil.utc_now(), revoke_reason=reason)
        )
        await db.flush()

        return result.rowcount or 0

    @classmethod
    async def expire_due(cls, db: AsyncSession) -> int:
        """
        处理已到期的 OAuth Refresh Token

        Args:
            db (AsyncSession): orm对象

        Returns:
            int: 已过期的 OAuth Refresh Token 数量
        """

        result = await db.execute(
            update(SysOAuthRefreshToken)
            .where(
                SysOAuthRefreshToken.status == 'active',
                (SysOAuthRefreshToken.idle_expires_at <= TimezoneUtil.utc_now())
                | (SysOAuthRefreshToken.absolute_expires_at <= TimezoneUtil.utc_now()),
            )
            .values(status='expired')
        )

        return result.rowcount or 0
