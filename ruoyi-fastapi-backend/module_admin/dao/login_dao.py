"""
系统管理模块：login dao。

公开接口（按定义顺序）:
    login_by_account: 根据用户名查询用户信息

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from sqlalchemy import Row, and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from module_admin.entity.do.dept_do import SysDept
from module_admin.entity.do.user_do import SysUser


async def login_by_account(db: AsyncSession, user_name: str) -> Row[tuple[SysUser, SysDept]] | None:
    """
    根据用户名查询用户信息

    Args:
        db (AsyncSession): orm对象
        user_name (str): 用户名

    Returns:
        Row[tuple[SysUser, SysDept]] | None: 用户对象
    """
    user = (
        await db.execute(
            select(SysUser, SysDept)
            .where(SysUser.user_name == user_name, SysUser.del_flag == '0')
            .join(
                SysDept,
                and_(SysUser.dept_id == SysDept.dept_id, SysDept.status == '0', SysDept.del_flag == '0'),
                isouter=True,
            )
            .distinct()
        )
    ).first()

    return user
