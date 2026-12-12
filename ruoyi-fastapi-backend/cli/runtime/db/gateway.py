"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    DatabaseInfrastructureGateway: 数据库基础设施网关。
        get_async_db_engine_factory: 获取异步数据库引擎工厂函数。
        get_sync_db_engine_factory: 获取同步数据库引擎工厂函数。
        get_sqlalchemy_text: 获取 SQLAlchemy `text` 构造函数。
        get_alembic_config_class: 获取 Alembic 配置类。
        get_alembic_script_directory_class: 获取 Alembic 脚本目录类。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from typing import Any


class DatabaseInfrastructureGateway:
    """
    数据库基础设施网关。

    该对象负责延迟加载数据库引擎、SQLAlchemy 和 Alembic 相关依赖，
    供数据库运行时 facade 与其协作对象统一复用。
    """

    @staticmethod
    def get_async_db_engine_factory() -> Any:
        """
        获取异步数据库引擎工厂函数。

        Returns:
            Any: 异步数据库引擎工厂函数
        """
        return import_module('config.database').create_async_db_engine

    @staticmethod
    def get_sync_db_engine_factory() -> Any:
        """
        获取同步数据库引擎工厂函数。

        Returns:
            Any: 同步数据库引擎工厂函数
        """
        return import_module('config.database').create_sync_db_engine

    @staticmethod
    def get_sqlalchemy_text() -> Any:
        """
        获取 SQLAlchemy `text` 构造函数。

        Returns:
            Any: SQLAlchemy `text` 函数
        """
        return import_module('sqlalchemy').text

    @staticmethod
    def get_alembic_config_class() -> Any:
        """
        获取 Alembic 配置类。

        Returns:
            Any: Alembic 配置类
        """
        return import_module('alembic.config').Config

    @staticmethod
    def get_alembic_script_directory_class() -> Any:
        """
        获取 Alembic 脚本目录类。

        Returns:
            Any: Alembic 脚本目录类
        """
        return import_module('alembic.script').ScriptDirectory
