import asyncio
import io
import json
import os
import zipfile
from pathlib import Path
from typing import Any, Literal, overload

import aiofiles
from jinja2 import Environment
from sqlalchemy.ext.asyncio import AsyncSession
from sqlglot import parse as sqlglot_parse
from sqlglot.expressions import Add, Alter, Create, Delete, Drop, Expr, Insert, Table, TruncateTable, Update

from common.constant import GenConstant
from common.vo import CrudResponseModel, PageModel
from config.database import DataSourceRegistry
from config.env import DataBaseConfig, GenConfig
from exceptions.exception import ServiceException, ServiceWarning
from module_admin.entity.vo.user_vo import CurrentUserModel
from module_generator.dao.gen_dao import GenTableColumnDao, GenTableDao
from module_generator.entity.vo.gen_vo import (
    DeleteGenTableModel,
    EditGenTableModel,
    GenDataSourceModel,
    GenTableColumnModel,
    GenTableModel,
    GenTablePageQueryModel,
)
from utils.common_util import CamelCaseUtil
from utils.gen_i18n_util import GenI18nUtil
from utils.gen_util import GenProjectLayout, GenUtils
from utils.template_util import TemplateInitializer, TemplateUtils

RenderInfo = tuple[list[str], list[str], dict[str, Any], GenTableModel]


