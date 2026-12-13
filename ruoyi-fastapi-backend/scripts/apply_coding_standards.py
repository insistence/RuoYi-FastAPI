"""
批量应用后端 Python 格式与文档规范，写入前校验可执行语法树。

公开接口（按定义顺序）:
    type_text: Type text.
    all_args: All args.
    param_text: Param text.
    decorator_summary: Decorator summary.
    field_summary: Field summary.
    readable_name: Readable name.
    function_summary: Function summary.
    class_summary: Class summary.
    direct_raises: Direct raises.
    return_description: Return description.
    convert_sphinx: Convert sphinx.
    complete_function_doc: Complete function doc.
    display_width: 按 Ruff 使用的显示宽度计算中文和普通字符长度。
    wrap_display_line: 按显示宽度换行，避免中文在终端占两列导致超长。
    wrap_doc: Wrap doc.
    render_doc: Render doc.
    normalized: 生成去除模块、类和函数文档后的语法树，保留注解与类型注释。
    is_docstring: 判断节点是否为独立字符串表达式。
    source_position: 把 AST 使用的 UTF-8 字节列转换为源码字符位置。
    token_position: 把 tokenize 使用的字符行列转换为源码位置。
    signature_tokens: 读取指定定义的完整签名，保留字符串和注释中的标点。
    module_document: 保留模块原文和历史，只刷新由本工具生成的接口清单。
    document_source: 基于源码位置补齐文档，保留 shebang、编码声明和正文注释。
    multiline_signatures: 为三个及以上参数的签名添加格式化逗号，参数包含 self、cls。
    preserve_spacing: 用局部格式标记保存模块文档、导入块后的两空行约定。
    find_ruff: 查找已安装的固定版 Ruff，缺失时在修改文件前报错。
    collect_files: 递归收集 Python 源码，排除虚拟环境、构建产物和符号链接。
    read_source: 按 Python 编码声明读取源码，保留原始字节用于回滚。
    assert_unchanged: 校验语法和可执行代码，文档以外有变化时拒绝候选结果。
    prepare: 在临时副本生成全部结果，所有文件验证通过后才允许写入。
    write_changes: 确认文件未被并发修改后写入，失败时恢复已写入文件。
    main: 执行批量规范修复、只读检查或差异预览。

修改记录:
    2026-12-13 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import argparse
import ast
import difflib
import importlib.util
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import tokenize
import unicodedata
from datetime import date
from pathlib import Path

# fmt: off


# fmt: on
G_RUFF_VERSION = '0.16.1'
G_LINE_LENGTH = 120
G_MULTILINE_ARGS = 3
G_WRAP_SPACE_WINDOW = 20
G_RECORD_TEXT = '整理编码格式与文档注释，保持可执行代码不变。'
G_EXCLUDED_DIRS = {
    '.git',
    '.hg',
    '.svn',
    '.venv',
    'venv',
    'env',
    '.tox',
    '.nox',
    'node_modules',
    'build',
    'dist',
    'target',
    'site-packages',
    '__pycache__',
    '.mypy_cache',
    '.pytest_cache',
    '.ruff_cache',
    '.cache',
    'htmlcov',
}

G_PARAM_TEXT = {
    'request': '当前 HTTP 请求。',
    'query_db': '当前请求使用的异步数据库会话。',
    'current_user': '当前已认证用户。',
    'exc': '待处理的异常。',
    'ex': '过期时间，单位为秒。',
    'monkeypatch': 'pytest 属性及环境变量替换工具。',
    'tmp_path': '当前测试独立的临时目录。',
    'caplog': 'pytest 日志捕获工具。',
    'capsys': 'pytest 标准输出与错误输出捕获工具。',
    'run_cli_command': 'CLI 命令执行测试工具。',
    'run_text_cli_command': '文本模式 CLI 命令执行测试工具。',
    'parse_json_stdout': '标准输出 JSON 解析工具。',
    'parse_json': 'JSON 解析测试工具。',
    'tui_modules': '测试加载的终端界面模块。',
    'runtime': '当前测试使用的运行时。',
    'query': '查询参数。',
    'env': '运行环境名称。',
    'value': '待处理的值。',
    'key': '目标键名。',
    'payload': '输入数据。',
    'result': '待处理的结果。',
    'expected': '预期结果。',
    'db': '数据库会话。',
    'data_session': '数据源会话。',
    'redis': 'Redis 客户端。',
    'file': '上传的文件。',
    'file_name': '文件名称。',
    'display_name': '下载时展示的文件名称。',
    'file_id': '文件唯一标识。',
    'file_ids': '文件标识集合。',
    'plugin_id': '插件唯一标识。',
    'client_id': '客户端唯一标识。',
    'user_id': '用户唯一标识。',
    'role_id': '角色唯一标识。',
    'role_ids': '角色标识集合。',
    'dept_id': '部门唯一标识。',
    'table_id': '表唯一标识。',
    'table_name': '表名称。',
    'cache_name': '缓存名称。',
    'cache_key': '缓存键名。',
    'config_key': '配置键名。',
    'job_id': '任务唯一标识。',
    'job_ids': '任务标识集合。',
    'notice_id': '通知唯一标识。',
    'token': '请求令牌。',
    'sid': '会话标识。',
    'interaction_id': '认证交互标识。',
    'csrf_token': 'CSRF 校验令牌。',
    'kid': '密钥标识。',
    'page_size': '每页记录数。',
    'page_num': '当前页码。',
    'source_name': '数据源名称。',
    'db_type': '数据库类型。',
    'limit': '最大记录数。',
    'status': '目标状态。',
    'dry_run': '是否仅预览操作结果。',
    'immediate': '是否立即执行。',
    'frontend_version': '目标前端版本。',
    'backend_dir': '后端项目目录。',
    'args': '传入的位置参数。',
    'kwargs': '传入的关键字参数。',
    'transform_case': '结果字段命名转换方式。',
    'background_tasks': '响应完成后执行的后台任务集合。',
    'statement': '待执行的数据库语句。',
    'script': '待执行的脚本。',
    'connection': '数据库连接。',
    'context': '迁移运行上下文。',
    'revision': '迁移版本标识。',
    'directives': '待生成的迁移操作列表。',
    'parent_names': '数据库对象的上级名称信息。',
    'data_scope_sql': '当前用户可访问数据的 SQL 条件。',
    'file_data_scope_sql': '文件数据访问范围的 SQL 条件。',
    'dept_data_scope_sql': '部门数据访问范围的 SQL 条件。',
    'role_data_scope_sql': '角色数据访问范围的 SQL 条件。',
    'user_data_scope_sql': '用户数据访问范围的 SQL 条件。',
}
G_SUMMARY = {
    'validate_fields': '校验当前模型中声明的字段约束。',
    'check_some_is': '校验模型中的条件组合。',
    'create_time': '声明创建时间数据库字段。',
    'update_time': '声明更新时间数据库字段。',
    'key': '获取当前枚举项的键。',
    'remark': '获取当前枚举项的说明。',
    'do_run_migrations': '使用给定数据库连接执行迁移。',
    'include_name': '判断数据库对象是否纳入迁移比较。',
    'process_revision_directives': '检测迁移操作并跳过没有实际变更的版本。',
    'clear': '清理当前请求的链路上下文。',
    'worship': '输出应用启动时的字符图案。',
    'bytes2file_response': '将二进制文件内容转换为下载响应。',
    'get_current_span': '获取当前链路追踪跨度。',
    'get_value': '获取指定字段的值。',
    'sort_key': '构造路由排序键。',
    'wrapper': '执行装饰器包装后的调用。',
    'as_query_func': '构造查询参数依赖函数。',
    'as_form_func': '构造表单参数依赖函数。',
    'send_wrapper': '处理待发送的 ASGI 响应消息。',
    'get_user_dept_info': '查询用户及所属部门信息。',
    'create_captcha_image_service': '创建验证码图像及校验信息。',
    'unlock_user_services': '清除用户的登录锁定状态。',
    'get_server_monitor_info': '获取服务器运行监控信息。',
    'check_admin': '校验管理员操作限制。',
    'check_password': '校验密码约束。',
    'check_new_password': '校验新密码约束。',
    'check_filed_mapping': '校验字段映射。',
    'message_service': '处理消息服务请求。',
}
G_WORDS = {
    'app': '应用',
    'server': '服务',
    'common': '公共',
    'config': '配置',
    'database': '数据库',
    'get': '获取',
    'set': '设置',
    'user': '用户',
    'users': '用户',
    'role': '角色',
    'dept': '部门',
    'post': '岗位',
    'menu': '菜单',
    'notice': '通知',
    'dict': '字典',
    'job': '任务',
    'file': '文件',
    'login': '登录',
    'logout': '登出',
    'password': '密码',
    'pwd': '密码',
    'name': '名称',
    'code': '编码',
    'key': '键',
    'value': '值',
    'title': '标题',
    'comment': '说明',
    'email': '邮箱',
    'phone': '电话',
    'phonenumber': '手机号码',
    'order': '排序',
    'sort': '排序',
    'num': '数值',
    'path': '路径',
    'component': '组件',
    'type': '类型',
    'perms': '权限',
    'class': '类',
    'package': '包',
    'module': '模块',
    'business': '业务',
    'function': '函数',
    'author': '作者',
    'python': 'Python',
    'field': '字段',
    'invoke': '调用',
    'target': '目标',
    'cron': 'Cron',
    'expression': '表达式',
    'model': '模型',
    'base': '基础',
    'url': 'URL',
    'trace': '链路',
    'request': '请求',
    'span': '跨度',
    'id': '标识',
    'method': '方法',
    'resource': '资源',
    'scope': '权限范围',
    'client': '客户端',
    'token': '令牌',
    'session': '会话',
    'cache': '缓存',
    'transport': '传输',
    'crypto': '加密',
    'query': '查询',
    'table': '表',
    'data': '数据',
    'handler': '处理器',
    'service': '服务',
    'policy': '策略',
    'runtime': '运行时',
    'lifecycle': '生命周期',
    'transfer': '传输',
    'acl': '访问控制',
    'batch': '批量',
}


def type_text(node: ast.AST | None) -> str:
    """
    Type text.

    Args:
        node (ast.AST | None): Node 参数。

    Returns:
        str: 处理结果。
    """
    if node is None:
        return ''
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    return ast.unparse(node)


def all_args(node: ast.FunctionDef | ast.AsyncFunctionDef) -> list[ast.arg]:
    """
    All args.

    Args:
        node (ast.FunctionDef | ast.AsyncFunctionDef): Node 参数。

    Returns:
        list[ast.arg]: 处理结果。
    """
    return [*node.args.posonlyargs, *node.args.args, *node.args.kwonlyargs]


def param_text(name: str) -> str:
    """
    Param text.

    Args:
        name (str): Name 参数。

    Returns:
        str: 处理结果。
    """
    if name in G_PARAM_TEXT:
        return G_PARAM_TEXT[name]
    if name.endswith('_query'):
        return '对应业务的查询条件。'
    if name.endswith('_ids'):
        return name.removesuffix('_ids').replace('_', ' ') + ' 标识集合。'
    if name.endswith('_id'):
        return name.removesuffix('_id').replace('_', ' ') + ' 标识。'
    if name.endswith('_sql'):
        return '数据访问范围的 SQL 条件。'
    return name.replace('_', ' ').strip().capitalize() + ' 参数。'


def decorator_summary(node: ast.FunctionDef | ast.AsyncFunctionDef) -> str | None:
    """
    Decorator summary.

    Args:
        node (ast.FunctionDef | ast.AsyncFunctionDef): Node 参数。

    Returns:
        str | None: 处理结果。
    """
    for dec in node.decorator_list:
        if isinstance(dec, ast.Call):
            for key in ('summary', 'help', 'description'):
                for kw in dec.keywords:
                    if kw.arg == key and isinstance(kw.value, ast.Constant) and isinstance(kw.value.value, str):
                        return kw.value.value.rstrip('。.') + '。'
    return None


def field_summary(node: ast.FunctionDef | ast.AsyncFunctionDef, parent: ast.AST | None) -> str | None:
    """
    Field summary.

    Args:
        node (ast.FunctionDef | ast.AsyncFunctionDef): Node 参数。
        parent (ast.AST | None): Parent 参数。

    Returns:
        str | None: 处理结果。
    """
    if not isinstance(parent, ast.ClassDef):
        return None
    field_name = node.name[4:] if node.name.startswith('get_') else None
    if not field_name:
        return None
    for stmt in parent.body:
        if (
            isinstance(stmt, ast.AnnAssign)
            and isinstance(stmt.target, ast.Name)
            and stmt.target.id == field_name
            and isinstance(stmt.value, ast.Call)
        ):
            for kw in stmt.value.keywords:
                if kw.arg == 'description' and isinstance(kw.value, ast.Constant):
                    return f'获取{kw.value.value}。'
    return None


def readable_name(name: str) -> str:
    """
    Readable name.

    Args:
        name (str): Name 参数。

    Returns:
        str: 处理结果。
    """
    tokens = re.sub(r'([a-z\d])([A-Z])', r'\1_\2', name).strip('_').lower().split('_')
    return ' '.join(tokens)


def summary_text(doc: str) -> str:
    """把说明首段的折行合并，避免重复运行时缩短接口摘要。"""
    return ' '.join(doc.strip().split('\n\n', 1)[0].splitlines()).strip()


def function_summary(node: ast.FunctionDef | ast.AsyncFunctionDef, parent: ast.AST | None = None) -> str:
    """
    Function summary.

    Args:
        node (ast.FunctionDef | ast.AsyncFunctionDef): Node 参数。
        parent (ast.AST | None): Parent 参数。

    Returns:
        str: 处理结果。
    """
    doc = ast.get_docstring(node)
    if doc:
        return summary_text(doc)
    route = decorator_summary(node)
    if route:
        return route
    field = field_summary(node, parent)
    if field:
        return field
    if node.name in G_SUMMARY:
        return G_SUMMARY[node.name]
    if node.name.startswith('test_'):
        return 'Verify ' + node.name[5:].replace('_', ' ') + '.'
    if node.name.startswith(('get_', 'set_')):
        verb = '获取' if node.name.startswith('get_') else '设置'
        words = node.name[4:].split('_')
        if all(w in G_WORDS for w in words):
            return verb + ''.join(G_WORDS[w] for w in words) + '。'
    if node.name.endswith('_exception_handler') or node.name == 'exception_handler':
        return '处理' + readable_name(node.name.removesuffix('_handler')) + ' 并生成响应。'
    return readable_name(node.name).capitalize() + '.'


def class_summary(node: ast.ClassDef, name: str) -> str:
    """
    Class summary.

    Args:
        node (ast.ClassDef): Node 参数。
        name (str): Name 参数。

    Returns:
        str: 处理结果。
    """
    doc = ast.get_docstring(node)
    if doc:
        return summary_text(doc)
    if node.name.startswith('_') and name.startswith('tests/'):
        return readable_name(node.name).capitalize() + ' test helper.'
    suffixes = {
        'Service': '服务。',
        'Controller': '控制器。',
        'Model': '数据模型。',
        'Middleware': '中间件。',
        'Error': '异常。',
        'Exception': '异常。',
    }
    for suffix, text in suffixes.items():
        if node.name.endswith(suffix):
            stem = readable_name(node.name[: -len(suffix)])
            return stem.capitalize() + ' ' + text
    return readable_name(node.name).capitalize() + ' 对象。'


def direct_raises(node: ast.FunctionDef | ast.AsyncFunctionDef) -> list[tuple[str, str]]:
    """
    Direct raises.

    Args:
        node (ast.FunctionDef | ast.AsyncFunctionDef): Node 参数。

    Returns:
        list[tuple[str, str]]: 处理结果。
    """
    result = []

    def visit(n: ast.AST, catches: tuple[str, ...] = ()) -> None:  # noqa: PLR0912
        """
        Visit.

        Args:
            n (ast.AST): N 参数。
            catches (tuple[str, ...]): Catches 参数。

        Returns:
            None: 无返回值。
        """
        if n is not node and isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            return
        if isinstance(n, ast.Try):
            local = []
            for handler in n.handlers:
                value = handler.type
                for typ in value.elts if isinstance(value, ast.Tuple) else [value]:
                    if typ is None:
                        local.append('BaseException')
                    elif isinstance(typ, (ast.Name, ast.Attribute)):
                        local.append(ast.unparse(typ))
            for child in n.body:
                visit(child, (*catches, *local))
            for child in [*n.handlers, *n.orelse, *n.finalbody]:
                visit(child, catches)
            return
        if isinstance(n, ast.Raise) and n.exc is not None:
            value = n.exc.func if isinstance(n.exc, ast.Call) else n.exc
            if isinstance(value, (ast.Name, ast.Attribute)):
                key = ast.unparse(value)
                if key not in catches and not {'Exception', 'BaseException'}.intersection(catches):
                    message = ''
                    if (
                        isinstance(n.exc, ast.Call)
                        and n.exc.args
                        and isinstance(n.exc.args[0], ast.Constant)
                        and isinstance(n.exc.args[0].value, str)
                    ):
                        message = n.exc.args[0].value
                    if key not in [v[0] for v in result]:
                        result.append((key, message or '未满足当前函数显式校验的约束时抛出。'))
        for child in ast.iter_child_nodes(n):
            visit(child, catches)

    visit(node)
    return result


def return_description(node: ast.FunctionDef | ast.AsyncFunctionDef) -> str:
    """
    Return description.

    Args:
        node (ast.FunctionDef | ast.AsyncFunctionDef): Node 参数。

    Returns:
        str: 处理结果。
    """
    typ = type_text(node.returns)
    if typ == 'None':
        return '无返回值。'
    if not typ:
        return '函数执行结果；具体类型以实现为准。'
    if 'Generator' in typ or 'Iterator' in typ:
        return '迭代产生的结果。'
    if typ in ('Response', 'JSONResponse', 'StreamingResponse', 'RedirectResponse'):
        return 'HTTP 响应。'
    if typ == 'bool':
        return '判断结果。'
    if node.name.startswith('get_'):
        return '查询或读取的结果。'
    if node.name.startswith('test_'):
        return '无返回值。'
    return '处理结果。'


def convert_sphinx(  # noqa: PLR0912, PLR0915
    doc: str,
    node: ast.FunctionDef | ast.AsyncFunctionDef | ast.ClassDef,
    class_doc: bool = False,
) -> str:
    """
    Convert sphinx.

    Args:
        doc (str): Doc 参数。
        node (ast.FunctionDef | ast.AsyncFunctionDef | ast.ClassDef): Node 参数。
        class_doc (bool): Class doc 参数。

    Returns:
        str: 处理结果。
    """
    lines = doc.splitlines()
    args = []
    returns = []
    yields = []
    raises = []
    remainder = []
    current = None
    for line in lines:
        match = re.match(r'\s*:param\s+([^:]+):\s*(.*)', line)
        if match:
            label, desc = match.groups()
            name = label.split()[-1]
            args.append([name, desc])
            current = args[-1]
            continue
        match = re.match(r'\s*:(return|returns|yield|yields):\s*(.*)', line)
        if match:
            kind, desc = match.groups()
            target = yields if kind.startswith('yield') else returns
            target.append(['', desc])
            current = target[-1]
            continue
        match = re.match(r'\s*:(raises?|except)\s+([^:]+):\s*(.*)', line)
        if match:
            _, key, desc = match.groups()
            raises.append([key, desc])
            current = raises[-1]
            continue
        if current is not None and line.strip() and line.startswith((' ', '\t')):
            current[1] += '\n' + line.strip()
            continue
        if not line.strip() and current is not None:
            continue
        current = None
        remainder.append(line)
    if not (args or returns or yields or raises):
        return doc
    out = '\n'.join(remainder).rstrip()
    ann = {a.arg: type_text(a.annotation) for a in all_args(node)} if not class_doc else {}
    if args:
        out += '\n\n' + ('Attributes:' if class_doc else 'Args:')
        for key, desc in args:
            typ = ann.get(key.strip('*'), '')
            label = f'{key} ({typ})' if typ else key
            out += '\n    ' + label + ': ' + desc
    if returns:
        typ = type_text(node.returns) if not class_doc else ''
        out += '\n\nReturns:\n    ' + (typ + ': ' if typ else '') + '\n    '.join(desc for _, desc in returns)
    if yields:
        out += '\n\nYields:\n    ' + '\n    '.join(desc for _, desc in yields)
    if raises:
        out += '\n\nRaises:'
        for key, desc in raises:
            out += '\n    ' + key + ': ' + desc
    return out


def complete_function_doc(node: ast.FunctionDef | ast.AsyncFunctionDef, parent: ast.AST | None) -> str:
    """
    Complete function doc.

    Args:
        node (ast.FunctionDef | ast.AsyncFunctionDef): Node 参数。
        parent (ast.AST | None): Parent 参数。

    Returns:
        str: 处理结果。
    """
    existing = ast.get_docstring(node)
    doc = convert_sphinx(existing, node) if existing else function_summary(node, parent)
    args = [a for a in all_args(node) if a.arg not in ('self', 'cls')]
    if node.args.vararg:
        args.append(node.args.vararg)
    if node.args.kwarg:
        args.append(node.args.kwarg)
    if args:
        heading = re.search(r'(?m)^(Args|Arguments|参数|Keyword Args)\s*:\s*$', doc)
        missing = [
            arg for arg in args if not re.search(r'(?m)^[ \t]+\*{0,2}' + re.escape(arg.arg) + r'[ \t]*(?:\(|:)', doc)
        ]
        entries = []
        for arg in missing:
            key = arg.arg
            if arg is node.args.vararg:
                key = '*' + key
            if arg is node.args.kwarg:
                key = '**' + key
            typ = type_text(arg.annotation)
            entries.append('    ' + key + (f' ({typ})' if typ else '') + ': ' + param_text(arg.arg))
        if entries and heading:
            following = re.search(r'(?m)^\S[^\n]*:', doc[heading.end() :])
            end = heading.end() + following.start() if following else len(doc)
            doc = doc[:end].rstrip() + '\n' + '\n'.join(entries) + ('\n\n' + doc[end:] if doc[end:] else '')
        elif entries:
            doc += '\n\nArgs:\n' + '\n'.join(entries)
    is_generator = False

    def scan(n: ast.AST) -> None:
        """
        Scan.

        Args:
            n (ast.AST): N 参数。

        Returns:
            None: 无返回值。
        """
        nonlocal is_generator
        if n is not node and isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            return
        if isinstance(n, (ast.Yield, ast.YieldFrom)):
            is_generator = True
        for child in ast.iter_child_nodes(n):
            scan(child)

    scan(node)
    if not re.search(r'(?m)^\s*(Returns|Yields|返回|产出)\s*:', doc):
        heading = 'Yields' if is_generator else 'Returns'
        typ = type_text(node.returns)
        doc += f'\n\n{heading}:\n    ' + (typ + ': ' if typ else '') + return_description(node)
    if not re.search(r'(?m)^\s*(Raises|异常)\s*:', doc):
        explicit = direct_raises(node)
        if explicit:
            doc += '\n\nRaises:'
            for typ, desc in explicit:
                doc += '\n    ' + typ + ': ' + desc
    return doc


def display_width(text: str) -> int:
    """
    按 Ruff 使用的显示宽度计算中文和普通字符长度。

    Args:
        text (str): Text 参数。

    Returns:
        int: 处理结果。
    """
    return sum(
        0 if unicodedata.combining(char) else 2 if unicodedata.east_asian_width(char) in ('W', 'F') else 1
        for char in text
    )


def wrap_display_line(
    line: str,
    width: int,
    continuation: str,
) -> list[str]:
    """
    按显示宽度换行，避免中文在终端占两列导致超长。

    Args:
        line (str): Line 参数。
        width (int): Width 参数。
        continuation (str): Continuation 参数。

    Returns:
        list[str]: 处理结果。
    """
    result = []
    while display_width(line) > width:
        used = 0
        cut = 0
        for index, char in enumerate(line):
            used += display_width(char)
            if used > width:
                break
            cut = index + 1
        space = line.rfind(' ', len(continuation) + 1, cut + 1)
        if space > len(continuation) and cut - space < G_WRAP_SPACE_WINDOW:
            cut = space
        if cut <= len(continuation):
            return [*result, line]
        result.append(line[:cut].rstrip())
        line = continuation + line[cut:].lstrip()
    return [*result, line]


def wrap_doc(doc: str, indent: int) -> str:
    """
    Wrap doc.

    Args:
        doc (str): Doc 参数。
        indent (int): Indent 参数。

    Returns:
        str: 处理结果。
    """
    width = max(20, G_LINE_LENGTH - indent)
    out = []
    in_code = False
    for line in doc.splitlines():
        if line.lstrip().startswith('```'):
            in_code = not in_code
        if display_width(line) <= width or in_code or line.lstrip().startswith(('>>>', '...')):
            out.append(line.rstrip())
            continue
        leading = line[: len(line) - len(line.lstrip())]
        continuation = leading + ('    ' if re.match(r'\s*[^:]+:', line) else '')
        # Keep long URLs intact; split a Markdown label from its URL if possible.
        link = re.search(r'\[([^\]]+)\]\((https?://[^)]+)\)', line)
        wrapped_line = line.replace(link.group(0), link.group(1) + '\n' + leading + link.group(2)) if link else line
        for part in wrapped_line.splitlines():
            if 'http://' in part or 'https://' in part:
                out.append(part)
                continue
            if display_width(part) > width:
                out.extend(wrap_display_line(part, width, continuation))
            else:
                out.append(part)
    return '\n'.join(out).strip()


def render_doc(doc: str, indent: int) -> str:
    """
    Render doc.

    Args:
        doc (str): Doc 参数。
        indent (int): Indent 参数。

    Returns:
        str: 处理结果。
    """
    doc = wrap_doc(doc, indent)
    pad = ' ' * indent
    encoded = doc.replace('\\', '\\\\').replace('"""', '\\"\\"\\"')
    if '\n' not in encoded and len(encoded) + indent + 6 <= G_LINE_LENGTH:
        return '"""' + encoded + '"""'
    return '"""\n' + ''.join(pad + line + '\n' if line else '\n' for line in encoded.splitlines()) + pad + '"""'


