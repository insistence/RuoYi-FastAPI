"""
自动化测试：conftest。

公开接口（按定义顺序）:
    FakeRuntimeEnvironment: 测试用插件 CLI 运行时环境服务。
        get_backend_dir: 获取后端项目根目录。
        get_backend_plugins_dir: 获取后端插件根目录。
        get_frontend_dir: 获取前端项目根目录。
        get_frontend_plugins_dir: 获取前端插件根目录。
        get_frontend_mode: 获取测试用前端运行模式。
        get_backend_runtime_mode: 获取测试用后端运行模式。
        get_python_executable: 获取测试用 Python 解释器。
    FakePluginRuntimeGateway: 测试用插件 CLI 运行时适配器。
        run_command: 记录测试用系统命令。
    build_runtime: 构建测试用插件 CLI 运行时服务。
    build_runtime_with_gateway: 构建带测试运行时适配器的插件 CLI 运行时服务。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import sys  # noqa: I001
from pathlib import Path
from subprocess import CompletedProcess

from cli.runtime.plugin.service import CliPluginRuntimeService
from plugins.core.environment import PluginRuntimeEnvironmentService
from plugins.core.validation.dependencies import (
    NpmDependencyInspector,
    PluginDependencyChecker,
    PythonDependencyInspector,
)


EXPECTED_FRONTEND_BUILD_TIMEOUT = 300


class FakeRuntimeEnvironment:
    """测试用插件 CLI 运行时环境服务。"""

    def __init__(
        self,
        backend_dir: Path,
        frontend_dir: Path | None = None,
    ) -> None:
        """
        初始化测试用插件 CLI 运行时环境服务。

        Args:
            backend_dir (Path): 后端项目目录。
            frontend_dir (Path | None): Frontend dir 参数。

        Returns:
            None: 无返回值。
        """
        self.backend_dir = backend_dir
        self.frontend_dir = frontend_dir or Path(
            PluginRuntimeEnvironmentService(backend_root=backend_dir).get_frontend_dir()
        )

    def get_backend_dir(self) -> str:
        """
        获取后端项目根目录。

        Returns:
            str: 查询或读取的结果。
        """
        return str(self.backend_dir)

    def get_backend_plugins_dir(self) -> str:
        """
        获取后端插件根目录。

        Returns:
            str: 查询或读取的结果。
        """
        return str(self.backend_dir / 'plugins')

    def get_frontend_dir(self) -> str:
        """
        获取前端项目根目录。

        Returns:
            str: 查询或读取的结果。
        """
        return str(self.frontend_dir)

    def get_frontend_plugins_dir(self) -> str:
        """
        获取前端插件根目录。

        Returns:
            str: 查询或读取的结果。
        """
        return str(self.frontend_dir / 'plugins')

    @staticmethod
    def get_frontend_mode() -> str:
        """
        获取测试用前端运行模式。

        Returns:
            str: 查询或读取的结果。
        """
        return 'dev'

    @staticmethod
    def get_backend_runtime_mode() -> str:
        """
        获取测试用后端运行模式。

        Returns:
            str: 查询或读取的结果。
        """
        return 'dev'

    @staticmethod
    def get_python_executable() -> str:
        """
        获取测试用 Python 解释器。

        Returns:
            str: 查询或读取的结果。
        """
        return sys.executable


class FakePluginRuntimeGateway:
    """测试用插件 CLI 运行时适配器。"""

    def __init__(self) -> None:
        """
        初始化测试用插件 CLI 运行时适配器。

        Returns:
            None: 无返回值。
        """
        self.completed_process = CompletedProcess(args=[], returncode=0, stdout='1 passed\n', stderr='')
        self.commands: list[tuple[list[str], str, int | None]] = []

    def run_command(
        self,
        command: list[str],
        workdir: str,
        *,
        timeout: int | None = None,
    ) -> CompletedProcess[str]:
        """
        记录测试用系统命令。

        Args:
            command (list[str]): Command 参数。
            workdir (str): Workdir 参数。
            timeout (int | None): Timeout 参数。

        Returns:
            CompletedProcess[str]: 处理结果。
        """
        self.commands.append((command, workdir, timeout))
        return self.completed_process


def build_runtime(backend_root: Path, frontend_root: Path | None = None) -> CliPluginRuntimeService:
    """
    构建测试用插件 CLI 运行时服务。

    Args:
        backend_root (Path): Backend root 参数。
        frontend_root (Path | None): Frontend root 参数。

    Returns:
        CliPluginRuntimeService: 处理结果。
    """
    return CliPluginRuntimeService(
        runtime_environment=FakeRuntimeEnvironment(backend_root, frontend_root),
        dependency_checker=PluginDependencyChecker(
            python_inspector=PythonDependencyInspector(installed_packages={'openai': '2.17.0'}),
            npm_inspector=NpmDependencyInspector(installed_packages={'vue': '3.5.26'}),
        ),
    )


def build_runtime_with_gateway(
    backend_root: Path,
    gateway: FakePluginRuntimeGateway,
    frontend_root: Path | None = None,
) -> CliPluginRuntimeService:
    """
    构建带测试运行时适配器的插件 CLI 运行时服务。

    Args:
        backend_root (Path): Backend root 参数。
        gateway (FakePluginRuntimeGateway): Gateway 参数。
        frontend_root (Path | None): Frontend root 参数。

    Returns:
        CliPluginRuntimeService: 处理结果。
    """
    return CliPluginRuntimeService(
        runtime_environment=FakeRuntimeEnvironment(backend_root, frontend_root),
        dependency_checker=PluginDependencyChecker(
            python_inspector=PythonDependencyInspector(installed_packages={'openai': '2.17.0'}),
            npm_inspector=NpmDependencyInspector(installed_packages={'vue': '3.5.26'}),
        ),
        management_gateway=gateway,
        model_gateway=gateway,
        command_gateway=gateway,
    )
