"""
命令行工具模块：support。

公开接口（按定义顺序）:
    DevelopmentToolingSupport: 开发工具支持对象。
        resolve_targets: 规范化命令目标列表。
        is_pytest_available: 检查 pytest 是否已安装。
    DevelopmentCommandSupport: 开发命令构建支持对象。
        build_format_command: 构建 Ruff format 命令。
        build_check_command: 构建 Ruff check 命令。
        build_pytest_command: 构建 pytest 命令。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import importlib.util

from cli.runtime.base import RuntimeEnvironmentService


class DevelopmentToolingSupport:
    """
    开发工具支持对象。

    该对象负责目标列表规整与开发依赖可用性检查，
    避免主运行时服务继续承载轻量工具规则。
    """

    @staticmethod
    def resolve_targets(targets: list[str] | None) -> list[str]:
        """
        规范化命令目标列表。

        Args:
            targets (list[str] | None): 原始目标列表

        Returns:
            list[str]: 规范化后的目标列表
        """
        normalized_targets = [target.strip() for target in (targets or []) if target.strip()]
        return normalized_targets or ['.']

    @staticmethod
    def is_pytest_available() -> bool:
        """
        检查 pytest 是否已安装。

        Returns:
            bool: pytest 是否可用
        """
        return importlib.util.find_spec('pytest') is not None


class DevelopmentCommandSupport:
    """
    开发命令构建支持对象。

    该对象负责开发工具命令参数拼装，
    避免主运行时服务继续承载命令行桥接细节。

    Attributes:
        runtime_environment: 运行时环境服务
    """

    def __init__(self, runtime_environment: RuntimeEnvironmentService) -> None:
        """
        初始化开发命令构建支持对象。

        Args:
            runtime_environment (RuntimeEnvironmentService): 运行时环境服务

        Returns:
            None: None
        """
        self.runtime_environment = runtime_environment

    def build_format_command(
        self,
        normalized_targets: list[str],
        *,
        check_only: bool,
    ) -> list[str]:
        """
        构建 Ruff format 命令。

        Args:
            normalized_targets (list[str]): 已规整目标列表
            check_only (bool): 是否仅检查

        Returns:
            list[str]: 格式化命令参数列表
        """
        command = [self.runtime_environment.get_python_executable(), '-m', 'ruff', 'format']
        if check_only:
            command.append('--check')
        command.extend(normalized_targets)
        return command

    def build_check_command(
        self,
        normalized_targets: list[str],
        *,
        check_only: bool,
        fix: bool,
        unsafe_fixes: bool,
    ) -> list[str]:
        """
        构建 Ruff check 命令。

        Args:
            normalized_targets (list[str]): 已规整目标列表
            check_only (bool): 是否仅检查
            fix (bool): 是否允许自动修复
            unsafe_fixes (bool): 是否允许不安全修复

        Returns:
            list[str]: 检查命令参数列表
        """
        command = [self.runtime_environment.get_python_executable(), '-m', 'ruff', 'check']
        if fix and not check_only:
            command.append('--fix')
            if unsafe_fixes:
                command.append('--unsafe-fixes')
        command.extend(normalized_targets)
        return command

    def build_pytest_command(
        self,
        normalized_targets: list[str],
        *,
        keyword: str,
        maxfail: int,
        quiet: bool,
    ) -> list[str]:
        """
        构建 pytest 命令。

        Args:
            normalized_targets (list[str]): 已规整目标列表
            keyword (str): pytest `-k` 表达式
            maxfail (int): 最大失败数
            quiet (bool): 是否启用简洁输出

        Returns:
            list[str]: pytest 命令参数列表
        """
        command = [self.runtime_environment.get_python_executable(), '-m', 'pytest']
        if quiet:
            command.append('-q')
        if keyword:
            command.extend(['-k', keyword])
        if maxfail > 0:
            command.append(f'--maxfail={maxfail}')
        command.extend(normalized_targets)
        return command