def normalized(source: str) -> str:
    """
    生成去除模块、类和函数文档后的语法树，保留注解与类型注释。

    Args:
        source (str): Source 参数。

    Returns:
        str: 处理结果。
    """
    tree = ast.parse(source, type_comments=True)

    class StripDocs(ast.NodeTransformer):
        """仅忽略文档字符串和类型忽略指令的行号变化。"""

        def generic_visit(self, node: ast.AST) -> ast.AST:
            """
            Generic visit.

            Args:
                node (ast.AST): Node 参数。

            Returns:
                ast.AST: 处理结果。
            """
            if isinstance(node, ast.TypeIgnore):
                node.lineno = 0
            if (
                isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef))
                and node.body
                and is_docstring(node.body[0])
            ):
                node.body = node.body[1:]
            return super().generic_visit(node)

    return ast.dump(StripDocs().visit(tree), include_attributes=False)


def is_docstring(node: ast.AST) -> bool:
    """
    判断节点是否为独立字符串表达式。

    Args:
        node (ast.AST): Node 参数。

    Returns:
        bool: 判断结果。
    """
    return isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str)


def source_position(
    source: str,
    row: int,
    byte_column: int,
) -> int:
    """
    把 AST 使用的 UTF-8 字节列转换为源码字符位置。

    Args:
        source (str): Source 参数。
        row (int): Row 参数。
        byte_column (int): Byte column 参数。

    Returns:
        int: 处理结果。
    """
    lines = source.splitlines(keepends=True)
    return sum(map(len, lines[: row - 1])) + len(lines[row - 1].encode('utf-8')[:byte_column].decode('utf-8'))


