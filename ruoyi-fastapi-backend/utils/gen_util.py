import os
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from tempfile import TemporaryDirectory

from common.constant import GenConstant
from config.env import DataBaseConfig, GenConfig
from exceptions.exception import ServiceWarning
from module_generator.entity.vo.gen_vo import GenTableColumnModel, GenTableModel
from utils.string_util import StringUtil
from utils.time_util import GenTimeUtil


@dataclass(frozen=True)
class GenProjectLayout:
    """
    一次生成使用的工程目录，用于定位源码和计算包内相对路径。

    :ivar backend_root: 后端工程根目录
    :ivar frontend_root: 包含各框架 Web 工程的前端聚合目录
    """

    backend_root: Path
    frontend_root: Path

    @classmethod
    def discover(cls, tpl_web_type: str | None = None) -> 'GenProjectLayout':
        """
        从后端源码位置及同级 Web 工程清单识别目录，支持显式指定独立部署的工程位置。

        :param tpl_web_type: 当前生成表的前端模板类型
        :return: 本次使用的工程目录
        :raises ServiceWarning: 多个前端工程均符合所选模板，或配置的工程没有目录名
        """
        backend = Path(os.getenv('RUOYI_BACKEND_ROOT') or Path(__file__).resolve().parents[1]).expanduser().resolve()
        framework = GenUtils.get_web_framework(tpl_web_type)
        configured = os.getenv('RUOYI_FRONTEND_ROOT')
        if configured:
            frontend = Path(configured).expanduser().resolve()
            if frontend.name == 'web' and frontend.parent.name in GenUtils.WEB_FRAMEWORKS.values():
                frontend = frontend.parents[1]
        else:
            # 仅匹配同级工程里已知的 Web 清单，不递归扫描仓库或构建目录。
            parent = backend.parent
            candidates = {
                manifest.parents[2]
                for target in GenUtils.WEB_FRAMEWORKS.values()
                for manifest in parent.glob(f'*/{target}/web/package.json')
                if manifest.is_file() and manifest.parents[2] != backend
            }
            matching = {root for root in candidates if (root / framework / 'web/package.json').is_file()}
            candidates = matching or candidates
            if len(candidates) > 1:
                raise ServiceWarning(
                    message='发现多个匹配的前端工程，请通过 RUOYI_FRONTEND_ROOT 指定目标目录',
                    msg_key='generator.ambiguousFrontendRoot',
                )
            frontend = next(iter(candidates), parent / 'frontend')
        if not backend.name or not frontend.name:
            raise ServiceWarning(message='工程根目录需要有效的目录名', msg_key='generator.projectDirectoryRequired')
        return cls(backend, frontend)

    def frontend_src_path(self, framework: str) -> str:
        """
        获取目标 Web 源码在生成包中的相对路径。

        :param framework: 目标 Web 框架目录名
        :return: 以正斜杠分隔的源码相对路径
        """
        parent = self.backend_root.parent
        directory = (
            self.frontend_root.relative_to(parent)
            if parent != parent.parent and self.frontend_root.is_relative_to(parent)
            else Path(self.frontend_root.name)
        )
        return (directory / framework / 'web' / 'src').as_posix()


