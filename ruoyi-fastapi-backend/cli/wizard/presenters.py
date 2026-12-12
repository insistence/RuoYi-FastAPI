"""
命令行工具模块：presenters。

公开接口（按定义顺序）:
    ProdCheckRenderingSupport: `wizard prod-check` 文本渲染支持对象。
        build_runtime_lines: 构建 runtime 分区文本行。
        build_doctor_lines: 构建 doctor 分区文本行。
        build_config_lines: 构建 config 分区文本行。
    ProdCheckPresenter: `wizard prod-check` 结果展示器。
        build_text: 将生产巡检聚合结果渲染为文本摘要。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class ProdCheckRenderingSupport:
    """
    `wizard prod-check` 文本渲染支持对象。

    该对象负责构建 runtime、doctor、config 分区文本行，
    避免 presenter 本体继续维护全部分区细节。
    """

    @staticmethod
    def build_runtime_lines(runtime: dict[str, Any]) -> list[str]:
        """
        构建 runtime 分区文本行。

        Args:
            runtime (dict[str, Any]): runtime 结果片段

        Returns:
            list[str]: 文本行列表
        """
        return [
            'runtime:',
            f'  cli_env: {runtime.get("cliEnv", "-")}',
            f'  config_env: {runtime.get("configEnv", "-")}',
            f'  env_file: {runtime.get("envFile", "-")}',
            f'  env_file_exists: {str(runtime.get("envFileExists", False)).lower()}',
        ]

    @staticmethod
    def build_doctor_lines(doctor: dict[str, Any]) -> list[str]:
        """
        构建 doctor 分区文本行。

        Args:
            doctor (dict[str, Any]): doctor 结果片段

        Returns:
            list[str]: 文本行列表
        """
        return [
            'doctor:',
            f'  ok: {str(doctor.get("ok", False)).lower()}',
            f'  message: {doctor.get("message", "-")}',
        ]

    @staticmethod
    def build_config_lines(config: dict[str, Any]) -> list[str]:
        """
        构建 config 分区文本行。

        Args:
            config (dict[str, Any]): config 结果片段

        Returns:
            list[str]: 文本行列表
        """
        return [
            'config:',
            f'  name: {config.get("name", "-")}',
            f'  host: {config.get("host", "-")}:{config.get("port", "-")}',
            f'  db_type: {config.get("dbType", "-")}',
            f'  redis_host: {config.get("redisHost", "-")}:{config.get("redisPort", "-")}',
        ]


@dataclass(frozen=True)
class ProdCheckPresenter:
    """
    `wizard prod-check` 结果展示器。

    该对象负责将聚合结果转换为文本摘要，
    避免在 flow 内继续维护文本渲染细节。

    Attributes:
        rendering_support: 文本渲染支持对象
    """

    rendering_support: ProdCheckRenderingSupport = ProdCheckRenderingSupport()

    def build_text(self, payload: dict[str, Any]) -> str:
        """
        将生产巡检聚合结果渲染为文本摘要。

        Args:
            payload (dict[str, Any]): 聚合结果字典

        Returns:
            str: 文本摘要
        """
        lines = [
            f'ok: {str(payload.get("ok", False)).lower()}',
            f'env: {payload.get("env", "-")}',
            f'message: {payload.get("message", "-")}',
        ]
        runtime = payload.get('runtime')
        if isinstance(runtime, dict):
            lines.extend(self.rendering_support.build_runtime_lines(runtime))
        doctor = payload.get('doctor')
        if isinstance(doctor, dict):
            lines.extend(self.rendering_support.build_doctor_lines(doctor))
        config = payload.get('config')
        if isinstance(config, dict):
            lines.extend(self.rendering_support.build_config_lines(config))
        return '\n'.join(lines)
