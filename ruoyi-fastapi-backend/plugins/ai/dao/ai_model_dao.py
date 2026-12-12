"""
插件模块：ai model dao。

公开接口（按定义顺序）:
    AiModelDao: AI模型管理数据库操作层
        get_ai_model_detail_by_id: 根据AI模型id获取AI模型详细信息
        get_ai_model_list: 根据查询参数获取AI模型列表信息
        add_ai_model_dao: 新增AI模型数据库操作
        edit_ai_model_dao: 编辑AI模型数据库操作
        delete_ai_model_dao: 删除AI模型数据库操作

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Any

from sqlalchemy import ColumnElement, delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from common.vo import PageModel
from plugins.ai.entity.do.ai_model_do import AiModels
from plugins.ai.entity.vo.ai_model_vo import AiModelModel, AiModelPageQueryModel
from utils.page_util import PageUtil


class AiModelDao:
    """AI模型管理数据库操作层"""

    @classmethod
    async def get_ai_model_detail_by_id(
        cls,
        db: AsyncSession,
        model_id: int,
    ) -> AiModels | None:
        """
        根据AI模型id获取AI模型详细信息

        Args:
            db (AsyncSession): orm对象
            model_id (int): AI模型id

        Returns:
            AiModels | None: AI模型信息对象
        """
        ai_model_info = (await db.execute(select(AiModels).where(AiModels.model_id == model_id))).scalars().first()

        return ai_model_info

    @classmethod
    async def get_ai_model_list(
        cls,
        db: AsyncSession,
        query_object: AiModelPageQueryModel,
        data_scope_sql: ColumnElement,
        is_page: bool = False,
    ) -> PageModel | list[dict[str, Any]]:
        """
        根据查询参数获取AI模型列表信息

        Args:
            db (AsyncSession): orm对象
            query_object (AiModelPageQueryModel): 查询参数对象
            data_scope_sql (ColumnElement): 数据权限对应的查询sql语句
            is_page (bool): 是否开启分页

        Returns:
            PageModel | list[dict[str, Any]]: AI模型列表信息对象
        """
        query = (
            select(AiModels)
            .where(
                AiModels.model_id == query_object.model_id if query_object.model_id else True,
                AiModels.model_name.like(f'%{query_object.model_name}%') if query_object.model_name else True,
                AiModels.model_code.like(f'%{query_object.model_code}%') if query_object.model_code else True,
                AiModels.provider == query_object.provider if query_object.provider else True,
                AiModels.status == query_object.status if query_object.status else True,
                data_scope_sql,
            )
            .order_by(AiModels.model_sort)
        )
        ai_model_list: PageModel | list[dict[str, Any]] = await PageUtil.paginate(
            db, query, query_object.page_num, query_object.page_size, is_page
        )

        return ai_model_list

    @classmethod
    async def add_ai_model_dao(
        cls,
        db: AsyncSession,
        ai_model: AiModelModel,
    ) -> AiModels:
        """
        新增AI模型数据库操作

        Args:
            db (AsyncSession): orm对象
            ai_model (AiModelModel): AI模型对象

        Returns:
            AiModels: AI模型信息对象
        """
        db_model = AiModels(**ai_model.model_dump(exclude_unset=True, exclude={'create_time', 'update_time'}))
        db.add(db_model)
        await db.flush()

        return db_model

    @classmethod
    async def edit_ai_model_dao(
        cls,
        db: AsyncSession,
        ai_model: dict,
    ) -> None:
        """
        编辑AI模型数据库操作

        Args:
            db (AsyncSession): orm对象
            ai_model (dict): 需要更新的AI模型字典

        Returns:
            None:
        """
        await db.execute(
            update(AiModels),
            [{key: value for key, value in ai_model.items() if key not in {'create_time', 'update_time'}}],
        )

    @classmethod
    async def delete_ai_model_dao(
        cls,
        db: AsyncSession,
        ai_model: AiModelModel,
    ) -> None:
        """
        删除AI模型数据库操作

        Args:
            db (AsyncSession): orm对象
            ai_model (AiModelModel): AI模型对象

        Returns:
            None:
        """
        await db.execute(delete(AiModels).where(AiModels.model_id.in_([ai_model.model_id])))
