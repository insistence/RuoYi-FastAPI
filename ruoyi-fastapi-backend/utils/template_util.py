import json
import keyword
import os
import re
from typing import Any

from jinja2 import Environment, FileSystemLoader
from pydantic.alias_generators import to_camel
from sqlglot.expressions import Literal

from common.constant import GenConstant
from common.vo import CamelModel
from config.env import DataBaseConfig
from exceptions.exception import ServiceWarning
from module_generator.entity.vo.gen_vo import GenTableColumnModel, GenTableModel
from utils.common_util import CamelCaseUtil
from utils.gen_i18n_util import GenI18nUtil
from utils.gen_util import GenProjectLayout, GenUtils
from utils.string_util import StringUtil
from utils.time_util import GenTimeUtil, TimezoneUtil


class TemplateInitializer:
    """模板引擎初始化类。"""

    @classmethod
    def init_jinja2(cls) -> Environment:
        """
        初始化 Jinja2 模板引擎。

        :return: Jinja2 环境对象
        :raises RuntimeError: Jinja2 环境初始化失败
        """
        try:
            template_dir = os.path.join(os.getcwd(), 'module_generator', 'templates')
            env = Environment(
                loader=FileSystemLoader(template_dir),
                keep_trailing_newline=True,
                trim_blocks=True,
                lstrip_blocks=True,
            )
            # 生成源码和预览时保留可读的 Unicode 标签。
            # tojson 仍会转义引号、反斜杠及 HTML 敏感字符。
            json_options = env.policies['json.dumps_kwargs']
            env.policies['json.dumps_kwargs'] = dict(json_options) if isinstance(json_options, dict) else {}
            env.policies['json.dumps_kwargs']['ensure_ascii'] = False
            env.filters.update(
                {
                    'camel_to_snake': TemplateUtils.orm_field_name,
                    'snake_to_camel': CamelCaseUtil.snake_to_camel,
                    'get_sqlalchemy_type': TemplateUtils.get_sqlalchemy_type,
                    'model_field_label': TemplateUtils.model_field_label,
                    'pydantic_alias': to_camel,
                    'python_doc_text': TemplateUtils.python_doc_text,
                    'python_literal': repr,
                    'sql_string': TemplateUtils.sql_string,
                }
            )
            return env
        except Exception as e:
            raise RuntimeError(f'初始化Jinja2模板引擎失败: {e}') from e