def token_position(source: str, point: tuple[int, int]) -> int:
    """
    把 tokenize 使用的字符行列转换为源码位置。

    Args:
        source (str): Source 参数。
        point (tuple[int, int]): Point 参数。

    Returns:
        int: 处理结果。
    """
    row, column = point
    return sum(map(len, source.splitlines(keepends=True)[: row - 1])) + column


def signature_tokens(source: str, node: ast.AST) -> list[tokenize.TokenInfo]:
    """
    读取指定定义的完整签名，保留字符串和注释中的标点。

    Args:
        source (str): Source 参数。
        node (ast.AST): Node 参数。

    Returns:
        list[tokenize.TokenInfo]: 处理结果。
    """
    result = []
    started = False
    for token in tokenize.generate_tokens(io.StringIO(source).readline):
        if not started:
            started = token.start[0] == node.lineno and token.type == tokenize.NAME
        if started:
            result.append(token)
            if token.type == tokenize.NEWLINE:
                break
    return result


def module_document(
    tree: ast.Module,
    name: str,
    planned: dict[int, str],
    author: str,
    record_date: str,
) -> str:
    """
    保留模块原文和历史，只刷新由本工具生成的接口清单。

    Args:
        tree (ast.Module): Tree 参数。
        name (str): Name 参数。
        planned (dict[int, str]): Planned 参数。
        author (str): Author 参数。
        record_date (str): Record date 参数。

    Returns:
        str: 处理结果。
    """
    existing = ast.get_docstring(tree)
    scope = {
        'cli': '命令行工具',
        'common': '公共组件',
        'config': '应用配置',
        'exceptions': '异常处理',
        'middlewares': '中间件',
        'module_admin': '系统管理',
        'module_generator': '代码生成',
        'module_identity': '身份认证与授权',
        'module_plugin': '插件管理',
        'module_task': '任务调度',
        'module_zgis_data': 'ZGIS 数据服务',
        'plugins': '插件',
        'scripts': '维护脚本',
        'sub_applications': '子应用',
        'tests': '自动化测试',
        'utils': '公共工具',
        'alembic': '数据库迁移',
    }.get(Path(name).parts[0], '应用')
    summary = existing or scope + '模块：' + Path(name).stem.replace('_', ' ') + '。'
    if not existing and Path(name).name == '__init__.py':
        summary = scope + '包：' + str(Path(name).parent).replace('/', '.') + '。'
    if not existing and name == 'app.py':
        summary = '应用启动入口。\n\n通过 Uvicorn 启动 FastAPI 应用，或在导入时创建应用实例。'
    inventory = re.search(r'(?ms)^公开接口（按定义顺序）:\n(?:[ \t]+[^\n]*\n|\n)*', summary + '\n')
    summary = re.sub(r'(?ms)^公开接口（按定义顺序）:\n(?:[ \t]+[^\n]*\n|\n)*', '', summary + '\n').strip()
    summary = summary.replace('本模块不定义公开类或函数。', '').strip()
    entries = []
    for node in tree.body:
        if not isinstance(node, (ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) or node.name.startswith('_'):
            continue
        doc = planned.get(id(node)) or ast.get_docstring(node) or readable_name(node.name)
        entries.append('    ' + node.name + ': ' + summary_text(doc))
        if isinstance(node, ast.ClassDef):
            seen = set()
            for method in node.body:
                if not isinstance(method, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    continue
                if method.name.startswith('_') or method.name in seen:
                    continue
                seen.add(method.name)
                doc = planned.get(id(method)) or ast.get_docstring(method) or function_summary(method, node)
                entries.append('        ' + method.name + ': ' + summary_text(doc))
    interfaces = '公开接口（按定义顺序）:\n' + '\n'.join(entries) if entries else '本模块不定义公开类或函数。'
    if existing and inventory and re.sub(r'\s+', '', inventory[0]) == re.sub(r'\s+', '', interfaces):
        return existing
    if existing and not entries and '本模块不定义公开类或函数。' in existing:
        return existing
    history = re.search(r'(?m)^修改记录[:：]', summary)
    if history:
        summary = summary[: history.start()].rstrip() + '\n\n' + interfaces + '\n\n' + summary[history.start() :]
    else:
        summary += '\n\n' + interfaces + f'\n\n修改记录:\n    {record_date} {author}：{G_RECORD_TEXT}'
    return summary


def document_source(  # noqa: PLR0912
    source: str,
    name: str,
    author: str,
    record_date: str,
) -> str:
    """
    基于源码位置补齐文档，保留 shebang、编码声明和正文注释。

    Args:
        source (str): Source 参数。
        name (str): Name 参数。
        author (str): Author 参数。
        record_date (str): Record date 参数。

    Returns:
        str: 处理结果。
    """
    tree = ast.parse(source)
    parents = {id(child): parent for parent in ast.walk(tree) for child in ast.iter_child_nodes(parent)}
    planned = {}
    edits = []
    for node in ast.walk(tree):
        old = None
        if isinstance(node, ast.ClassDef):
            old = ast.get_docstring(node)
            doc = convert_sphinx(old, node, True) if old else class_summary(node, name)
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            old = ast.get_docstring(node)
            if node.name.startswith('_') and old is None:
                continue
            doc = complete_function_doc(node, parents.get(id(node)))
        else:
            continue
        planned[id(node)] = doc
        if old is not None:
            first = node.body[0]
            start = source_position(source, first.lineno, first.col_offset)
            end = source_position(source, first.end_lineno, first.end_col_offset)
            edits.append((start, end, render_doc(doc, first.col_offset)))
            continue
        first = node.body[0]
        tokens = signature_tokens(source, node)
        # A body on the signature line needs a real suite before its docstring.
        newline = tokens[-1]
        if first.lineno < newline.end[0] or first.lineno == newline.start[0]:
            start = source_position(source, first.lineno, first.col_offset)
            indent = node.col_offset + 4
            edits.append((start, start, '\n' + ' ' * indent + render_doc(doc, indent) + '\n' + ' ' * indent))
        else:
            indent = first.col_offset
            start = token_position(source, newline.end)
            edits.append((start, start, ' ' * indent + render_doc(doc, indent) + '\n'))
    doc = module_document(tree, name, planned, author, record_date)
    if tree.body and is_docstring(tree.body[0]):
        first = tree.body[0]
        edits.append(
            (
                source_position(source, first.lineno, first.col_offset),
                source_position(source, first.end_lineno, first.end_col_offset),
                render_doc(doc, 0),
            )
        )
    else:
        lines = source.splitlines(keepends=True)
        header = 0
        for index, line in enumerate(lines[:2]):
            if (index == 0 and line.startswith('#!')) or re.search(r'#.*coding[:=]\s*[-\w.]+', line):
                header = index + 1
        start = sum(map(len, lines[:header]))
        prefix = '\n' if header and not lines[header - 1].endswith(('\r', '\n')) else ''
        edits.append((start, start, prefix + render_doc(doc, 0) + '\n\n\n'))
    for start, end, replacement in sorted(edits, reverse=True):
        source = source[:start] + replacement + source[end:]
    return source


def multiline_signatures(source: str) -> str:
    """
    为三个及以上参数的签名添加格式化逗号，参数包含 self、cls。

    Args:
        source (str): Source 参数。

    Returns:
        str: 处理结果。
    """
    edits = []
    for node in ast.walk(ast.parse(source)):
        if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            continue
        count = len(all_args(node)) + bool(node.args.vararg) + bool(node.args.kwarg)
        if count < G_MULTILINE_ARGS:
            continue
        tokens = signature_tokens(source, node)
        depth = 0
        previous = None
        for token in tokens:
            if token.type != tokenize.OP and depth == 0:
                continue
            if token.type == tokenize.OP and token.string in '([{':
                depth += 1
            elif token.type == tokenize.OP and token.string in ')]}':
                depth -= 1
                if depth == 0:
                    if previous and previous.string != ',':
                        start = token_position(source, previous.end)
                        edits.append((start, ','))
                    break
            if token.type not in (tokenize.COMMENT, tokenize.NL):
                previous = token
    for start, replacement in sorted(edits, reverse=True):
        source = source[:start] + replacement + source[start:]
    return source


def wrap_long_literals(source: str) -> str:  # noqa: PLR0912
    """以隐式拼接拆分超长字符串，逐项验证字面值及可执行语法树。"""
    tree = ast.parse(source)
    parents = {id(child): node for node in ast.walk(tree) for child in ast.iter_child_nodes(node)}
    docs = {
        id(node.body[0].value)
        for node in ast.walk(tree)
        if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef))
        and node.body
        and is_docstring(node.body[0])
    }
    lines = source.splitlines(keepends=True)
    edits = []
    for node in ast.walk(tree):
        if not isinstance(node, (ast.JoinedStr, ast.Constant)):
            continue
        if isinstance(node, ast.Constant) and not isinstance(node.value, (str, bytes)):
            continue
        if id(node) in docs or isinstance(parents.get(id(node)), (ast.JoinedStr, ast.FormattedValue)):
            continue
        if not any(display_width(line.rstrip()) > G_LINE_LENGTH for line in lines[node.lineno - 1 : node.end_lineno]):
            continue
        indent = len(lines[node.lineno - 1]) - len(lines[node.lineno - 1].lstrip())
        pad = ' ' * (indent + 4)
        pieces = []
        values = node.values if isinstance(node, ast.JoinedStr) else [node]
        for value in values:
            if isinstance(value, ast.FormattedValue):
                pieces.append(ast.unparse(ast.JoinedStr(values=[value])))
                continue
            content = value.value
            for block_value in content.splitlines(keepends=True) or [content]:
                block = block_value
                while block:
                    cut = len(block)
                    while cut > 1 and display_width(repr(block[:cut])) + len(pad) > G_LINE_LENGTH - 2:
                        cut -= 1
                    pieces.append(repr(block[:cut]))
                    block = block[cut:]
        if not pieces:
            continue
        replacement = '(\n' + ''.join(pad + piece + '\n' for piece in pieces) + ' ' * indent + ')'
        start = source_position(source, node.lineno, node.col_offset)
        end = source_position(source, node.end_lineno, node.end_col_offset)
        candidate = source[:start] + replacement + source[end:]
        try:
            same = normalized(source) == normalized(candidate)
        except SyntaxError:
            same = False
        if same:
            edits.append((start, end, replacement))
    for start, end, replacement in sorted(edits, reverse=True):
        source = source[:start] + replacement + source[end:]
    return source


