"""
命令行工具模块：support。

公开接口（按定义顺序）:
    DatabaseRevisionSupport: 数据库迁移版本支持对象。
        build_alembic_script_directory: 基于当前后端目录构建 Alembic 脚本目录对象。
        normalize_revision_value: 规范化 Alembic 修订版本引用值。
        serialize_revision: 序列化 Alembic 修订版本对象。
    DatabaseAlembicCommandSupport: 数据库 Alembic 命令支持对象。
        build_alembic_command: 构建 Alembic 命令。
        run_alembic_command: 执行 Alembic 命令并返回统一结果。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import os
import subprocess
from pathlib import Path
from typing import Any

from cli.exit_codes import DATABASE_ERROR
from cli.runtime.base import RuntimeEnvironmentService
from cli.utils import format_cli_path

from .gateway import DatabaseInfrastructureGateway


class DatabaseRevisionSupport:
    """
    数据库迁移版本支持对象。

    该对象负责 Alembic script directory 构建、修订版本规整和
    版本对象序列化，避免主运行时服务继续承载迁移元数据细节。

    Attributes:
        infrastructure_gateway: 数据库基础设施网关
        runtime_environment: 运行时环境服务
    """

    def __init__(
        self,
        infrastructure_gateway: DatabaseInfrastructureGateway,
        runtime_environment: RuntimeEnvironmentService,
    ) -> None:
        """
        初始化数据库迁移版本支持对象。

        Args:
            infrastructure_gateway (DatabaseInfrastructureGateway): 数据库基础设施网关
            runtime_environment (RuntimeEnvironmentService): 运行时环境服务

        Returns:
            None: None
        """
        self.infrastructure_gateway = infrastructure_gateway
        self.runtime_environment = runtime_environment

    def build_alembic_script_directory(self) -> Any:
        """
        基于当前后端目录构建 Alembic 脚本目录对象。

        Returns:
            Any: Alembic 脚本目录对象
        """
        config_class = self.infrastructure_gateway.get_alembic_config_class()
        script_directory_class = self.infrastructure_gateway.get_alembic_script_directory_class()
        config = config_class(os.path.join(self.runtime_environment.get_backend_dir(), 'alembic.ini'))
        return script_directory_class.from_config(config)

    @staticmethod
    def normalize_revision_value(value: Any) -> list[str]:
        """
        规范化 Alembic 修订版本引用值。

        Args:
            value (Any): 原始修订版本引用

        Returns:
            list[str]: 规范化后的修订版本列表
        """
        if value is None:
            return []
        if isinstance(value, str):
            return [value]
        return [str(item) for item in value]

    def serialize_revision(self, script_revision: Any) -> dict[str, Any]:
        """
        序列化 Alembic 修订版本对象。

        Args:
            script_revision (Any): Alembic 修订版本对象

        Returns:
            dict[str, Any]: 序列化后的修订版本字典
        """
        return {
            'revision': str(script_revision.revision),
            'downRevisions': self.normalize_revision_value(script_revision.down_revision),
            'branchLabels': sorted(str(item) for item in script_revision.branch_labels or []),
            'dependsOn': self.normalize_revision_value(script_revision.dependencies),
            'doc': (script_revision.doc or '').strip(),
            'path': format_cli_path(script_revision.path),
        }


class DatabaseAlembicCommandSupport:
    """
    数据库 Alembic 命令支持对象。

    该对象负责 Alembic 命令组装与子进程执行，
    避免主运行时服务继续承载命令行桥接细节。

    Attributes:
        runtime_environment: 运行时环境服务
    """

    def __init__(self, runtime_environment: RuntimeEnvironmentService) -> None:
        """
        初始化数据库 Alembic 命令支持对象。

        Args:
            runtime_environment (RuntimeEnvironmentService): 运行时环境服务

        Returns:
            None: None
        """
        self.runtime_environment = runtime_environment

    def build_alembic_command(
        self,
        command: str,
        *arguments: str,
    ) -> list[str]:
        """
        构建 Alembic 命令。

        Args:
            command (str): Alembic 子命令名称
            arguments: Alembic 子命令参数列表

        Returns:
            list[str]: Alembic 命令参数列表
        """
        alembic_ini_path = format_cli_path(Path(self.runtime_environment.get_backend_dir()) / 'alembic.ini')
        return ['alembic', '-c', alembic_ini_path, command, *arguments]

    def run_alembic_command(
        self,
        command: str,
        *arguments: str,
        success_message: str,
        failure_message: str,
        dry_run: bool = False,
    ) -> dict[str, Any]:
        """
        执行 Alembic 命令并返回统一结果。

        Args:
            command (str): Alembic 子命令名称
            arguments: Alembic 子命令参数列表
            success_message (str): 成功提示信息
            failure_message (str): 失败提示信息
            dry_run (bool): 是否仅演练执行

        Returns:
            dict[str, Any]: Alembic 执行结果
        """
        command_arguments = self.build_alembic_command(command, *arguments)
        if dry_run:
            return {
                'ok': True,
                'message': f'{success_message}（dry-run）',
                'dryRun': True,
                'command': command_arguments,
                'cwd': self.runtime_environment.get_backend_dir(),
            }

        try:
            completed = subprocess.run(
                command_arguments,
                cwd=self.runtime_environment.get_backend_dir(),
                env={**os.environ, 'APP_ENV': os.environ.get('APP_ENV', 'dev')},
                capture_output=True,
                text=True,
                check=False,
            )
            if completed.returncode != 0:
                return {
                    'ok': False,
                    'message': failure_message,
                    'error': completed.stderr.strip() or completed.stdout.strip(),
                    'exit_code': DATABASE_ERROR,
                }

            payload: dict[str, Any] = {'ok': True, 'message': success_message}
            stdout = completed.stdout.strip()
            if stdout:
                payload['stdout'] = stdout
            return payload
        except Exception as exc:
            return {'ok': False, 'message': failure_message, 'error': str(exc), 'exit_code': DATABASE_ERROR}