class GenUtils:
    """
    代码生成器工具类。

    :cvar TEXTAREA_COLUMN_LENGTH: 选择多行输入框时使用的列长度阈值
    :cvar WEB_FRAMEWORKS: 前端模板类型对应的仓库框架目录名
    """

    TEXTAREA_COLUMN_LENGTH = 500
    WEB_FRAMEWORKS = {'element-ui': 'vue2', 'element-plus': 'vue3', 'react-antd': 'react'}

    @classmethod
    def get_web_framework(cls, tpl_web_type: str | None) -> str:
        """
        根据生成配置定位目标 Web 框架，沿用旧配置的 Vue2 默认模板。

        :param tpl_web_type: 生成表保存的前端模板类型
        :return: 仓库使用的框架目录名
        """
        return cls.WEB_FRAMEWORKS.get(tpl_web_type or '', 'vue2')

    @staticmethod
    def format_generated_python(files: dict[str, str]) -> dict[str, str]:
        """
        使用后端 Ruff 配置批量排版一组生成文件中的 Python 源码。

        :param files: 以模板名或输出路径为键的生成内容
        :return: 保持原有文件顺序的排版结果
        """
        names = [name for name, source in files.items() if name.endswith(('.py', '.py.jinja2')) and source]
        if not names:
            return files
        formatted = files.copy()
        config = Path(__file__).resolve().parents[1] / 'ruff.toml'
        with TemporaryDirectory() as directory:
            # 仅使用内部编号创建临时文件，生成配置中的路径不参与磁盘寻址。
            paths = [Path(directory) / f'{index}.py' for index in range(len(names))]
            for name, path in zip(names, paths, strict=True):
                path.write_text(files[name], encoding='utf-8')
            subprocess.run(
                [sys.executable, '-m', 'ruff', 'format', '--no-cache', '--config', str(config), *paths],
                check=True,
                cwd=directory,
                stdout=subprocess.DEVNULL,
            )
            for name, path in zip(names, paths, strict=True):
                formatted[name] = path.read_text(encoding='utf-8')
        return formatted

    @staticmethod
    def require_metadata(value: str | None) -> str:
        """
        获取代码生成所需的非空元数据。

        :param value: 表、字段或生成配置中的元数据值
        :return: 已填写的元数据值
        :raises ServiceWarning: 缺少生成所需的元数据
        """
        if not value:
            raise ServiceWarning(message='请先完善生成配置信息', msg_key='generator.configurationRequired')
        return value

    @classmethod
    def init_table(cls, gen_table: GenTableModel, oper_name: str) -> None:
        """
        初始化表信息。

        :param gen_table: 业务表对象
        :param oper_name: 操作人
        """
        table_name = cls.require_metadata(gen_table.table_name)
        gen_table.class_name = cls.convert_class_name(table_name)
        gen_table.package_name = GenConfig.package_name
        gen_table.module_name = cls.get_module_name(GenConfig.package_name)
        gen_table.business_name = cls.get_business_name(table_name)
        gen_table.function_name = cls.replace_text(gen_table.table_comment or '')
        gen_table.function_author = GenConfig.author
        gen_table.create_by = oper_name
        gen_table.update_by = oper_name

    @classmethod
    def init_column_field(cls, column: GenTableColumnModel, table: GenTableModel) -> None:
        """
        初始化列属性字段。

        :param column: 业务表字段对象
        :param table: 业务表对象
        """
        column_type = cls.require_metadata(column.column_type)
        data_type = cls.get_db_type(column_type).lower()
        source_config = DataBaseConfig.get_source(table.data_source_name)
        db_type = source_config.db_type
        python_mapping = GenConstant.DB_TO_PYTHON_TYPE_MAPPING[db_type]
        string_types = GenConstant.COLUMNTYPE_STR[db_type]
        text_types = GenConstant.COLUMNTYPE_TEXT[db_type]
        time_types = GenConstant.COLUMNTYPE_TIME[db_type]
        number_types = GenConstant.COLUMNTYPE_NUMBER[db_type]
        column_name = cls.require_metadata(column.column_name)
        column.table_id = table.table_id
        column.create_by = table.create_by
        # 设置Python字段名
        column.python_field = cls.to_camel_case(column_name)
        # 设置默认类型
        column.python_type = StringUtil.get_mapping_value_by_key_ignore_case(python_mapping, data_type) or 'str'
        column.query_type = GenConstant.QUERY_EQ

        if data_type in string_types or data_type in text_types:
            # 字符串达到长度阈值时使用文本域
            column_length = cls.get_column_length(column_type)
            html_type = (
                GenConstant.HTML_TEXTAREA
                if column_length >= cls.TEXTAREA_COLUMN_LENGTH or data_type in text_types
                else GenConstant.HTML_INPUT
            )
            column.html_type = html_type
        elif data_type in time_types:
            column.html_type = (
                'date' if data_type == 'date' else 'time' if column.python_type == 'time' else GenConstant.HTML_DATETIME
            )
            # MySQL TIME也可表示时长，需要在生成配置中明确确认字段语义。
            column.html_type = (
                GenConstant.HTML_INPUT if db_type == 'mysql' and data_type == 'time' else column.html_type
            )
        elif data_type in number_types:
            column.html_type = GenConstant.HTML_INPUT

        # 插入字段（默认所有字段都需要插入）
        column.is_insert = GenConstant.REQUIRE

        # 编辑字段
        if not cls.arrays_contains(GenConstant.COLUMNNAME_NOT_EDIT, column_name) and not column.pk:
            column.is_edit = GenConstant.REQUIRE
        # 列表字段
        if not cls.arrays_contains(GenConstant.COLUMNNAME_NOT_LIST, column_name) and not column.pk:
            column.is_list = GenConstant.REQUIRE
        # 查询字段
        if not cls.arrays_contains(GenConstant.COLUMNNAME_NOT_QUERY, column_name) and not column.pk:
            column.is_query = GenConstant.REQUIRE

        # 查询字段类型
        if column_name.lower().endswith('name'):
            column.query_type = GenConstant.QUERY_LIKE
        # 状态字段设置单选框
        if column_name.lower().endswith('status'):
            column.html_type = GenConstant.HTML_RADIO
        # 类型&性别字段设置下拉框
        elif column_name.lower().endswith('type') or column_name.lower().endswith('sex'):
            column.html_type = GenConstant.HTML_SELECT
        # 图片字段设置图片上传控件
        elif column_name.lower().endswith('image'):
            column.html_type = GenConstant.HTML_IMAGE_UPLOAD
        # 文件字段设置文件上传控件
        elif column_name.lower().endswith('file'):
            column.html_type = GenConstant.HTML_FILE_UPLOAD
        # 内容字段设置富文本控件
        elif column_name.lower().endswith('content'):
            column.html_type = GenConstant.HTML_EDITOR

        column.create_by = table.create_by
        column.update_by = table.update_by

    @classmethod
    def arrays_contains(cls, arr: list[str], target_value: str) -> bool:
        """
        校验数组是否包含指定值。

        :param arr: 数组
        :param target_value: 需要校验的值
        :return: 校验结果
        """
        return target_value in arr

    @classmethod
    def get_module_name(cls, package_name: str) -> str:
        """
        获取模块名。

        :param package_name: 包名
        :return: 模块名
        """
        if '.' in package_name:
            return package_name.rsplit('.', maxsplit=1)[-1]
        return package_name.removeprefix('module_') or package_name

    @classmethod
    def get_business_name(cls, table_name: str) -> str:
        """
        获取业务名。

        :param table_name: 业务表名
        :return: 业务名
        """
        return table_name.rsplit('_', maxsplit=1)[-1]

    @classmethod
    def convert_class_name(cls, table_name: str) -> str:
        """
        表名转换成Python类名。

        :param table_name: 业务表名
        :return: Python类名
        """
        auto_remove_pre = GenConfig.auto_remove_pre
        table_prefix = GenConfig.table_prefix
        if auto_remove_pre and table_prefix:
            search_list = table_prefix.split(',')
            table_name = cls.replace_first(table_name, search_list)
        return StringUtil.convert_to_camel_case(table_name)

    @classmethod
    def replace_first(cls, replacement: str, search_list: list[str]) -> str:
        """
        批量替换前缀。

        :param replacement: 需要被替换的字符串
        :param search_list: 可替换的字符串列表
        :return: 替换后的字符串
        """
        for search_string in search_list:
            if replacement.startswith(search_string):
                return replacement.replace(search_string, '', 1)
        return replacement

    @classmethod
    def replace_text(cls, text: str) -> str:
        """
        关键字替换。

        :param text: 需要被替换的字符串
        :return: 替换后的字符串
        """
        return re.sub(r'(?:表|若依)', '', text)

    @classmethod
    def get_db_type(cls, column_type: str) -> str:
        """
        获取数据库类型字段。

        :param column_type: 字段类型
        :return: 数据库类型
        """
        return GenTimeUtil.normalize_db_type(column_type)

    @classmethod
    def get_column_length(cls, column_type: str) -> int:
        """
        获取字段长度。

        :param column_type: 字段类型
        :return: 字段长度
        """
        width = re.search(r'\(\s*(\d+)\s*\)', column_type)
        return int(width[1]) if width else 0

    @classmethod
    def split_column_type(cls, column_type: str) -> list[str]:
        """
        拆分列类型。

        :param column_type: 字段类型
        :return: 拆分结果
        """
        if '(' in column_type and ')' in column_type:
            return column_type.split('(')[1].split(')', maxsplit=1)[0].split(',')
        return []

    @classmethod
    def to_camel_case(cls, text: str) -> str:
        """
        将字符串转换为驼峰命名。

        :param text: 需要转换的字符串
        :return: 驼峰命名
        """
        parts = text.split('_')
        return parts[0] + ''.join(word.capitalize() for word in parts[1:])
