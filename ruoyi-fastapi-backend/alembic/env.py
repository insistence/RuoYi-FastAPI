"""
数据库迁移模块：env。

公开接口（按定义顺序）:
    run_migrations_offline: Run migrations in 'offline' mode.
    do_run_migrations: 使用给定数据库连接执行迁移。
    run_async_migrations: In this scenario we need to create an Engine
    run_migrations_online: Run migrations in 'online' mode.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import asyncio  # noqa: I001
import os
from collections.abc import Iterable, MutableMapping
from logging.config import fileConfig
from typing import Literal

from alembic import context
from alembic.migration import MigrationContext
from alembic.operations.ops import MigrationScript
from sqlalchemy.engine import Connection

from config.database import Base, DataSourceRegistry, build_async_sqlalchemy_database_url
from config.env import DataBaseConfig
from utils.import_util import ImportUtil


# 判断vesrions目录是否存在，如果不存在则创建
alembic_veresions_path = 'alembic/versions'
if not os.path.exists(alembic_veresions_path):
    os.makedirs(alembic_veresions_path)


# 自动查找所有模型
found_models = ImportUtil.find_models(Base)

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
alembic_config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if alembic_config.config_file_name is not None:
    fileConfig(alembic_config.config_file_name)

# add your model's MetaData object here
# for 'autogenerate' support
target_metadata = Base.metadata


def _default_source_url() -> str:
    """
    构建默认数据源的Alembic数据库连接URL

    Returns:
        str: Alembic数据库连接URL
    """
    database_url = build_async_sqlalchemy_database_url(DataBaseConfig.default_source)
    return database_url.render_as_string(hide_password=False).replace('%', '%%')


ASYNC_SQLALCHEMY_DATABASE_URL = _default_source_url()

# other values from the config, defined by the needs of env.py,
alembic_config.set_main_option('sqlalchemy.url', ASYNC_SQLALCHEMY_DATABASE_URL)


def run_migrations_offline() -> None:
    """
    Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    Returns:
        None: 无返回值。
    """
    url = alembic_config.get_main_option('sqlalchemy.url')
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={'paramstyle': 'named'},
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    """
    使用给定数据库连接执行迁移。

    Args:
        connection (Connection): 数据库连接。

    Returns:
        None: 无返回值。
    """

    def include_name(
        name: str | None,
        type_: Literal['schema', 'table', 'column', 'index', 'unique_constraint', 'foreign_key_constraint'],
        parent_names: MutableMapping[Literal['schema_name', 'table_name', 'schema_qualified_table_name'], str | None],
    ) -> bool:
        """
        判断数据库对象是否纳入迁移比较。

        Args:
            name (str | None): Name 参数。
            type_ (Literal['schema', 'table', 'column', 'index', 'unique_constraint', 'foreign_key_constraint']): Type
                参数。
            parent_names (MutableMapping[Literal['schema_name', 'table_name', 'schema_qualified_table_name'], str |
                None]): 数据库对象的上级名称信息。

        Returns:
            bool: 判断结果。
        """
        if type_ == 'table':
            return name in target_metadata.tables
        return True

    def process_revision_directives(
        context: MigrationContext,
        revision: str | Iterable[str | None] | Iterable[str],
        directives: list[MigrationScript],
    ) -> None:
        """
        检测迁移操作并跳过没有实际变更的版本。

        Args:
            context (MigrationContext): 迁移运行上下文。
            revision (str | Iterable[str | None] | Iterable[str]): 迁移版本标识。
            directives (list[MigrationScript]): 待生成的迁移操作列表。

        Returns:
            None: 无返回值。
        """
        script = directives[0]

        # 检查所有操作集是否为空
        all_empty = all(ops.is_empty() for ops in script.upgrade_ops_list)

        if all_empty:
            # 如果没有实际变更，不生成迁移文件
            directives[:] = []
            print('❎️ 未检测到模型变更，不生成迁移文件')
        else:
            print('✅️ 检测到模型变更，生成迁移文件')

    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
        compare_server_default=True,
        transaction_per_migration=True,
        include_name=include_name,
        process_revision_directives=process_revision_directives,
    )

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """
    In this scenario we need to create an Engine
    and associate a connection with the context.

    Returns:
        None: 无返回值。
    """

    connectable = DataSourceRegistry.get_async_engine(DataBaseConfig.db_default_source)

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await DataSourceRegistry.dispose_all()


def run_migrations_online() -> None:
    """
    Run migrations in 'online' mode.

    Returns:
        None: 无返回值。
    """

    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
