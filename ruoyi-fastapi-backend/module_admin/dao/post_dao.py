"""
系统管理模块：post dao。

公开接口（按定义顺序）:
    PostDao: 岗位管理模块数据库操作层
        get_post_by_id: 根据岗位id获取在用岗位详细信息
        get_post_detail_by_id: 根据岗位id获取岗位详细信息
        get_post_detail_by_info: 根据岗位参数获取岗位信息
        get_post_list: 根据查询参数获取岗位列表信息
        add_post_dao: 新增岗位数据库操作
        edit_post_dao: 编辑岗位数据库操作
        delete_post_dao: 删除岗位数据库操作
        count_user_post_dao: 根据岗位id查询岗位关联的用户数量

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Any

from sqlalchemy import delete, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from common.vo import PageModel
from module_admin.entity.do.post_do import SysPost
from module_admin.entity.do.user_do import SysUserPost
from module_admin.entity.vo.post_vo import PostModel, PostPageQueryModel
from utils.page_util import PageUtil


class PostDao:
    """岗位管理模块数据库操作层"""

    @classmethod
    async def get_post_by_id(
        cls,
        db: AsyncSession,
        post_id: int,
    ) -> SysPost | None:
        """
        根据岗位id获取在用岗位详细信息

        Args:
            db (AsyncSession): orm对象
            post_id (int): 岗位id

        Returns:
            SysPost | None: 在用岗位信息对象
        """
        post_info = (
            (await db.execute(select(SysPost).where(SysPost.post_id == post_id, SysPost.status == '0')))
            .scalars()
            .first()
        )

        return post_info

    @classmethod
    async def get_post_detail_by_id(
        cls,
        db: AsyncSession,
        post_id: int,
    ) -> SysPost | None:
        """
        根据岗位id获取岗位详细信息

        Args:
            db (AsyncSession): orm对象
            post_id (int): 岗位id

        Returns:
            SysPost | None: 岗位信息对象
        """
        post_info = (await db.execute(select(SysPost).where(SysPost.post_id == post_id))).scalars().first()

        return post_info

    @classmethod
    async def get_post_detail_by_info(
        cls,
        db: AsyncSession,
        post: PostModel,
    ) -> SysPost | None:
        """
        根据岗位参数获取岗位信息

        Args:
            db (AsyncSession): orm对象
            post (PostModel): 岗位参数对象

        Returns:
            SysPost | None: 岗位信息对象
        """
        post_info = (
            (
                await db.execute(
                    select(SysPost).where(
                        SysPost.post_name == post.post_name if post.post_name else True,
                        SysPost.post_code == post.post_code if post.post_code else True,
                        SysPost.post_sort == post.post_sort if post.post_sort else True,
                    )
                )
            )
            .scalars()
            .first()
        )

        return post_info

    @classmethod
    async def get_post_list(
        cls,
        db: AsyncSession,
        query_object: PostPageQueryModel,
        is_page: bool = False,
    ) -> PageModel | list[dict[str, Any]]:
        """
        根据查询参数获取岗位列表信息

        Args:
            db (AsyncSession): orm对象
            query_object (PostPageQueryModel): 查询参数对象
            is_page (bool): 是否开启分页

        Returns:
            PageModel | list[dict[str, Any]]: 岗位列表信息对象
        """
        query = (
            select(SysPost)
            .where(
                SysPost.post_code.like(f'%{query_object.post_code}%') if query_object.post_code else True,
                SysPost.post_name.like(f'%{query_object.post_name}%') if query_object.post_name else True,
                SysPost.status == query_object.status if query_object.status else True,
            )
            .order_by(SysPost.post_sort)
            .distinct()
        )
        post_list: PageModel | list[dict[str, Any]] = await PageUtil.paginate(
            db, query, query_object.page_num, query_object.page_size, is_page
        )

        return post_list

    @classmethod
    async def add_post_dao(
        cls,
        db: AsyncSession,
        post: PostModel,
    ) -> SysPost:
        """
        新增岗位数据库操作

        Args:
            db (AsyncSession): orm对象
            post (PostModel): 岗位对象

        Returns:
            SysPost:
        """
        db_post = SysPost(**post.model_dump(exclude={'create_time', 'update_time'}))
        db.add(db_post)
        await db.flush()

        return db_post

    @classmethod
    async def edit_post_dao(
        cls,
        db: AsyncSession,
        post: dict,
    ) -> None:
        """
        编辑岗位数据库操作

        Args:
            db (AsyncSession): orm对象
            post (dict): 需要更新的岗位字典

        Returns:
            None:
        """
        await db.execute(
            update(SysPost),
            [{key: value for key, value in post.items() if key not in {'create_time', 'update_time'}}],
        )

    @classmethod
    async def delete_post_dao(
        cls,
        db: AsyncSession,
        post: PostModel,
    ) -> None:
        """
        删除岗位数据库操作

        Args:
            db (AsyncSession): orm对象
            post (PostModel): 岗位对象

        Returns:
            None:
        """
        await db.execute(delete(SysPost).where(SysPost.post_id.in_([post.post_id])))

    @classmethod
    async def count_user_post_dao(
        cls,
        db: AsyncSession,
        post_id: int,
    ) -> int | None:
        """
        根据岗位id查询岗位关联的用户数量

        Args:
            db (AsyncSession): orm对象
            post_id (int): 岗位id

        Returns:
            int | None: 岗位关联的用户数量
        """
        user_post_count = (
            await db.execute(select(func.count('*')).select_from(SysUserPost).where(SysUserPost.post_id == post_id))
        ).scalar()

        return user_post_count