class TemplateUtils:
    """
    模板工具类。

    :cvar DEFAULT_PARENT_MENU_ID: 生成菜单时使用的默认上级菜单标识
    :cvar FORM_COL_SPAN_MAP: 表单列数到栅格宽度的映射
    """

    DEFAULT_PARENT_MENU_ID = '3'
    FORM_COL_SPAN_MAP = {2: '12', 3: '8'}

    @staticmethod
    def sql_string(value: str | int | dict[str, str], db_type: str) -> str:
        """
        按平台库方言输出菜单 SQL 中的字符串字面量。

        :param value: 菜单文本、路由、配置值或多语言名称
        :param db_type: 平台库使用的数据库类型
        :return: 带引号且已转义的 SQL 字符串
        """
        text = json.dumps(value, ensure_ascii=False) if isinstance(value, dict) else str(value)
        return Literal.string(text).sql(dialect='postgres' if db_type == 'postgresql' else 'mysql')

    @staticmethod
    def orm_field_name(field: str) -> str:
        """
        将前端字段转成可还原原始大小写的 ORM 属性名。

        :param field: 小驼峰字段名，可包含连续大写字母
        :return: 下划线分隔的 ORM 属性名
        """
        return re.sub(r'([A-Z])', r'_\1', field).lower()

    @staticmethod
    def has_json_fields(table: GenTableModel) -> bool:
        """
        检查主表及子表是否包含结构化 JSON 字段。

        :param table: 生成表及其子表配置
        :return: 是否需要生成 JSON 表单转换工具
        """
        return any(
            (column.python_type or '').startswith(('dict', 'list'))
            for source in (table, table.sub_table)
            if source
            for column in source.columns or []
        )

    @classmethod
    def prepare_context(cls, gen_table: GenTableModel) -> dict[str, Any]:
        """
        准备模板变量。

        :param gen_table: 生成表的配置信息
        :return: 模板上下文字典
        :raises ServiceWarning: 请先完善生成配置信息
        """
        if not gen_table.options and not gen_table.crud:
            raise ServiceWarning(message='请先完善生成配置信息', msg_key='generator.configurationRequired')
        gen_table = gen_table.model_copy(deep=True)
        for table in (gen_table, gen_table.sub_table):
            if table is None:
                continue
            for column in [*(table.columns or []), table.pk_column]:
                if column and not (column.column_comment or '').strip():
                    column.column_comment = {'create_time': '创建时间', 'update_time': '更新时间'}.get(
                        column.column_name, f'字段 {column.column_name}'
                    )
        cls.prepare_column_types(gen_table)
        class_name = GenUtils.require_metadata(gen_table.class_name)
        module_name = GenUtils.require_metadata(gen_table.module_name)
        business_name = GenUtils.require_metadata(gen_table.business_name)
        package_name = GenUtils.require_metadata(gen_table.package_name)
        tpl_category = gen_table.tpl_category
        function_name = gen_table.function_name

        source_name = gen_table.data_source_name or DataBaseConfig.db_default_source
        source_config = DataBaseConfig.get_source(source_name)
        default_source_name = DataBaseConfig.db_default_source
        context = {
            'tplCategory': tpl_category,
            'hasJsonFields': cls.has_json_fields(gen_table),
            'hasJsonQueryFields': any(
                column.query and (column.python_type or '').startswith(('dict', 'list'))
                for column in gen_table.columns or []
            ),
            'tableName': gen_table.table_name,
            'tableComment': gen_table.table_comment,
            'functionName': function_name or '【请填写功能名称】',
            'ClassName': class_name,
            'className': class_name.lower(),
            'moduleName': module_name,
            'BusinessName': business_name.capitalize(),
            'businessName': business_name,
            'basePackage': cls.get_package_prefix(package_name),
            'packageName': package_name,
            'author': gen_table.function_author,
            'colSpan': cls.get_col_span(gen_table.form_col_num),
            'datetime': TimezoneUtil.to_business_time(TimezoneUtil.utc_now()).strftime('%Y-%m-%d %H:%M:%S'),
            'pkColumn': gen_table.pk_column,
            'doImportList': cls.get_do_import_list(gen_table),
            'voImportList': cls.get_vo_import_list(gen_table),
            'permissionPrefix': cls.get_permission_prefix(module_name, business_name),
            'columns': gen_table.columns,
            'requiredColumns': [column for column in gen_table.columns or [] if column.required],
            'subRequiredColumns': [
                column
                for column in (gen_table.sub_table.columns or [])
                if column.required and not column.increment and column.column_name != gen_table.sub_table_fk_name
            ]
            if gen_table.sub and gen_table.sub_table
            else [],
            'instantFields': [
                column.python_field
                for column in gen_table.columns or []
                if column.time_kind == 'instant' and (column.insert or column.edit)
            ],
            'instantQueryFields': [
                column.python_field
                for column in gen_table.columns or []
                if column.time_kind == 'instant' and column.query and column.query_type != 'BETWEEN'
            ],
            'subInstantFields': [
                column.python_field for column in gen_table.sub_table.columns or [] if column.time_kind == 'instant'
            ]
            if gen_table.sub_table
            else [],
            'table': gen_table,
            'dicts': cls.get_dicts(gen_table),
            'exportDictTypes': sorted({col.dict_type for col in gen_table.columns or [] if col.dict_type}),
            'dbType': source_config.db_type,
            'menuDbType': DataBaseConfig.default_source.db_type,
            'dataSourceName': source_name,
            'defaultDataSourceName': default_source_name,
            'dbSessionDependency': (
                f"DBSessionDependency('{source_name}')"
                if source_name != default_source_name
                else 'DBSessionDependency()'
            ),
            'column_not_add_show': GenConstant.COLUMNNAME_NOT_ADD_SHOW,
            'column_not_edit_show': GenConstant.COLUMNNAME_NOT_EDIT_SHOW,
        }

        # 设置扩展功能、菜单、树形结构、子表的上下文
        cls.set_extensions_context(context, gen_table)
        cls.set_menu_context(context, gen_table)
        if tpl_category == GenConstant.TPL_TREE:
            cls.set_tree_context(context, gen_table)
        if tpl_category == GenConstant.TPL_SUB:
            cls.set_sub_context(context, gen_table)

        i18n = GenI18nUtil(gen_table)
        context.update(
            {
                'generatedI18n': i18n,
                'i18nNamespace': i18n.namespace,
                'i18nKey': i18n.key,
                'i18nText': i18n.text,
                'i18nFieldKey': i18n.field_key,
                'i18nBackendText': i18n.backend_text,
                'i18nBackendFieldKey': i18n.backend_field_key,
            }
        )

        return context

    @staticmethod
    def python_doc_text(text: str | None) -> str:
        """
        将元数据转义为可嵌入 Python 双引号文档字符串的文本。

        :param text: 功能名或字段说明
        :return: 保留 Unicode 的文档字符串正文
        """
        return json.dumps(text or '', ensure_ascii=False)[1:-1]

    @staticmethod
    def model_field_label(comment: str) -> str:
        """
        保留列的原始说明，并为外语标签补充中文字段标识。

        :param comment: 生成配置中的列说明
        :return: 写入数据库模型和接口模型的字段说明
        """
        return comment if re.search(r'[\u3400-\u9fff\U00020000-\U0002fa1f]', comment) else f'字段 {comment}'

    @classmethod
    def validate_field_aliases(cls, table: GenTableModel) -> None:
        """
        校验生成模型和前端使用的业务字段名。

        :param table: 生成表配置
        :raises ServiceWarning: 字段名无法用于生成模型，或在表内重复
        """
        fields: set[str] = set()
        for column in table.columns or []:
            name = column.python_field or ''
            field = cls.orm_field_name(name)
            # model_config 用于模型配置；保护前缀只有与真实成员重名时才会导致建类失败。
            model_conflict = field == 'model_config' or (
                field.startswith(('model_validate', 'model_dump')) and hasattr(CamelModel, field)
            )
            if not re.fullmatch(r'[a-z][A-Za-z0-9]*', name) or keyword.iskeyword(field) or model_conflict:
                raise ServiceWarning(
                    message=f'{table.table_name}.{column.column_name}: 无效的字段名 {name!r}',
                    msg_key='generator.invalidFieldAlias',
                    msg_params={'table': table.table_name, 'column': column.column_name, 'field': name},
                )
            if name in fields:
                raise ServiceWarning(
                    message=f'{table.table_name}: 字段名 {name!r} 重复',
                    msg_key='generator.duplicateFieldAlias',
                    msg_params={'table': table.table_name, 'field': name},
                )
            fields.add(name)

    @classmethod
    def prepare_column_types(cls, gen_table: GenTableModel) -> None:
        """
        准备主表、子表及主键的 Python 类型和时间字段语义。

        只处理模板副本，不改写数据库中保存的生成配置。

        :param gen_table: 用于渲染的生成表配置副本
        :raises ServiceWarning: 生成表的时间列不能映射为明确的时间语义
        """
        db_type = DataBaseConfig.get_source(gen_table.data_source_name).db_type
        for table in [gen_table, gen_table.sub_table]:
            if table is None:
                continue
            cls.validate_field_aliases(table)
            columns = list(table.columns or [])
            if table.pk_column is not None:
                columns.append(table.pk_column)
            for column in columns:
                try:
                    column_type = GenUtils.require_metadata(column.column_type)
                    semantics = GenTimeUtil.get_time_semantics(column_type, db_type)
                    GenTimeUtil.validate_time_control(column_type, db_type, column.html_type)
                except ServiceWarning as exc:
                    raise ServiceWarning(message=f'{table.table_name}.{column.column_name}: {exc.message}') from exc
                if column.python_type == 'dict':
                    column.python_type = 'dict[str, object]'
                elif column.python_type == 'list':
                    column.python_type = 'list[object]'
                column.vo_type = column.python_type
                if semantics:
                    column.time_kind = semantics.kind
                    column.python_type = semantics.python_type
                    column.vo_type = semantics.vo_type
                    column.html_type = semantics.control
                elif (column.python_type or '').startswith(('dict', 'list')) or column.python_type == 'bool':
                    # 结构化值和布尔值需要对应的编辑控件，表单中的复选字符串不能直接作为提交值。
                    column.html_type = GenConstant.HTML_INPUT
                elif column.html_type == GenConstant.HTML_CHECKBOX and column.python_type != 'str':
                    column.html_type = GenConstant.HTML_SELECT

    @classmethod
    def set_extensions_context(cls, context: dict[str, Any], gen_table: GenTableModel) -> None:
        """
        设置扩展功能上下文。

        :param context: 模板上下文字典
        :param gen_table: 生成表的配置信息
        """
        params_obj = json.loads(gen_table.options) if gen_table.options else None
        context['genView'] = cls.get_gen_view(params_obj)

    @classmethod
    def set_menu_context(cls, context: dict[str, Any], gen_table: GenTableModel) -> None:
        """
        设置菜单上下文。

        :param context: 模板上下文字典
        :param gen_table: 生成表的配置信息
        """
        params_obj = json.loads(gen_table.options or '{}')
        context['parentMenuId'] = cls.get_parent_menu_id(params_obj)

    @classmethod
    def set_tree_context(cls, context: dict[str, Any], gen_table: GenTableModel) -> None:
        """
        设置树形结构上下文。

        :param context: 模板上下文字典
        :param gen_table: 生成表的配置信息
        """
        params_obj = json.loads(gen_table.options or '{}')
        fields = {column.column_name: column for column in gen_table.columns or []}
        for key in (GenConstant.TREE_CODE, GenConstant.TREE_PARENT_CODE, GenConstant.TREE_NAME):
            column_name = params_obj.get(key) or ''
            column = fields.get(column_name)
            context[key] = column.python_field if column and column.python_field else cls.to_camel_case(column_name)
        parent = fields.get(params_obj.get(GenConstant.TREE_PARENT_CODE))
        context['treeRootId'] = '0' if parent and parent.python_type == 'str' else 0
        context['expandColumn'] = cls.get_expand_column(gen_table)

    @classmethod
    def set_sub_context(cls, context: dict[str, Any], gen_table: GenTableModel) -> None:
        """
        设置子表上下文。

        :param context: 模板上下文字典
        :param gen_table: 生成表的配置信息
        :raises ServiceWarning: 缺少关联子表或外键名
        """
        sub_table = gen_table.sub_table
        sub_table_name = gen_table.sub_table_name
        if sub_table is None:
            raise ServiceWarning(message='关联子表的表名不能为空', msg_key='generator.childTableRequired')
        sub_table_fk_name = gen_table.sub_table_fk_name
        if not sub_table_fk_name:
            raise ServiceWarning(message='子表关联的外键名不能为空', msg_key='generator.childForeignKeyRequired')
        sub_class_name = GenUtils.require_metadata(sub_table.class_name)
        sub_table_fk_class_name = StringUtil.convert_to_camel_case(sub_table_fk_name)
        context['subTable'] = sub_table
        context['subTableName'] = sub_table_name
        context['subTableFkName'] = sub_table_fk_name
        context['subTableFkClassName'] = sub_table_fk_class_name
        context['subTableFkclassName'] = next(
            (column.python_field for column in sub_table.columns or [] if column.column_name == sub_table_fk_name),
            cls.to_camel_case(sub_table_fk_name),
        )
        context['subClassName'] = sub_class_name
        context['subclassName'] = sub_class_name.lower()

    @classmethod
    def get_template_list(cls, gen_table: GenTableModel) -> list[str]:
        """
        获取模板列表。

        :param gen_table: 生成表的配置信息
        :return: 模板列表
        """
        tpl_category = gen_table.tpl_category
        framework = GenUtils.get_web_framework(gen_table.tpl_web_type)
        params_obj = json.loads(gen_table.options) if gen_table.options else None
        use_web_type = {'vue2': 'vue', 'vue3': 'vue/v3', 'react': 'react'}[framework]
        extension = 'tsx' if framework == 'react' else 'vue'
        templates = [
            'python/controller.py.jinja2',
            'python/dao.py.jinja2',
            'python/do.py.jinja2',
            'python/service.py.jinja2',
            'python/vo.py.jinja2',
            'sql/sql.jinja2',
            'typescript/api.ts.jinja2',
            'typescript/types.ts.jinja2',
        ]
        if cls.has_json_fields(gen_table):
            templates.append('typescript/fields.ts.jinja2')
        if tpl_category == GenConstant.TPL_CRUD:
            templates.append(f'{use_web_type}/index.{extension}.jinja2')
        elif tpl_category == GenConstant.TPL_TREE:
            templates.append(f'{use_web_type}/index-tree.{extension}.jinja2')
        elif tpl_category == GenConstant.TPL_SUB:
            templates.append(f'{use_web_type}/index.{extension}.jinja2')

        if cls.get_gen_view(params_obj):
            templates.append(f'{use_web_type}/view.{extension}.jinja2')
        return templates

    @staticmethod
    def render_templates(env: Environment, templates: list[str], context: dict[str, Any]) -> dict[str, str]:
        """
        使用同一份上下文渲染模板，并按项目规则排版 Python 产物。

        :param env: 代码生成模板环境
        :param templates: 已选择的模板名称
        :param context: 当前表的渲染上下文
        :return: 按模板名索引的生成文件内容
        """
        return GenUtils.format_generated_python({name: env.get_template(name).render(**context) for name in templates})

    @classmethod
    def get_file_name(cls, template: str, gen_table: GenTableModel, layout: GenProjectLayout | None = None) -> str:
        """
        根据模板生成文件名。

        :param template: 模板路径
        :param gen_table: 生成表的配置信息
        :param layout: 同次渲染已识别的工程目录
        :return: 模板生成文件名
        """
        package_name = GenUtils.require_metadata(gen_table.package_name)
        module_name = GenUtils.require_metadata(gen_table.module_name)
        business_name = GenUtils.require_metadata(gen_table.business_name)

        layout = layout or GenProjectLayout.discover(gen_table.tpl_web_type)
        frontend_path = layout.frontend_src_path(GenUtils.get_web_framework(gen_table.tpl_web_type))
        python_path = f'{layout.backend_root.name}/{package_name.replace(".", "/")}'

        module = template.rsplit('/', 1)[-1].removesuffix('.py.jinja2')
        if module in {'controller', 'dao', 'do', 'service', 'vo'}:
            directory = f'entity/{module}' if module in {'do', 'vo'} else module
            return f'{python_path}/{directory}/{business_name}_{module}.py'
        if 'sql.jinja2' in template:
            return f'{layout.backend_root.name}/sql/{business_name}_menu.sql'
        if template == 'typescript/fields.ts.jinja2':
            return f'{frontend_path}/views/{module_name}/{business_name}/fields.ts'
        if 'types.ts.jinja2' in template:
            return f'{frontend_path}/types/api/{module_name}/{business_name}.types.ts'
        if 'api.ts.jinja2' in template:
            return f'{frontend_path}/api/{module_name}/{business_name}.ts'
        for extension in ('vue', 'tsx'):
            if f'index.{extension}.jinja2' in template or f'index-tree.{extension}.jinja2' in template:
                return f'{frontend_path}/views/{module_name}/{business_name}/index.{extension}'
            if f'view.{extension}.jinja2' in template:
                return f'{frontend_path}/views/{module_name}/{business_name}/view.{extension}'
        return ''

    @classmethod
    def get_package_prefix(cls, package_name: str) -> str:
        """
        获取包前缀。

        :param package_name: 包名
        :return: 包前缀
        """
        return package_name.rpartition('.')[0]

    @classmethod
    def get_vo_import_list(cls, gen_table: GenTableModel) -> list[str]:
        """
        获取vo模板导入包列表。

        :param gen_table: 生成表的配置信息
        :return: 导入包列表
        """
        import_list = set()
        db_type = DataBaseConfig.get_source(gen_table.data_source_name).db_type
        for table in [gen_table, gen_table.sub_table]:
            if table is None:
                continue
            for column in table.columns or []:
                semantics = GenTimeUtil.get_time_semantics(GenUtils.require_metadata(column.column_type), db_type)
                if semantics:
                    import_list.add(f'from common.types import {semantics.vo_type}')
                    if table is gen_table and column.query_type == 'BETWEEN' and semantics.kind == 'instant':
                        import_list.add('from common.types import BusinessDate')
                elif column.python_type == 'timedelta':
                    import_list.add('from datetime import timedelta')
                elif column.python_type == GenConstant.TYPE_DECIMAL:
                    import_list.add('from decimal import Decimal')
        return cls.merge_same_imports(sorted(import_list), 'from common.types import')

    @classmethod
    def get_do_import_list(cls, gen_table: GenTableModel) -> list[str]:
        """
        根据实际ORM列类型构建生成模型的导入列表。

        :param gen_table: 生成表配置信息
        :return: 已合并同源导入的语句列表
        """
        import_list = {'from sqlalchemy import ForeignKey'} if gen_table.sub else set()
        for table in filter(None, (gen_table, gen_table.sub_table)):
            for column in table.columns or []:
                sqlalchemy_type = cls.get_sqlalchemy_type(
                    GenUtils.require_metadata(column.column_type), gen_table.data_source_name
                )
                if sqlalchemy_type == 'DbUtcDateTime' and column.column_name in {'create_time', 'update_time'}:
                    if column.python_field == CamelCaseUtil.snake_to_camel(column.column_name):
                        continue
                    import_list.add('from utils.time_util import TimezoneUtil')
                if column.python_type in [*GenConstant.TYPE_DATE, 'timedelta']:
                    import_list.add(f'from datetime import {column.python_type}')
                elif column.python_type == GenConstant.TYPE_DECIMAL:
                    import_list.add('from decimal import Decimal')
                if sqlalchemy_type == 'DbUtcDateTime':
                    import_list.add('from common.types import DbUtcDateTime')
                elif sqlalchemy_type == 'Geometry':
                    import_list.add('from geoalchemy2 import Geometry')
                elif sqlalchemy_type.startswith('TIME('):
                    dialect = DataBaseConfig.get_source(gen_table.data_source_name).db_type
                    import_list.add(f'from sqlalchemy.dialects.{dialect} import TIME')
                elif sqlalchemy_type.split('(', 1)[0] in {'JSONB', 'INET', 'CIDR', 'MACADDR'}:
                    import_list.add(f'from sqlalchemy.dialects.postgresql import {sqlalchemy_type}')
                else:
                    import_list.add(f'from sqlalchemy import {sqlalchemy_type.split("(", 1)[0]}')
        imports = sorted(import_list)
        for prefix in ('from datetime import', 'from sqlalchemy import', 'from sqlalchemy.dialects.postgresql import'):
            imports = cls.merge_same_imports(imports, prefix)
        return sorted(imports)

    @classmethod
    def get_db_type(cls, column_type: str) -> str:
        """
        获取规范化的数据库列类型。

        :param column_type: 数据库列类型
        :return: 保留时区限定的规范化类型名称
        """
        return GenTimeUtil.normalize_db_type(column_type)

    @classmethod
    def merge_same_imports(cls, imports: list[str], import_start: str) -> list[str]:
        """
        合并相同的导入语句。

        :param imports: 导入语句列表
        :param import_start: 导入语句的起始字符串
        :return: 合并后的导入语句列表
        """
        merged_imports = []
        _imports = []
        for import_stmt in imports:
            if import_stmt.startswith(import_start):
                imported_items = import_stmt.split('import')[1].strip()
                _imports.extend(imported_items.split(', '))
            else:
                merged_imports.append(import_stmt)

        if _imports:
            _imports.sort(key=lambda name: (not name.isupper(), name.lower()))
            merged_imports.append(f'{import_start} {", ".join(_imports)}')

        return merged_imports

    @classmethod
    def get_dicts(cls, gen_table: GenTableModel) -> str:
        """
        获取字典列表。

        :param gen_table: 生成表的配置信息
        :return: 字典列表
        """
        columns = gen_table.columns or []
        dicts: set[str] = set()
        cls.add_dicts(dicts, columns)
        if gen_table.sub_table is not None:
            cls.add_dicts(dicts, gen_table.sub_table.columns or [])
        return ', '.join(sorted(dicts))

    @classmethod
    def add_dicts(cls, dicts: set[str], columns: list[GenTableColumnModel]) -> None:
        """
        添加字典列表。

        :param dicts: 字典列表
        :param columns: 字段列表
        """
        for column in columns:
            if (
                not column.super_column
                and column.dict_type
                and StringUtil.equals_any_ignore_case(
                    column.html_type, [GenConstant.HTML_SELECT, GenConstant.HTML_RADIO, GenConstant.HTML_CHECKBOX]
                )
            ):
                dicts.add(f"'{column.dict_type}'")

    @classmethod
    def get_permission_prefix(cls, module_name: str, business_name: str) -> str:
        """
        获取权限前缀。

        :param module_name: 模块名
        :param business_name: 业务名
        :return: 权限前缀
        """
        return f'{module_name}:{business_name}'

    @classmethod
    def get_col_span(cls, form_col_num: int | None) -> str:
        """
        根据表单列数获取栅格跨度。

        :param form_col_num: 表单列数
        :return: 栅格跨度
        """
        return cls.FORM_COL_SPAN_MAP.get(form_col_num, '24')

    @classmethod
    def get_parent_menu_id(cls, params_obj: dict[str, Any]) -> int | str:
        """
        获取上级菜单ID。

        :param params_obj: 菜单参数字典
        :return: 上级菜单ID
        """
        parent_id = params_obj.get(GenConstant.PARENT_MENU_ID)
        if isinstance(parent_id, (int, str)) and not isinstance(parent_id, bool) and parent_id != '':
            return parent_id
        return cls.DEFAULT_PARENT_MENU_ID

    @classmethod
    def get_gen_view(cls, params_obj: dict[str, Any] | None) -> bool:
        """
        获取是否生成详情页。

        :param params_obj: 生成选项
        :return: 是否生成详情页
        """
        if not params_obj or GenConstant.GEN_VIEW not in params_obj:
            return False
        value = params_obj[GenConstant.GEN_VIEW]
        if isinstance(value, bool):
            return value
        if isinstance(value, (int, float)):
            return value == 1
        return str(value).lower() in {'1', 'true', 'yes', 'y'}

    @classmethod
    def get_tree_code(cls, params_obj: dict[str, Any]) -> str:
        """
        获取树编码。

        :param params_obj: 菜单参数字典
        :return: 树编码
        """
        if value := params_obj.get(GenConstant.TREE_CODE):
            return cls.to_camel_case(value)
        return ''

    @classmethod
    def get_tree_parent_code(cls, params_obj: dict[str, Any]) -> str:
        """
        获取树父编码。

        :param params_obj: 菜单参数字典
        :return: 树父编码
        """
        if value := params_obj.get(GenConstant.TREE_PARENT_CODE):
            return cls.to_camel_case(value)
        return ''

    @classmethod
    def get_tree_name(cls, params_obj: dict[str, Any]) -> str:
        """
        获取树名称。

        :param params_obj: 菜单参数字典
        :return: 树名称
        """
        if value := params_obj.get(GenConstant.TREE_NAME):
            return cls.to_camel_case(value)
        return ''

    @classmethod
    def get_expand_column(cls, gen_table: GenTableModel) -> int:
        """
        获取展开列。

        :param gen_table: 生成表的配置信息
        :return: 展开列
        """
        params_obj = json.loads(gen_table.options or '{}')
        tree_name = params_obj.get(GenConstant.TREE_NAME)
        num = 0
        for column in gen_table.columns or []:
            if column.list:
                num += 1
                if column.column_name == tree_name:
                    break
        return num

    @classmethod
    def to_camel_case(cls, text: str) -> str:
        """
        将字符串转换为驼峰命名。

        :param text: 待转换的字符串
        :return: 转换后的驼峰命名字符串
        """
        parts = text.split('_')
        return parts[0] + ''.join(word.capitalize() for word in parts[1:])

    @classmethod
    def get_sqlalchemy_type(cls, column_type: str, source_name: str | None = None) -> str:
        """
        获取SQLAlchemy类型。

        :param column_type: 列类型
        :param source_name: 数据源名称
        :return: SQLAlchemy类型
        """
        source_config = DataBaseConfig.get_source(source_name)
        normalized = column_type.lower().strip()
        base = GenTimeUtil.normalize_db_type(normalized)
        semantics = GenTimeUtil.get_time_semantics(column_type, source_config.db_type)
        if semantics:
            precision = re.search(r'\((\d+)\)', normalized)
            if semantics.kind == 'time' and precision:
                keyword = 'fsp' if source_config.db_type == 'mysql' else 'precision'
                return f'TIME({keyword}={precision.group(1)})'
            return semantics.sqlalchemy_type
        type_mapping = GenConstant.DB_TO_SQLALCHEMY_TYPE_MAPPING[source_config.db_type]
        sqlalchemy_type = StringUtil.get_mapping_value_by_key_ignore_case(type_mapping, base) or 'String'
        if sqlalchemy_type in {'String', 'CHAR', 'Numeric', 'DECIMAL'} and (
            precision := re.search(r'\(([^)]*)\)', normalized)
        ):
            return f'{sqlalchemy_type}({precision[1]})'
        return sqlalchemy_type