def preserve_spacing(source: str) -> str:
    """
    用局部格式标记保存模块文档、导入块后的两空行约定。

    Args:
        source (str): Source 参数。

    Returns:
        str: 处理结果。
    """
    tree = ast.parse(source)
    if len(tree.body) <= 1:
        return source
    lines = source.splitlines(keepends=True)
    boundaries = [(tree.body[0], tree.body[1])]
    for index, node in enumerate(tree.body[:-1]):
        if isinstance(node, (ast.Import, ast.ImportFrom)) and not isinstance(
            tree.body[index + 1], (ast.Import, ast.ImportFrom)
        ):
            boundaries.append((node, tree.body[index + 1]))
    for before, after in sorted(boundaries, key=lambda pair: pair[0].end_lineno, reverse=True):
        start = before.end_lineno
        end = min([after.lineno, *[dec.lineno for dec in getattr(after, 'decorator_list', [])]]) - 1
        gap = lines[start:end]
        if any(line.strip() for line in gap):
            continue
        if before is tree.body[0] or not isinstance(after, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            prefix = [] if before is tree.body[0] else ['\n']
            lines[start:end] = [*prefix, '# fmt: off\n', '\n', '\n', '# fmt: on\n']
        else:
            lines[start:end] = ['\n', '\n']
    return ''.join(lines)


def find_ruff(executable: str | None = None) -> list[str]:
    """
    查找已安装的固定版 Ruff，缺失时在修改文件前报错。

    Args:
        executable (str | None): Executable 参数。

    Returns:
        list[str]: 处理结果。

    Raises:
        ValueError: 未满足当前函数显式校验的约束时抛出。
    """
    if executable:
        command = [executable]
    elif importlib.util.find_spec('ruff'):
        command = [sys.executable, '-m', 'ruff']
    elif shutil.which('ruff'):
        command = [shutil.which('ruff')]
    else:
        raise ValueError(f'找不到 Ruff。请使用已安装 ruff=={G_RUFF_VERSION} 的 Python，或传入 --ruff 路径。')
    result = subprocess.run([*command, '--version'], check=True, capture_output=True, text=True)
    if result.stdout.strip() != f'ruff {G_RUFF_VERSION}':
        raise ValueError(f'需要 ruff=={G_RUFF_VERSION}，当前为 {result.stdout.strip()}。')
    return command


def collect_files(
    root: Path,
    paths: list[str],
    excluded: list[str],
) -> list[Path]:
    """
    递归收集 Python 源码，排除虚拟环境、构建产物和符号链接。

    Args:
        root (Path): Root 参数。
        paths (list[str]): Paths 参数。
        excluded (list[str]): Excluded 参数。

    Returns:
        list[Path]: 处理结果。

    Raises:
        ValueError: 未满足当前函数显式校验的约束时抛出。
    """
    result = set()
    for value in paths or ['.']:
        candidate = Path(value)
        candidate = candidate if candidate.is_absolute() else root / candidate
        if candidate.is_symlink():
            raise ValueError(f'不处理符号链接：{candidate}')
        candidate = candidate.resolve()
        if not candidate.is_relative_to(root) or not candidate.exists():
            raise ValueError(f'路径不存在或不在目标后端目录中：{candidate}')
        if candidate.is_file():
            discovered = [candidate]
        else:
            discovered = []
            for directory, dirs, names in os.walk(candidate, followlinks=False):
                base = Path(directory)
                dirs[:] = sorted(
                    d
                    for d in dirs
                    if d not in G_EXCLUDED_DIRS
                    and not (base / d).is_symlink()
                    and not (base / d / 'pyvenv.cfg').is_file()
                )
                discovered.extend(base / name for name in names if name.endswith('.py'))
        for path in discovered:
            relative = path.relative_to(root)
            if path.is_symlink() or path.suffix != '.py' or set(relative.parts) & G_EXCLUDED_DIRS:
                continue
            if any(relative.match(pattern) for pattern in excluded):
                continue
            result.add(path)
    if not result:
        raise ValueError('目标范围中没有可处理的 .py 文件。')
    return sorted(result)


def read_source(path: Path) -> tuple[bytes, str, str]:
    """
    按 Python 编码声明读取源码，保留原始字节用于回滚。

    Args:
        path (Path): Path 参数。

    Returns:
        tuple[bytes, str, str]: 处理结果。
    """
    raw = path.read_bytes()
    encoding, _ = tokenize.detect_encoding(io.BytesIO(raw).readline)
    return raw, raw.decode(encoding).replace('\r\n', '\n').replace('\r', '\n'), encoding


def assert_unchanged(
    before: str,
    after: str,
    filename: str,
) -> None:
    """
    校验语法和可执行代码，文档以外有变化时拒绝候选结果。

    Args:
        before (str): Before 参数。
        after (str): After 参数。
        filename (str): Filename 参数。

    Returns:
        None: 无返回值。

    Raises:
        ValueError: 未满足当前函数显式校验的约束时抛出。
    """
    compile(after, filename, 'exec', dont_inherit=True)
    if normalized(before) != normalized(after):
        raise ValueError(f'可执行代码语法树发生变化，已拒绝写入：{filename}')


def prepare(
    root: Path,
    paths: list[Path],
    ruff: list[str],
    author: str,
    record_date: str,
) -> tuple[dict[Path, tuple[bytes, bytes]], list[dict]]:
    """
    在临时副本生成全部结果，所有文件验证通过后才允许写入。

    Args:
        root (Path): Root 参数。
        paths (list[Path]): Paths 参数。
        ruff (list[str]): Ruff 参数。
        author (str): Author 参数。
        record_date (str): Record date 参数。

    Returns:
        tuple[dict[Path, tuple[bytes, bytes]], list[dict]]: 处理结果。

    Raises:
        ValueError: 未满足当前函数显式校验的约束时抛出。
    """
    changes = {}
    originals = {}
    findings = []
    with tempfile.TemporaryDirectory(prefix='ruoyi-coding-standards-') as temporary:
        staged = Path(temporary)
        config = root / 'ruff.toml'
        if not config.is_file():
            raise ValueError(f'缺少项目 Ruff 配置：{config}')
        options = ['--config', str(config), '--no-cache']
        for path in paths:
            raw, source, encoding = read_source(path)
            name = path.relative_to(root).as_posix()
            candidate = multiline_signatures(document_source(source, name, author, record_date))
            assert_unchanged(source, candidate, name)
            target = staged / name
            target.parent.mkdir(parents=True, exist_ok=True)
            # Temporary files are UTF-8, even when the original uses an encoding cookie.
            target.write_text(candidate, encoding='utf-8')
            originals[path] = (raw, source, encoding)
        result = subprocess.run(
            [*ruff, 'format', *options, '--config', 'format.docstring-code-format=false', str(staged)],
            capture_output=True,
            text=True,
            cwd=root,
            check=False,
        )
        if result.returncode:
            raise ValueError('Ruff 格式化失败，未修改源码：\n' + result.stdout + result.stderr)
        for path, (_, source, _) in originals.items():
            relative = path.relative_to(root)
            target = staged / relative
            candidate = wrap_long_literals(target.read_text(encoding='utf-8'))
            assert_unchanged(source, candidate, str(relative))
            target.write_text(candidate, encoding='utf-8')
        result = subprocess.run(
            [*ruff, 'format', *options, '--config', 'format.docstring-code-format=false', str(staged)],
            capture_output=True,
            text=True,
            cwd=root,
            check=False,
        )
        if result.returncode:
            raise ValueError('字符串折行后的格式检查失败：\n' + result.stdout + result.stderr)
        for path, (_, source, _) in originals.items():
            target = staged / path.relative_to(root)
            candidate = preserve_spacing(target.read_text(encoding='utf-8'))
            assert_unchanged(source, candidate, str(path.relative_to(root)))
            target.write_text(candidate, encoding='utf-8')
        cleanup = subprocess.run(
            [
                *ruff,
                'check',
                *options,
                '--extend-select',
                'E501,W191',
                '--fix',
                '--fixable',
                'RUF100',
                '--no-unsafe-fixes',
                str(staged),
            ],
            capture_output=True,
            text=True,
            cwd=root,
            check=False,
        )
        if cleanup.returncode not in (0, 1):
            raise ValueError('清理无效 noqa 标记失败：\n' + cleanup.stdout + cleanup.stderr)
        for path, (raw, source, encoding) in originals.items():
            candidate = (staged / path.relative_to(root)).read_text(encoding='utf-8')
            assert_unchanged(source, candidate, str(path.relative_to(root)))
            output = candidate.encode(encoding)
            if output != raw:
                changes[path] = (raw, output)
            else:
                changes.pop(path, None)
        result = subprocess.run(
            [
                *ruff,
                'check',
                *options,
                '--no-fix',
                '--extend-select',
                'E501,W191',
                '--output-format',
                'json',
                str(staged),
            ],
            capture_output=True,
            text=True,
            cwd=root,
            check=False,
        )
        if result.returncode not in (0, 1):
            raise ValueError('Ruff 检查失败，未修改源码：\n' + result.stdout + result.stderr)
        findings = json.loads(result.stdout)
        for item in findings:
            item['filename'] = str(root / Path(item['filename']).relative_to(staged))
    return changes, findings


def write_changes(changes: dict[Path, tuple[bytes, bytes]]) -> None:
    """
    确认文件未被并发修改后写入，失败时恢复已写入文件。

    Args:
        changes (dict[Path, tuple[bytes, bytes]]): Changes 参数。

    Returns:
        None: 无返回值。

    Raises:
        ValueError: 未满足当前函数显式校验的约束时抛出。
    """
    for path, (original, _) in changes.items():
        if path.read_bytes() != original:
            raise ValueError(f'文件在检查期间发生变化，请重新运行：{path}')
    written = []
    try:
        for path, (_, updated) in changes.items():
            written.append(path)
            path.write_bytes(updated)
    except OSError:
        for path in reversed(written):
            path.write_bytes(changes[path][0])
        raise


def main(argv: list[str] | None = None) -> int:
    """
    执行批量规范修复、只读检查或差异预览。

    Args:
        argv (list[str] | None): Argv 参数。

    Returns:
        int: 处理结果。
    """
    parser = argparse.ArgumentParser(description='批量整理后端 Python 格式与文档，保留可执行代码。')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true', help='只读检查，需要修改或有遗留问题时返回 1')
    mode.add_argument('--diff', action='store_true', help='只读显示将修改的差异')
    parser.add_argument(
        '--root', type=Path, default=Path(__file__).resolve().parents[1], help='后端根目录，也可传仓库根目录'
    )
    parser.add_argument('--author', default='郑朝军', help='新模块修改记录的真实作者')
    parser.add_argument('--date', default=date.today().isoformat(), help='新记录日期，格式 YYYY-MM-DD')
    parser.add_argument('--ruff', help='已安装的 Ruff 可执行文件路径')
    parser.add_argument('--exclude', action='append', default=[], help='额外排除的相对路径模式，可重复传入')
    parser.add_argument('--report', type=Path, help='将修改清单与遗留检查结果输出为 JSON')
    parser.add_argument('paths', nargs='*', help='只处理指定文件或目录，相对于后端根目录；默认全部')
    args = parser.parse_args(argv)
    try:
        root = args.root.resolve()
        if (root / 'ruoyi-fastapi-backend').is_dir():
            root /= 'ruoyi-fastapi-backend'
        date.fromisoformat(args.date)
        if not args.author.strip() or '\n' in args.author or '\r' in args.author:
            raise ValueError('作者必须为非空的单行真实姓名。')
        paths = collect_files(root, args.paths, args.exclude)
        report_path = args.report.resolve() if args.report else None
        if report_path and (report_path.suffix == '.py' or report_path == root / 'ruff.toml'):
            raise ValueError('报告路径不能覆盖 Python 源文件或 Ruff 配置。')
        ruff = find_ruff(args.ruff)
        print(f'检查 {len(paths)} 个 Python 文件，目标目录：{root}', file=sys.stderr)
        changes, findings = prepare(root, paths, ruff, args.author, args.date)
        if args.diff:
            for path, (before, after) in changes.items():
                encoding, _ = tokenize.detect_encoding(io.BytesIO(before).readline)
                name = path.relative_to(root).as_posix()
                sys.stdout.writelines(
                    difflib.unified_diff(
                        before.decode(encoding).splitlines(keepends=True),
                        after.decode(encoding).splitlines(keepends=True),
                        fromfile='a/' + name,
                        tofile='b/' + name,
                    )
                )
        report = {
            'root': str(root),
            'mode': 'check' if args.check else 'diff' if args.diff else 'apply',
            'scanned': len(paths),
            'changed': [str(path.relative_to(root)) for path in changes],
            'executable_ast_unchanged': True,
            'findings': findings,
        }
        if report_path:
            report_path.parent.mkdir(parents=True, exist_ok=True)
            report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        if not args.check and not args.diff:
            write_changes(changes)
        action = '需要修改' if args.check or args.diff else '已修改'
        print(f'{action} {len(changes)} 个文件；可执行语法树校验全部通过。', file=sys.stderr)
        for item in findings[:30]:
            name = Path(item['filename']).relative_to(root)
            print(f'{name}:{item["location"]["row"]}: {item["code"]} {item["message"]}', file=sys.stderr)
        if findings:
            print(f'仍有 {len(findings)} 项需人工确认的问题；可用 --report 保存完整结果。', file=sys.stderr)
        return int(bool(findings or ((args.check or args.diff) and changes)))
    except (OSError, ValueError, SyntaxError, subprocess.SubprocessError, tokenize.TokenError) as exc:
        print(f'规范处理失败：{exc}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    raise SystemExit(main())
