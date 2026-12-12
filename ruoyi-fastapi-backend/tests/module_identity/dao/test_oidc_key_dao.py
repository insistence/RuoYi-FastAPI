"""
自动化测试：oidc key dao。

公开接口（按定义顺序）:
    test_activate_serializes_by_algorithm_when_no_active_key_exists: 验证无 Active Key
        时先执行算法范围写锁，再激活唯一目标。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from datetime import datetime, timezone
from typing import Any

import pytest
from sqlalchemy import event, select
from sqlalchemy.ext.asyncio import AsyncSession

from module_identity.dao.oidc_key_dao import OidcKeyDao
from module_identity.entity.do.oidc_key_do import SysOidcSigningKey


def _key(kid: str, status: str = 'pending') -> SysOidcSigningKey:
    """
    构造带引用私钥材料的测试密钥。

    Args:
        kid (str): 密钥标识。
        status (str): 目标状态。

    Returns:
        SysOidcSigningKey: 处理结果。
    """
    now = datetime.now(timezone.utc)
    return SysOidcSigningKey(
        kid=kid,
        alg='RS256',
        public_jwk={'kty': 'RSA', 'kid': kid},
        private_key_ref=f'kms://{kid}',
        status=status,
        publish_at=now,
        create_by='test',
    )


@pytest.mark.asyncio
async def test_activate_serializes_by_algorithm_when_no_active_key_exists(data_session: AsyncSession) -> None:
    """
    验证无 Active Key 时先执行算法范围写锁，再激活唯一目标。

    Args:
        data_session (AsyncSession): 数据源会话。

    Returns:
        None: 无返回值。
    """
    data_session.add_all([_key('pending-a'), _key('pending-b')])
    await data_session.flush()
    statements: list[str] = []

    def capture(
        _connection: Any,
        _cursor: Any,
        statement: str,
        _parameters: Any,
        _context: Any,
        _executemany: bool,
    ) -> None:
        """
        Capture.

        Args:
            _connection (Any): Connection 参数。
            _cursor (Any): Cursor 参数。
            statement (str): 待执行的数据库语句。
            _parameters (Any): Parameters 参数。
            _context (Any): Context 参数。
            _executemany (bool): Executemany 参数。

        Returns:
            None: 无返回值。
        """
        if statement.lstrip().upper().startswith(('UPDATE', 'SELECT')):
            statements.append(statement.upper())

    event.listen(data_session.bind.sync_engine, 'before_cursor_execute', capture)
    try:
        assert await OidcKeyDao.activate(data_session, 'pending-a', 'RS256')
        await data_session.flush()
    finally:
        event.remove(data_session.bind.sync_engine, 'before_cursor_execute', capture)

    rows = (await data_session.execute(select(SysOidcSigningKey))).scalars().all()
    assert [row.status for row in rows].count('active') == 1
    assert statements and statements[0].startswith('SELECT SYS_OIDC_SIGNING_KEY')
    assert 'WHERE SYS_OIDC_SIGNING_KEY.ALG' in statements[0]
