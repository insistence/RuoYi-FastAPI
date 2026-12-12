"""
插件模块：script。

公开接口（按定义顺序）:
    PluginLifecycleScriptHelper: 插件生命周期脚本通用工具。
        split_sql_statements: 将 SQL 文件内容拆分为语句列表。
        filter_current_database_paths: 过滤当前数据库方言不匹配的脚本。
        resolve_file: 解析生命周期脚本文件绝对路径。
        load_module: 加载生命周期 Python 脚本模块。
        build_module_name: 构建生命周期脚本模块名。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import importlib.util  # noqa: I001
import re
from pathlib import Path
from types import ModuleType


SQL_LINE_COMMENT_PATTERN = re.compile(r'^\s*--')
SQL_DELIMITER_PATTERN = re.compile(r'^\s*DELIMITER\b', re.IGNORECASE)
DATABASE_DIALECT_DIRS = {'mysql', 'postgresql'}


class PluginLifecycleScriptHelper:
    """
    插件生命周期脚本通用工具。

    migration 和 seed 都支持 Python/SQL 文件、数据库方言目录和插件根目录约束，
    这里集中这些纯辅助逻辑，避免两个 runner 各自维护一套实现。
    """

    @staticmethod
    def split_sql_statements(sql_content: str) -> list[str]:
        """
        将 SQL 文件内容拆分为语句列表。

        Args:
            sql_content (str): SQL 文件内容

        Returns:
            list[str]: SQL 语句列表

        Raises:
            RuntimeError: 插件 SQL 脚本暂不支持 DELIMITER，请改用 Python migration 或拆分为简单 SQL 文件
        """
        for line in sql_content.splitlines():
            if SQL_DELIMITER_PATTERN.match(line):
                raise RuntimeError('插件 SQL 脚本暂不支持 DELIMITER，请改用 Python migration 或拆分为简单 SQL 文件')

        statement_chunks = []
        current_chars = []
        quote_char = None
        line_has_content = False
        index = 0
        while index < len(sql_content):
            char = sql_content[index]
            next_char = sql_content[index + 1] if index + 1 < len(sql_content) else ''

            if quote_char is None and char == '-' and next_char == '-' and not line_has_content:
                index = PluginLifecycleScriptHelper._skip_sql_line_comment(sql_content, index + 2)
                line_has_content = False
                continue

            index, quote_char, statement_complete = PluginLifecycleScriptHelper._consume_sql_character(
                sql_content,
                index,
                current_chars,
                quote_char,
            )
            if statement_complete:
                statement_chunks.append(''.join(current_chars))
                current_chars = []

            line_has_content = PluginLifecycleScriptHelper._update_sql_line_content_state(char, line_has_content)
            index += 1

        if current_chars:
            statement_chunks.append(''.join(current_chars))

        return [statement.strip().removesuffix(';').strip() for statement in statement_chunks if statement.strip()]

    @staticmethod
    def _consume_sql_character(
        sql_content: str,
        index: int,
        current_chars: list[str],
        quote_char: str | None,
    ) -> tuple[int, str | None, bool]:
        """
        消费一个 SQL 字符，并返回新的索引、引号状态和语句是否结束。

        Args:
            sql_content (str): SQL 文件内容
            index (int): 当前字符索引
            current_chars (list[str]): 当前语句字符缓存
            quote_char (str | None): 当前引号状态

        Returns:
            tuple[int, str | None, bool]: 新索引、新引号状态、语句是否结束
        """
        char = sql_content[index]
        next_char = sql_content[index + 1] if index + 1 < len(sql_content) else ''
        if quote_char is None and char in {"'", '"', '`'}:
            current_chars.append(char)
            return index, char, False
        if quote_char == char:
            current_chars.append(char)
            if char == "'" and next_char == "'":
                current_chars.append(next_char)
                return index + 1, quote_char, False
            return index, None, False
        if quote_char is not None and char == '\\' and next_char:
            current_chars.extend([char, next_char])
            return index + 1, quote_char, False
        if quote_char is None and char == ';':
            return index, quote_char, True

        current_chars.append(char)
        return index, quote_char, False

    @staticmethod
    def _update_sql_line_content_state(char: str, line_has_content: bool) -> bool:
        """
        更新当前行是否已有非空白内容。

        Args:
            char (str): 当前字符
            line_has_content (bool): 当前行是否已有内容

        Returns:
            bool: 更新后的当前行内容状态
        """
        if char == '\n':
            return False
        if not char.isspace():
            return True
        return line_has_content

    @staticmethod
    def _skip_sql_line_comment(sql_content: str, index: int) -> int:
        """
        跳过 SQL 行注释。

        Args:
            sql_content (str): SQL 文件内容
            index (int): 注释起始位置之后的索引

        Returns:
            int: 下一段内容的索引
        """
        while index < len(sql_content) and sql_content[index] != '\n':
            index += 1
        return index + 1 if index < len(sql_content) else index

    @staticmethod
    def filter_current_database_paths(
        script_paths: list[str],
        *,
        root_dir: str,
        database_type: str,
    ) -> list[str]:
        """
        过滤当前数据库方言不匹配的脚本。

        Args:
            script_paths (list[str]): 脚本相对路径列表
            root_dir (str): 方言目录父级，例如 migrations 或 seeds
            database_type (str): 当前数据库类型

        Returns:
            list[str]: 当前数据库需要执行的脚本列表
        """
        filtered_paths = []
        for script_path in script_paths:
            path_parts = Path(script_path).parts
            dialect_dir = path_parts[1] if len(path_parts) > 1 and path_parts[0] == root_dir else None
            if dialect_dir in DATABASE_DIALECT_DIRS and dialect_dir != database_type:
                continue
            filtered_paths.append(script_path)

        return filtered_paths

    @staticmethod
    def resolve_file(
        plugin_root: Path,
        script_path: str,
        *,
        supported_suffixes: set[str],
        label: str,
    ) -> Path:
        """
        解析生命周期脚本文件绝对路径。

        Args:
            plugin_root (Path): 插件后端根目录
            script_path (str): 脚本相对插件根目录路径
            supported_suffixes (set[str]): 支持的文件后缀
            label (str): 脚本类型展示名

        Returns:
            Path: 脚本文件绝对路径

        Raises:
            RuntimeError: 未满足当前函数显式校验的约束时抛出。
        """
        script_file = (plugin_root / script_path).resolve()
        resolved_plugin_root = plugin_root.resolve()
        if resolved_plugin_root not in script_file.parents:
            raise RuntimeError(f'插件 {label} 路径不能越过插件根目录：{script_path}')
        if script_file.suffix not in supported_suffixes:
            raise RuntimeError(f'插件 {label} 仅支持 Python 或 SQL 文件：{script_path}')
        if not script_file.is_file():
            raise RuntimeError(f'插件 {label} 文件不存在：{script_path}')

        return script_file

    @staticmethod
    def load_module(
        module_name: str,
        script_file: Path,
        *,
        label: str,
    ) -> ModuleType:
        """
        加载生命周期 Python 脚本模块。

        Args:
            module_name (str): 模块名
            script_file (Path): 脚本文件绝对路径
            label (str): 脚本类型展示名

        Returns:
            ModuleType: Python 模块

        Raises:
            RuntimeError: 未满足当前函数显式校验的约束时抛出。
        """
        module_spec = importlib.util.spec_from_file_location(module_name, script_file)
        if module_spec is None or module_spec.loader is None:
            raise RuntimeError(f'插件 {label} 模块加载失败：{script_file}')
        script_module = importlib.util.module_from_spec(module_spec)
        module_spec.loader.exec_module(script_module)

        return script_module

    @staticmethod
    def build_module_name(
        plugin_id: str,
        plugin_root: Path,
        script_file: Path,
    ) -> str:
        """
        构建生命周期脚本模块名。

        Args:
            plugin_id (str): 插件ID
            plugin_root (Path): 插件后端根目录
            script_file (Path): 脚本文件绝对路径

        Returns:
            str: 模块名
        """
        relative_path = script_file.relative_to(plugin_root).with_suffix('')
        module_suffix = '.'.join(relative_path.parts)

        return f'plugins.{plugin_id}.{module_suffix}'
