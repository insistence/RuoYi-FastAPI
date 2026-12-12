"""
命令行工具模块：bootstrap。

公开接口（按定义顺序）:
    AppBootstrapService: 应用引导服务。
        get_app_entry_path: 获取应用启动入口路径。
        build_app_run_command: 构建应用启动命令。
        exec_app_run_command: 以应用原始入口进程启动当前 FastAPI 应用。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import ntpath  # noqa: I001
import os
import subprocess

from cli.runtime import RUNTIME_ENVIRONMENT, RuntimeEnvironmentService


_IS_WINDOWS = os.name == 'nt'


class AppBootstrapService:
    """
    应用引导服务。

    该服务负责解析应用原始入口路径、构建启动命令，并使用与当前平台兼容的方式
    将 CLI 进程切换为或连接到 FastAPI 应用入口进程。
    """

    def __init__(self, *, runtime_environment: RuntimeEnvironmentService | None = None) -> None:
        """
        初始化应用引导服务。

        Args:
            runtime_environment (RuntimeEnvironmentService | None): 运行时环境服务

        Returns:
            None: None
        """
        self.runtime_environment = runtime_environment or RUNTIME_ENVIRONMENT

    def get_app_entry_path(self) -> str:
        """
        获取应用启动入口路径。

        Returns:
            str: 应用启动入口绝对路径
        """
        backend_dir = self.runtime_environment.get_backend_dir()
        if ntpath.splitdrive(backend_dir)[0] or backend_dir.startswith('\\\\'):
            return ntpath.join(backend_dir, 'app.py')
        return os.path.join(backend_dir, 'app.py')

    def build_app_run_command(self, env: str) -> list[str]:
        """
        构建应用启动命令。

        Args:
            env (str): 运行环境

        Returns:
            list[str]: 应用启动命令参数列表
        """
        return [
            self.runtime_environment.get_python_executable(),
            self.get_app_entry_path(),
            '--env',
            env,
        ]

    def exec_app_run_command(self, env: str) -> None:
        """
        以应用原始入口进程启动当前 FastAPI 应用。

        Args:
            env (str): 运行环境

        Returns:
            None: None

        Raises:
            SystemExit: 未满足当前函数显式校验的约束时抛出。
        """
        command = self.build_app_run_command(env)
        if _IS_WINDOWS:
            try:
                completed = subprocess.run(command, check=False)
            except KeyboardInterrupt:
                raise SystemExit(130) from None
            raise SystemExit(completed.returncode)
        os.execvp(command[0], command)


APP_BOOTSTRAP = AppBootstrapService()
