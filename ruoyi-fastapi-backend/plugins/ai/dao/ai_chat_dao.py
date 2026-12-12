"""
插件模块：ai chat dao。

公开接口（按定义顺序）:
    AiChatConfigDao: AI对话配置数据库操作层
        get_chat_config_detail_by_user_id: 根据用户ID获取配置
        add_chat_config_dao: 新增对话配置数据库操作
        edit_chat_config_dao: 编辑对话配置数据库操作

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from plugins.ai.entity.do.ai_chat_do import AiChatConfig
from plugins.ai.entity.vo.ai_chat_vo import AiChatConfigModel


class AiChatConfigDao:
    """AI对话配置数据库操作层"""

    @classmethod
    async def get_chat_config_detail_by_user_id(
        cls,
        db: AsyncSession,
        user_id: int,
    ) -> AiChatConfig | None:
        """
        根据用户ID获取配置

        Args:
            db (AsyncSession): orm对象
            user_id (int): 用户ID

        Returns:
            AiChatConfig | None: 配置对象
        """
        ai_chat_config = (
            (await db.execute(select(AiChatConfig).where(AiChatConfig.user_id == user_id))).scalars().first()
        )

        return ai_chat_config

    @classmethod
    async def add_chat_config_dao(
        cls,
        db: AsyncSession,
        chat_config: AiChatConfigModel,
    ) -> AiChatConfig:
        """
        新增对话配置数据库操作

        Args:
            db (AsyncSession): orm对象
            chat_config (AiChatConfigModel): 对话配置对象

        Returns:
            AiChatConfig: 配置对象
        """
        db_chat_config = AiChatConfig(
            **chat_config.model_dump(exclude_unset=True, exclude={'create_time', 'update_time'})
        )
        db.add(db_chat_config)
        await db.flush()

        return db_chat_config

    @classmethod
    async def edit_chat_config_dao(
        cls,
        db: AsyncSession,
        chat_config: dict,
    ) -> None:
        """
        编辑对话配置数据库操作

        Args:
            db (AsyncSession): orm对象
            chat_config (dict): 需要更新的对话配置字典

        Returns:
            None:
        """
        await db.execute(
            update(AiChatConfig),
            [{key: value for key, value in chat_config.items() if key not in {'create_time', 'update_time'}}],
        )
