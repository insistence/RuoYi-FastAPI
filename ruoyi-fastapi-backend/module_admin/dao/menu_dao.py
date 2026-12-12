"""
系统管理模块：menu dao。

公开接口（按定义顺序）:
    MenuDao: 菜单管理模块数据库操作层
        get_menu_detail_by_id: 根据菜单id获取菜单详细信息
        get_menu_detail_by_info: 根据菜单参数获取菜单信息
        get_menus_by_path_or_route_name: 根据路由地址或路由名称获取目录和菜单列表
        get_menu_list_for_tree: 根据角色信息获取所有在用菜单列表信息
        get_menu_list: 根据查询参数获取菜单列表信息
        add_menu_dao: 新增菜单数据库操作
        edit_menu_dao: 编辑菜单数据库操作
        update_menu_sort_dao: 批量更新菜单显示顺序
        delete_menu_dao: 删除菜单数据库操作
        has_child_by_menu_id_dao: 根据菜单id查询菜单关联子菜单的数量
        check_menu_exist_role_dao: 根据菜单id查询菜单关联角色数量

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Sequence

from sqlalchemy import and_, bindparam, delete, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from common.constant import MenuConstant
from module_admin.entity.do.menu_do import SysMenu
from module_admin.entity.do.role_do import SysRole, SysRoleMenu
from module_admin.entity.do.user_do import SysUser, SysUserRole
from module_admin.entity.vo.menu_vo import MenuModel, MenuQueryModel


class MenuDao:
    """菜单管理模块数据库操作层"""

    @classmethod
    async def get_menu_detail_by_id(
        cls,
        db: AsyncSession,
        menu_id: int,
    ) -> SysMenu | None:
        """
        根据菜单id获取菜单详细信息

        Args:
            db (AsyncSession): orm对象
            menu_id (int): 菜单id

        Returns:
            SysMenu | None: 菜单信息对象
        """
        menu_info = (await db.execute(select(SysMenu).where(SysMenu.menu_id == menu_id))).scalars().first()

        return menu_info

    @classmethod
    async def get_menu_detail_by_info(
        cls,
        db: AsyncSession,
        menu: MenuModel,
    ) -> SysMenu | None:
        """
        根据菜单参数获取菜单信息

        Args:
            db (AsyncSession): orm对象
            menu (MenuModel): 菜单参数对象

        Returns:
            SysMenu | None: 菜单信息对象
        """
        menu_info = (
            (
                await db.execute(
                    select(SysMenu).where(
                        SysMenu.parent_id == menu.parent_id if menu.parent_id else True,
                        SysMenu.menu_name == menu.menu_name if menu.menu_name else True,
                        SysMenu.menu_type == menu.menu_type if menu.menu_type else True,
                    )
                )
            )
            .scalars()
            .first()
        )

        return menu_info

    @classmethod
    async def get_menus_by_path_or_route_name(
        cls,
        db: AsyncSession,
        path: str,
        route_name: str,
    ) -> Sequence[SysMenu]:
        """
        根据路由地址或路由名称获取目录和菜单列表

        Args:
            db (AsyncSession): orm对象
            path (str): 路由地址
            route_name (str): 路由名称

        Returns:
            Sequence[SysMenu]: 匹配的目录和菜单列表
        """
        route_values = {path.lower(), route_name.lower()}
        menu_list = (
            (
                await db.execute(
                    select(SysMenu).where(
                        SysMenu.menu_type.in_([MenuConstant.TYPE_DIR, MenuConstant.TYPE_MENU]),
                        or_(
                            func.lower(SysMenu.path).in_(route_values),
                            func.lower(SysMenu.route_name).in_(route_values),
                        ),
                    )
                )
            )
            .scalars()
            .all()
        )

        return menu_list

    @classmethod
    async def get_menu_list_for_tree(
        cls,
        db: AsyncSession,
        user_id: int,
        role: list,
    ) -> Sequence[SysMenu]:
        """
        根据角色信息获取所有在用菜单列表信息

        Args:
            db (AsyncSession): orm对象
            user_id (int): 用户id
            role (list): 用户角色列表信息

        Returns:
            Sequence[SysMenu]: 菜单列表信息
        """
        role_id_list = [item.role_id for item in role]
        if 1 in role_id_list:
            menu_query_all = (
                (await db.execute(select(SysMenu).where(SysMenu.status == '0').order_by(SysMenu.order_num).distinct()))
                .scalars()
                .all()
            )
        else:
            menu_query_all = (
                (
                    await db.execute(
                        select(SysMenu)
                        .select_from(SysUser)
                        .where(SysUser.status == '0', SysUser.del_flag == '0', SysUser.user_id == user_id)
                        .join(SysUserRole, SysUser.user_id == SysUserRole.user_id, isouter=True)
                        .join(
                            SysRole,
                            and_(
                                SysUserRole.role_id == SysRole.role_id, SysRole.status == '0', SysRole.del_flag == '0'
                            ),
                            isouter=True,
                        )
                        .join(SysRoleMenu, SysRole.role_id == SysRoleMenu.role_id, isouter=True)
                        .join(SysMenu, and_(SysRoleMenu.menu_id == SysMenu.menu_id, SysMenu.status == '0'))
                        .order_by(SysMenu.order_num)
                        .distinct()
                    )
                )
                .scalars()
                .all()
            )

        return menu_query_all

    @classmethod
    async def get_menu_list(
        cls,
        db: AsyncSession,
        page_object: MenuQueryModel,
        user_id: int,
        role: list,
    ) -> Sequence[SysMenu]:
        """
        根据查询参数获取菜单列表信息

        Args:
            db (AsyncSession): orm对象
            page_object (MenuQueryModel): 不分页查询参数对象
            user_id (int): 用户id
            role (list): 用户角色列表

        Returns:
            Sequence[SysMenu]: 菜单列表信息对象
        """
        role_id_list = [item.role_id for item in role]
        if 1 in role_id_list:
            menu_query_all = (
                (
                    await db.execute(
                        select(SysMenu)
                        .where(
                            SysMenu.status == page_object.status if page_object.status else True,
                            SysMenu.menu_name.like(f'%{page_object.menu_name}%') if page_object.menu_name else True,
                        )
                        .order_by(SysMenu.order_num)
                        .distinct()
                    )
                )
                .scalars()
                .all()
            )
        else:
            menu_query_all = (
                (
                    await db.execute(
                        select(SysMenu)
                        .select_from(SysUser)
                        .where(SysUser.status == '0', SysUser.del_flag == '0', SysUser.user_id == user_id)
                        .join(SysUserRole, SysUser.user_id == SysUserRole.user_id, isouter=True)
                        .join(
                            SysRole,
                            and_(
                                SysUserRole.role_id == SysRole.role_id, SysRole.status == '0', SysRole.del_flag == '0'
                            ),
                            isouter=True,
                        )
                        .join(SysRoleMenu, SysRole.role_id == SysRoleMenu.role_id, isouter=True)
                        .join(
                            SysMenu,
                            and_(
                                SysRoleMenu.menu_id == SysMenu.menu_id,
                                SysMenu.status == page_object.status if page_object.status else True,
                                SysMenu.menu_name.like(f'%{page_object.menu_name}%') if page_object.menu_name else True,
                            ),
                        )
                        .order_by(SysMenu.order_num)
                        .distinct()
                    )
                )
                .scalars()
                .all()
            )

        return menu_query_all

    @classmethod
    async def add_menu_dao(
        cls,
        db: AsyncSession,
        menu: MenuModel,
    ) -> SysMenu:
        """
        新增菜单数据库操作

        Args:
            db (AsyncSession): orm对象
            menu (MenuModel): 菜单对象

        Returns:
            SysMenu:
        """
        db_menu = SysMenu(**menu.model_dump(exclude={'create_time', 'update_time'}))
        db.add(db_menu)
        await db.flush()

        return db_menu

    @classmethod
    async def edit_menu_dao(
        cls,
        db: AsyncSession,
        menu: dict,
    ) -> None:
        """
        编辑菜单数据库操作

        Args:
            db (AsyncSession): orm对象
            menu (dict): 需要更新的菜单字典

        Returns:
            None:
        """
        await db.execute(
            update(SysMenu),
            [{key: value for key, value in menu.items() if key not in {'create_time', 'update_time'}}],
        )

    @classmethod
    async def update_menu_sort_dao(
        cls,
        db: AsyncSession,
        menu_sort_list: list[dict[str, int]],
    ) -> None:
        """
        批量更新菜单显示顺序

        Args:
            db (AsyncSession): orm对象
            menu_sort_list (list[dict[str, int]]): 菜单ID与显示顺序列表

        Returns:
            None:
        """
        await db.execute(
            update(SysMenu.__table__)
            .where(SysMenu.menu_id == bindparam('_menu_id'))
            .values(order_num=bindparam('_order_num')),
            [{'_menu_id': item['menu_id'], '_order_num': item['order_num']} for item in menu_sort_list],
        )

    @classmethod
    async def delete_menu_dao(
        cls,
        db: AsyncSession,
        menu: MenuModel,
    ) -> None:
        """
        删除菜单数据库操作

        Args:
            db (AsyncSession): orm对象
            menu (MenuModel): 菜单对象

        Returns:
            None:
        """
        await db.execute(delete(SysMenu).where(SysMenu.menu_id.in_([menu.menu_id])))

    @classmethod
    async def has_child_by_menu_id_dao(
        cls,
        db: AsyncSession,
        menu_id: int,
    ) -> int | None:
        """
        根据菜单id查询菜单关联子菜单的数量

        Args:
            db (AsyncSession): orm对象
            menu_id (int): 菜单id

        Returns:
            int | None: 菜单关联子菜单的数量
        """
        menu_count = (
            await db.execute(select(func.count('*')).select_from(SysMenu).where(SysMenu.parent_id == menu_id))
        ).scalar()

        return menu_count

    @classmethod
    async def check_menu_exist_role_dao(
        cls,
        db: AsyncSession,
        menu_id: int,
    ) -> int | None:
        """
        根据菜单id查询菜单关联角色数量

        Args:
            db (AsyncSession): orm对象
            menu_id (int): 菜单id

        Returns:
            int | None: 菜单关联角色数量
        """
        role_count = (
            await db.execute(select(func.count('*')).select_from(SysRoleMenu).where(SysRoleMenu.menu_id == menu_id))
        ).scalar()

        return role_count