class GenTableService:
    """代码生成业务表服务层。"""

    @classmethod
    def get_data_source_list_services(cls) -> list[GenDataSourceModel]:
        """
        获取代码生成可用的数据源列表。

        :return: 数据源选项列表
        """
        default_name = DataBaseConfig.db_default_source
        return [
            GenDataSourceModel(name=name, db_type=config.db_type, is_default=name == default_name)
            for name, config in DataBaseConfig.db_sources.items()
        ]

    @staticmethod
    def _source_name(source_name: str | None) -> str:
        """
        获取代码生成操作使用的数据源名称。

        :param source_name: 数据源名称
        :return: 指定的数据源名称或默认数据源名称
        """
        return source_name or DataBaseConfig.db_default_source

    @classmethod
    @overload
    async def get_gen_table_list_services(
        cls, query_db: AsyncSession, query_object: GenTablePageQueryModel, is_page: Literal[True]
    ) -> PageModel[dict[str, Any]]: ...

    @classmethod
    @overload
    async def get_gen_table_list_services(
        cls, query_db: AsyncSession, query_object: GenTablePageQueryModel, is_page: Literal[False] = False
    ) -> list[dict[str, Any]]: ...

    @classmethod
    async def get_gen_table_list_services(
        cls, query_db: AsyncSession, query_object: GenTablePageQueryModel, is_page: bool = False
    ) -> PageModel[dict[str, Any]] | list[dict[str, Any]]:
        """
        获取代码生成业务表列表信息service。

        :param query_db: orm对象
        :param query_object: 查询参数对象
        :param is_page: 是否开启分页
        :return: 代码生成业务列表信息对象
        """
        gen_table_list_result = await GenTableDao.get_gen_table_list(query_db, query_object, is_page)

        return gen_table_list_result

    @classmethod
    @overload
    async def get_gen_db_table_list_services(
        cls, query_db: AsyncSession, query_object: GenTablePageQueryModel, is_page: Literal[True]
    ) -> PageModel[dict[str, Any]]: ...

    @classmethod
    @overload
    async def get_gen_db_table_list_services(
        cls, query_db: AsyncSession, query_object: GenTablePageQueryModel, is_page: Literal[False] = False
    ) -> list[dict[str, Any]]: ...

    @classmethod
    async def get_gen_db_table_list_services(
        cls,
        query_db: AsyncSession,
        query_object: GenTablePageQueryModel,
        is_page: bool = False,
    ) -> PageModel[dict[str, Any]] | list[dict[str, Any]]:
        """
        获取数据库列表信息service。

        :param query_db: orm对象
        :param query_object: 查询参数对象
        :param is_page: 是否开启分页
        :return: 数据库列表信息对象
        """
        source_name = cls._source_name(query_object.data_source_name)
        source_config = DataBaseConfig.get_source(source_name)
        excluded = await GenTableDao.get_gen_table_names(query_db, source_name)
        async with DataSourceRegistry.session(source_name) as target_db:
            gen_db_table_list_result = await GenTableDao.get_gen_db_table_list(
                target_db,
                query_object,
                is_page,
                excluded_table_names=excluded,
                source_config=source_config,
            )
            return gen_db_table_list_result

    @classmethod
    async def get_gen_db_table_list_by_name_services(
        cls, query_db: AsyncSession, table_names: list[str], source_name: str | None = None
    ) -> list[GenTableModel]:
        """
        根据表名称组获取数据库列表信息service。

        :param query_db: orm对象
        :param table_names: 表名称组
        :param source_name: 数据源名称
        :return: 数据库列表信息对象
        """
        source_name = cls._source_name(source_name)
        source_config = DataBaseConfig.get_source(source_name)
        async with DataSourceRegistry.session(source_name) as target_db:
            rows = await GenTableDao.get_gen_db_table_list_by_names(target_db, table_names, source_config)
            result = [
                GenTableModel(**gen_table, data_source_name=source_name)
                for gen_table in CamelCaseUtil.transform_result(rows)
            ]
            return result

    @classmethod
    async def import_gen_table_services(
        cls,
        query_db: AsyncSession,
        gen_table_list: list[GenTableModel],
        current_user: CurrentUserModel,
    ) -> CrudResponseModel:
        """
        导入表结构service。

        :param query_db: orm对象
        :param gen_table_list: 导入表列表
        :param current_user: 当前用户信息对象
        :return: 导入结果
        :raises ServiceException: 导入表结构失败
        """
        source_name = cls._source_name(gen_table_list[0].data_source_name if gen_table_list else None)
        source_config = DataBaseConfig.get_source(source_name)
        try:
            async with DataSourceRegistry.session(source_name) as target_db:
                for table in gen_table_list:
                    table_name = GenUtils.require_metadata(table.table_name)
                    table.data_source_name = source_name
                    GenUtils.init_table(table, current_user.user.user_name)
                    add_gen_table = await GenTableDao.add_gen_table_dao(query_db, table)
                    if add_gen_table:
                        table.table_id = add_gen_table.table_id
                        gen_table_columns = await GenTableColumnDao.get_gen_db_table_columns_by_name(
                            target_db, table_name, source_config
                        )
                        for column in [
                            GenTableColumnModel(**gen_table_column)
                            for gen_table_column in CamelCaseUtil.transform_result(gen_table_columns)
                        ]:
                            GenUtils.init_column_field(column, table)
                            await GenTableColumnDao.add_gen_table_column_dao(query_db, column)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='导入成功', msg_key='common.imported')
        except Exception as e:
            await query_db.rollback()
            raise ServiceException(message=f'导入失败, {e}', msg_key='generator.importFailed', msg_params={}) from e

    @classmethod
    async def edit_gen_table_services(cls, query_db: AsyncSession, page_object: EditGenTableModel) -> CrudResponseModel:
        """
        编辑业务表信息service。

        :param query_db: orm对象
        :param page_object: 编辑业务表对象
        :return: 编辑业务表校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        :raises ServiceException: 业务表不存在
        """
        edit_gen_table = page_object.model_dump(
            exclude_unset=True,
            by_alias=True,
            exclude={'create_time', 'update_time'},
        )
        if page_object.table_id is None:
            raise ServiceException(message='业务表不存在', msg_key='generator.tableNotFound')
        gen_table_info = await cls.get_gen_table_by_id_services(query_db, page_object.table_id)
        if gen_table_info.table_id:
            try:
                # 数据源归属在导入时确定，编辑生成配置时不得隐式迁移到其他数据库。
                edit_gen_table['data_source_name'] = gen_table_info.data_source_name
                options = json.loads(getattr(gen_table_info, 'options', None) or '{}')
                options.update(edit_gen_table.get('params') or {})
                edit_gen_table['options'] = json.dumps(options)
                await GenTableDao.edit_gen_table_dao(query_db, edit_gen_table)
                for gen_table_column in page_object.columns or []:
                    gen_table_column.update_by = page_object.update_by
                    await GenTableColumnDao.edit_gen_table_column_dao(
                        query_db,
                        gen_table_column.model_dump(
                            by_alias=True,
                            exclude={'create_time', 'update_time'},
                        ),
                    )
                await query_db.commit()
                return CrudResponseModel(is_success=True, message='更新成功', msg_key='common.updated')
            except Exception as e:
                await query_db.rollback()
                raise e
        else:
            raise ServiceException(message='业务表不存在', msg_key='generator.tableNotFound')

    @classmethod
    async def delete_gen_table_services(
        cls, query_db: AsyncSession, page_object: DeleteGenTableModel
    ) -> CrudResponseModel:
        """
        删除业务表信息service。

        :param query_db: orm对象
        :param page_object: 删除业务表对象
        :return: 删除业务表校验结果
        :raises Exception: 事务失败并回滚后重新抛出原异常
        :raises ServiceException: 传入业务表id为空
        """
        if page_object.table_ids:
            table_id_list = page_object.table_ids.split(',')
            try:
                for table_id in table_id_list:
                    await GenTableDao.delete_gen_table_dao(query_db, GenTableModel(table_id=table_id))
                    await GenTableColumnDao.delete_gen_table_column_by_table_id_dao(
                        query_db, GenTableColumnModel(table_id=table_id)
                    )
                await query_db.commit()
                return CrudResponseModel(is_success=True, message='删除成功', msg_key='common.deleted')
            except Exception as e:
                await query_db.rollback()
                raise e
        else:
            raise ServiceException(message='传入业务表id为空', msg_key='generator.tableIdRequired')

    @classmethod
    async def get_gen_table_by_id_services(cls, query_db: AsyncSession, table_id: int) -> GenTableModel:
        """
        获取需要生成的业务表详细信息service。

        :param query_db: orm对象
        :param table_id: 需要生成的业务表id
        :return: 需要生成的业务表id对应的信息
        """
        gen_table = await GenTableDao.get_gen_table_by_id(query_db, table_id)
        result = await cls.set_table_from_options(GenTableModel(**CamelCaseUtil.transform_result(gen_table)))

        return result

    @classmethod
    async def get_gen_table_all_services(
        cls, query_db: AsyncSession, source_name: str | None = None
    ) -> list[GenTableModel]:
        """
        获取所有业务表信息service。

        :param query_db: orm对象
        :param source_name: 数据源名称
        :return: 所有业务表信息
        """
        gen_table_all = await GenTableDao.get_gen_table_all(query_db, source_name)
        result = [GenTableModel(**gen_table) for gen_table in CamelCaseUtil.transform_result(gen_table_all)]

        return result

    @classmethod
    async def create_table_services(
        cls, query_db: AsyncSession, sql: str, current_user: CurrentUserModel, source_name: str | None = None
    ) -> CrudResponseModel:
        """
        创建表结构service。

        :param query_db: orm对象
        :param sql: 建表语句
        :param current_user: 当前用户信息对象
        :param source_name: 数据源名称
        :return: 创建表结构结果
        :raises ServiceException: 建表语句不合法
        """
        source_name = cls._source_name(source_name)
        target_config = DataBaseConfig.get_source(source_name)
        sql_statements = []
        for statement in sqlglot_parse(sql, dialect=target_config.sqlglot_parse_dialect):
            if statement is None:
                raise ServiceException(message='建表语句不合法', msg_key='generator.invalidCreateStatement')
            sql_statements.append(statement)
        if cls.__is_valid_create_table(sql_statements):
            try:
                table_names = cls.__get_table_names(sql_statements)
                async with DataSourceRegistry.session(source_name) as target_db:
                    await GenTableDao.create_table_by_sql_dao(target_db, sql_statements, source_config=target_config)
                    await target_db.commit()
                gen_table_list = await cls.get_gen_db_table_list_by_name_services(query_db, table_names, source_name)
                await cls.import_gen_table_services(query_db, gen_table_list, current_user)

                return CrudResponseModel(is_success=True, message='创建表结构成功', msg_key='generator.tableCreated')
            except Exception as e:
                raise ServiceException(
                    message=f'创建表结构异常，详细错误信息：{e}',
                    msg_key='generator.tableCreateFailed',
                    msg_params={},
                ) from e
        else:
            raise ServiceException(message='建表语句不合法', msg_key='generator.invalidCreateStatement')

    @classmethod
    def __is_valid_create_table(cls, sql_statements: list[Expr]) -> bool:
        """
        校验sql语句是否为合法的建表语句。

        :param sql_statements: sql语句的ast列表
        :return: 校验结果
        """
        validate_create = [isinstance(sql_statement, Create) for sql_statement in sql_statements]
        validate_forbidden_keywords = [
            isinstance(
                sql_statement,
                (Add, Alter, Delete, Drop, Insert, TruncateTable, Update),
            )
            for sql_statement in sql_statements
        ]
        return not (not any(validate_create) or any(validate_forbidden_keywords))

    @classmethod
    def __get_table_names(cls, sql_statements: list[Expr]) -> list[str]:
        """
        获取sql语句中所有的建表表名。

        :param sql_statements: sql语句的ast列表
        :return: 建表表名列表
        :raises ServiceException: 建表语句缺少表名称
        """
        table_names = []
        for statement in sql_statements:
            if isinstance(statement, Create):
                table = statement.find(Table)
                if table is None:
                    raise ServiceException(message='建表语句不合法', msg_key='generator.invalidCreateStatement')
                table_names.append(table.name)
        return table_names

    @classmethod
    async def preview_code_services(cls, query_db: AsyncSession, table_id: int) -> dict[str, str]:
        """
        预览代码service。

        :param query_db: orm对象
        :param table_id: 业务表id
        :return: 预览数据列表
        """
        gen_table = GenTableModel(
            **CamelCaseUtil.transform_result(await GenTableDao.get_gen_table_by_id(query_db, table_id))
        )
        await cls.set_sub_table(query_db, gen_table)
        await cls.set_pk_column(gen_table)
        env = TemplateInitializer.init_jinja2()
        context = TemplateUtils.prepare_context(gen_table)
        template_list = TemplateUtils.get_template_list(gen_table)
        preview_code_result = await asyncio.to_thread(TemplateUtils.render_templates, env, template_list, context)
        preview_code_result.update(context['generatedI18n'].artifacts())
        return preview_code_result

    @classmethod
    async def generate_code_services(
        cls, query_db: AsyncSession, table_name: str, source_name: str | None = None
    ) -> CrudResponseModel:
        """
        生成代码至指定路径service。

        :param query_db: orm对象
        :param table_name: 业务表名称
        :param source_name: 数据源名称
        :return: 生成代码结果
        :raises ServiceWarning: 代码生成过程中需要向调用方传递业务提示
        :raises ServiceException: 渲染业务表模板失败
        """
        source_name = cls._source_name(source_name)
        env = TemplateInitializer.init_jinja2()
        render_info = await cls.__get_gen_render_info(query_db, table_name, source_name)
        try:
            output_root = cls._get_output_root(render_info[3], render_info[2]['generatedI18n'].layout)
            files = await asyncio.to_thread(cls._render_files, env, render_info)
            output_paths = {name: cls.__get_output_path(output_root, name) for name in files}
            # 全部词库解析、合并成功后才开始写入，避免无效资源造成半份产物。
            cls._merge_local_catalogs(output_root, files, render_info[2]['generatedI18n'])
            for relative_path, content in files.items():
                output_path = output_paths[relative_path]
                output_path.parent.mkdir(parents=True, exist_ok=True)
                async with aiofiles.open(output_path, 'w', encoding='utf-8') as output:
                    await output.write(content)
        except ServiceWarning:
            raise
        except Exception as e:
            raise ServiceException(
                message=f'渲染模板失败，表名：{render_info[3].table_name}，详细错误信息：{e}',
                msg_key='generator.renderFailed',
                msg_params={'table_name': str(render_info[3].table_name)},
            ) from e

        return CrudResponseModel(is_success=True, message='生成代码成功', msg_key='generator.generated')

    @classmethod
    async def batch_gen_code_services(
        cls, query_db: AsyncSession, table_names: list[str], source_name: str | None = None
    ) -> bytes:
        """
        批量生成代码service。

        :param query_db: orm对象
        :param table_names: 业务表名称组
        :param source_name: 数据源名称
        :return: 下载代码结果
        :raises ServiceException: 业务表不属于指定数据源或多个表生成到同一源码路径
        """
        source_name = cls._source_name(source_name)
        configured_table_names = await GenTableDao.get_gen_table_names(query_db, source_name)
        table_names = list(dict.fromkeys(table_names))
        invalid_table_names = [name for name in table_names if name not in configured_table_names]
        if invalid_table_names:
            raise ServiceException(
                message=f'业务表不存在或不属于数据源 {source_name}：{", ".join(invalid_table_names)}',
                msg_key='generator.tablesOutsideSource',
                msg_params={'source_name': str(source_name), 'value': str(', '.join(invalid_table_names))},
            )

        files = {}
        generators = []
        path_owners: dict[str, str] = {}
        env = TemplateInitializer.init_jinja2()
        for table_name in table_names:
            render_info = await cls.__get_gen_render_info(query_db, table_name, source_name)
            for path in render_info[1]:
                if path in path_owners:
                    owner = path_owners[path]
                    raise ServiceException(
                        message=f'表 {owner} 和 {table_name} 的生成路径重复：{path}',
                        msg_key='generator.outputPathConflict',
                        msg_params={'first': owner, 'second': table_name, 'path': path},
                    )
                path_owners[path] = table_name
            generated_files = await asyncio.to_thread(cls._render_files, env, render_info)
            generators.append(render_info[2]['generatedI18n'])
            for path, content in generated_files.items():
                files[path] = GenI18nUtil.merge_content(path, files[path], content) if path in files else content
        for generator in generators:
            generator.refresh_pending(files)

        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            for path, content in files.items():
                zip_file.writestr(path, content)

        zip_data = zip_buffer.getvalue()
        zip_buffer.close()
        return zip_data

    @classmethod
    def _render_files(cls, env: Environment, render_info: RenderInfo) -> dict[str, str]:
        """
        渲染源码后收集模板登记的独立语言资源。

        :param env: 模板环境
        :param render_info: 模板、输出路径、上下文和业务表
        :return: 生成包内相对路径及内容
        """
        rendered = TemplateUtils.render_templates(env, render_info[0], render_info[2])
        files = {
            output_file: rendered[template]
            for template, output_file in zip(render_info[0], render_info[1], strict=True)
        }
        files.update(render_info[2]['generatedI18n'].artifacts())
        if any(Path(name).is_absolute() or '..' in Path(name).parts or '\\' in name for name in files):
            GenI18nUtil.invalid_configuration()
        return files

    @staticmethod
    def __get_output_path(output_root: Path, relative_path: str) -> Path:
        """
        校验已有符号链接和生成文件始终位于独立生成目录内。

        :param output_root: 独立生成目录
        :param relative_path: 生成文件的相对路径
        :return: 已校验的输出路径
        :raises ServiceWarning: 请选择独立生成目录，不能直接覆盖应用源码目录
        :raises IsADirectoryError: 目标文件路径已被目录占用
        """
        resolved = (output_root / relative_path).resolve()
        if not resolved.is_relative_to(output_root.resolve()):
            raise ServiceWarning(
                message='请选择独立生成目录，不能直接覆盖应用源码目录',
                msg_key='generator.outputMustBeBundleRoot',
            )
        if resolved.is_dir():
            raise IsADirectoryError(str(resolved))
        return resolved

    @classmethod
    def _merge_local_catalogs(cls, root: Path, files: dict[str, str], i18n: GenI18nUtil) -> None:
        """
        合并已有词库。首次使用仓库布局时，从旧包读取同一模块的人工译文。

        :param root: 独立生成目录
        :param files: 本次将写入的文件内容
        :param i18n: 当前模块的目标框架和语言配置
        """
        for locale in i18n.locales:
            for name, legacy_name in (
                (
                    i18n.backend_catalog_path(locale),
                    f'backend/i18n/catalogs/{locale}/LC_MESSAGES/core/{i18n.namespace}.po',
                ),
                (i18n.frontend_catalog_path(locale), f'frontend/src/i18n/locales/{locale}/{i18n.namespace}.json'),
            ):
                source = cls.__get_output_path(root, name)
                if not source.exists():
                    source = cls.__get_output_path(root, legacy_name)
                    if not source.is_file():
                        continue
                    if legacy_name.startswith('frontend/'):
                        # 旧包所有框架共用 frontend/src，随包说明记录了实际生成的框架。
                        readme = cls.__get_output_path(root, f'i18n/{i18n.namespace}.README.md')
                        if not readme.is_file() or f'目标应用：{i18n.framework}/web；' not in readme.read_text(
                            encoding='utf-8'
                        ):
                            continue
                files[name] = i18n.merge_content(name, source.read_text(encoding='utf-8'), files[name])
        i18n.refresh_pending(files)

    @staticmethod
    def _get_output_root(gen_table: GenTableModel, layout: GenProjectLayout | None = None) -> Path:
        """
        保持生成路径为独立生成包根，拒绝直接覆盖已知应用源码。

        :param gen_table: 生成配置
        :param layout: 当前生成包使用的工程目录
        :return: 独立生成目录
        :raises ServiceWarning: 请选择独立生成目录，不能直接覆盖应用源码目录
        """
        root = (
            Path(os.getcwd(), GenConfig.GEN_PATH) if gen_table.gen_path in (None, '', '/') else Path(gen_table.gen_path)
        )
        resolved = root.resolve()
        layout = layout or GenProjectLayout.discover(gen_table.tpl_web_type)
        if (
            resolved == layout.backend_root.parent
            or (resolved / layout.backend_root.name / 'app.py').is_file()
            or any(
                resolved.is_relative_to((layout.frontend_root / framework / 'web').resolve())
                or (resolved / layout.frontend_src_path(framework)).with_name('package.json').is_file()
                for framework in GenUtils.WEB_FRAMEWORKS.values()
            )
        ):
            raise ServiceWarning(
                message='请选择独立生成目录，不能直接覆盖应用源码目录',
                msg_key='generator.outputMustBeBundleRoot',
            )
        return root

    @classmethod
    async def __get_gen_render_info(cls, query_db: AsyncSession, table_name: str, source_name: str) -> RenderInfo:
        """
        获取生成代码渲染模板相关信息。

        :param query_db: orm对象
        :param table_name: 业务表名称
        :param source_name: 数据源名称
        :return: 生成代码渲染模板相关信息
        :raises ServiceException: 目标表不存在或不属于选中的数据源
        """
        gen_table_info = await GenTableDao.get_gen_table_by_name(query_db, table_name, source_name)
        if gen_table_info is None:
            raise ServiceException(
                message=f'业务表不存在或不属于数据源 {source_name}：{table_name}',
                msg_key='generator.tableOutsideSource',
                msg_params={'source_name': str(source_name), 'table_name': str(table_name)},
            )
        gen_table = GenTableModel(**CamelCaseUtil.transform_result(gen_table_info))
        await cls.set_sub_table(query_db, gen_table)
        await cls.set_pk_column(gen_table)
        context = TemplateUtils.prepare_context(gen_table)
        template_list = TemplateUtils.get_template_list(gen_table)
        output_files = [
            TemplateUtils.get_file_name(template, gen_table, context['generatedI18n'].layout)
            for template in template_list
        ]

        return template_list, output_files, context, gen_table

    @classmethod
    async def sync_db_services(
        cls, query_db: AsyncSession, table_name: str, source_name: str | None = None
    ) -> CrudResponseModel:
        """
        同步数据库service。

        :param query_db: orm对象
        :param table_name: 业务表名称
        :param source_name: 数据源名称
        :return: 同步数据库结果
        :raises ServiceException: 同步数据失败，原表结构不存在
        :raises Exception: 事务失败并回滚后重新抛出原异常
        """
        source_name = cls._source_name(source_name)
        gen_table = await GenTableDao.get_gen_table_by_name(query_db, table_name, source_name)
        if gen_table is None:
            raise ServiceException(message='业务表不存在', msg_key='generator.tableNotFound')
        table = GenTableModel(**CamelCaseUtil.transform_result(gen_table))
        table_columns = table.columns or []
        table_column_map = {column.column_name: column for column in table_columns}
        source_config = DataBaseConfig.get_source(source_name)
        async with DataSourceRegistry.session(source_name) as target_db:
            query_db_table_columns = await GenTableColumnDao.get_gen_db_table_columns_by_name(
                target_db, table_name, source_config
            )
            db_table_columns = [
                GenTableColumnModel(**column) for column in CamelCaseUtil.transform_result(query_db_table_columns)
            ]
        if not db_table_columns:
            raise ServiceException('同步数据失败，原表结构不存在')
        db_table_column_names = [column.column_name for column in db_table_columns]
        try:
            for column in db_table_columns:
                GenUtils.init_column_field(column, table)
                if column.column_name in table_column_map:
                    prev_column = table_column_map[column.column_name]
                    column.column_id = prev_column.column_id
                    if column.list:
                        column.dict_type = prev_column.dict_type
                        column.query_type = prev_column.query_type
                    if (
                        prev_column.is_required != ''
                        and not column.pk
                        and (column.insert or column.edit)
                        and (column.usable_column or column.super_column)
                    ):
                        column.is_required = prev_column.is_required
                        column.html_type = prev_column.html_type
                    await GenTableColumnDao.edit_gen_table_column_dao(query_db, column.model_dump(by_alias=True))
                else:
                    await GenTableColumnDao.add_gen_table_column_dao(query_db, column)
            del_columns = [column for column in table_columns if column.column_name not in db_table_column_names]
            if del_columns:
                for column in del_columns:
                    await GenTableColumnDao.delete_gen_table_column_by_column_id_dao(query_db, column)
            await query_db.commit()
            return CrudResponseModel(is_success=True, message='同步成功', msg_key='common.synced')
        except Exception as e:
            await query_db.rollback()
            raise e

    @classmethod
    async def set_sub_table(cls, query_db: AsyncSession, gen_table: GenTableModel) -> None:
        """
        设置主子表信息。

        :param query_db: orm对象
        :param gen_table: 业务表信息
        :raises ServiceException: 关联子表未在选中数据源登记
        """
        if gen_table.sub_table_name:
            source_name = cls._source_name(gen_table.data_source_name)
            sub_table = await GenTableDao.get_gen_table_by_name(
                query_db,
                gen_table.sub_table_name,
                source_name,
            )
            if sub_table is None:
                raise ServiceException(
                    message=f'业务表不存在或不属于数据源 {source_name}：{gen_table.sub_table_name}',
                    msg_key='generator.tableOutsideSource',
                    msg_params={'source_name': source_name, 'table_name': gen_table.sub_table_name},
                )
            gen_table.sub_table = GenTableModel(**CamelCaseUtil.transform_result(sub_table))

    @classmethod
    async def set_pk_column(cls, gen_table: GenTableModel) -> None:
        """
        为主表和关联子表选择主键，未标记主键时使用已有配置或首列。

        :param gen_table: 业务表信息
        :raises ServiceException: 主子表配置不完整或没有可用的字段
        """
        tables = [gen_table]
        if gen_table.tpl_category == GenConstant.TPL_SUB:
            if gen_table.sub_table is None:
                raise ServiceException(message='关联子表的表名不能为空', msg_key='generator.childTableRequired')
            tables.append(gen_table.sub_table)
        for table in tables:
            if table.columns:
                table.pk_column = next(
                    (column for column in table.columns if column.pk), table.pk_column or table.columns[0]
                )
            elif table.pk_column is None:
                raise ServiceException(message='请先完善生成配置信息', msg_key='generator.configurationRequired')

    @classmethod
    async def set_table_from_options(cls, gen_table: GenTableModel) -> GenTableModel:
        """
        设置代码生成其他选项值。

        :param gen_table: 生成对象
        :return: 设置后的生成对象
        """
        params_obj = json.loads(gen_table.options) if gen_table.options else None
        if params_obj:
            gen_table.tree_code = params_obj.get(GenConstant.TREE_CODE)
            gen_table.tree_parent_code = params_obj.get(GenConstant.TREE_PARENT_CODE)
            gen_table.tree_name = params_obj.get(GenConstant.TREE_NAME)
            gen_table.parent_menu_id = params_obj.get(GenConstant.PARENT_MENU_ID)
            gen_table.parent_menu_name = params_obj.get(GenConstant.PARENT_MENU_NAME)
            gen_table.view = TemplateUtils.get_gen_view(params_obj)

        return gen_table

    @classmethod
    async def validate_edit(cls, edit_gen_table: EditGenTableModel) -> None:
        """
        编辑保存参数校验。

        :param edit_gen_table: 编辑业务表对象
        :raises ServiceException: 树编码字段不能为空；树父编码字段不能为空；树名称字段不能为空；关联子表的表名不能为空；子表关联的外键名不能为空
        """
        if edit_gen_table.tpl_category == GenConstant.TPL_TREE:
            params = edit_gen_table.params

            if params is None or not params.tree_code:
                raise ServiceException(message='树编码字段不能为空', msg_key='generator.treeCodeRequired')
            if not params.tree_parent_code:
                raise ServiceException(message='树父编码字段不能为空', msg_key='generator.treeParentCodeRequired')
            if not params.tree_name:
                raise ServiceException(message='树名称字段不能为空', msg_key='generator.treeNameRequired')
        if edit_gen_table.tpl_category == GenConstant.TPL_SUB:
            if not edit_gen_table.sub_table_name:
                raise ServiceException(message='关联子表的表名不能为空', msg_key='generator.childTableRequired')
            if not edit_gen_table.sub_table_fk_name:
                raise ServiceException(message='子表关联的外键名不能为空', msg_key='generator.childForeignKeyRequired')


class GenTableColumnService:
    """代码生成业务表字段服务层。"""

    @classmethod
    async def get_gen_table_column_list_by_table_id_services(
        cls, query_db: AsyncSession, table_id: int
    ) -> list[GenTableColumnModel]:
        """
        获取业务表字段列表信息service。

        :param query_db: orm对象
        :param table_id: 业务表格id
        :return: 业务表字段列表信息对象
        """
        gen_table_column_list_result = await GenTableColumnDao.get_gen_table_column_list_by_table_id(query_db, table_id)

        return [
            GenTableColumnModel(**gen_table_column)
            for gen_table_column in CamelCaseUtil.transform_result(gen_table_column_list_result)
        ]
