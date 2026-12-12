"""
命令行工具模块：aggregators。

公开接口（按定义顺序）:
    ProdCheckPayloadSupport: `wizard prod-check` 结果提取支持对象。
        extract_runtime_payload: 提取运行环境结果中的 runtime 片段。
        extract_doctor_payload: 提取应用检查结果片段。
        extract_config_payload: 提取配置快照结果中的 config 片段。
    ProdCheckStatusEvaluator: `wizard prod-check` 状态评估器。
        is_ok: 计算生产巡检聚合结果是否成功。
        build_message: 构建生产巡检统一结果消息。
    ProdCheckAggregator: `wizard prod-check` 聚合器。
        build_payload: 构建生产巡检聚合结果。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class ProdCheckPayloadSupport:
    """
    `wizard prod-check` 结果提取支持对象。

    该对象负责从多路只读结果中提取 runtime、doctor、config
    片段，避免聚合器本体继续堆叠细碎字段判定逻辑。
    """

    @staticmethod
    def extract_runtime_payload(runtime_payload: dict[str, Any] | None) -> dict[str, Any] | None:
        """
        提取运行环境结果中的 runtime 片段。

        Args:
            runtime_payload (dict[str, Any] | None): 运行环境结果

        Returns:
            dict[str, Any] | None: runtime 片段
        """
        return runtime_payload.get('runtime') if isinstance(runtime_payload, dict) else None

    @staticmethod
    def extract_doctor_payload(doctor_payload: dict[str, Any] | None) -> dict[str, Any] | None:
        """
        提取应用检查结果片段。

        Args:
            doctor_payload (dict[str, Any] | None): 应用检查结果

        Returns:
            dict[str, Any] | None: doctor 片段
        """
        return doctor_payload if isinstance(doctor_payload, dict) else None

    @staticmethod
    def extract_config_payload(config_payload: dict[str, Any] | None) -> dict[str, Any] | None:
        """
        提取配置快照结果中的 config 片段。

        Args:
            config_payload (dict[str, Any] | None): 配置快照结果

        Returns:
            dict[str, Any] | None: config 片段
        """
        return config_payload.get('config') if isinstance(config_payload, dict) else None


@dataclass(frozen=True)
class ProdCheckStatusEvaluator:
    """
    `wizard prod-check` 状态评估器。

    该对象负责统一计算聚合结果的成功状态和标准消息。
    """

    @staticmethod
    def is_ok(
        runtime_payload: dict[str, Any] | None,
        doctor_payload: dict[str, Any] | None,
        config_payload: dict[str, Any] | None,
    ) -> bool:
        """
        计算生产巡检聚合结果是否成功。

        Args:
            runtime_payload (dict[str, Any] | None): 运行环境结果
            doctor_payload (dict[str, Any] | None): 应用检查结果
            config_payload (dict[str, Any] | None): 配置快照结果

        Returns:
            bool: 是否成功
        """
        return (
            bool(runtime_payload and runtime_payload.get('ok', False))
            and bool(doctor_payload and doctor_payload.get('ok', False))
            and (config_payload is None or bool(config_payload.get('ok', False)))
        )

    @staticmethod
    def build_message() -> str:
        """
        构建生产巡检统一结果消息。

        Returns:
            str: 结果消息
        """
        return '生产巡检完成'


@dataclass(frozen=True)
class ProdCheckAggregator:
    """
    `wizard prod-check` 聚合器。

    该对象负责聚合运行环境、应用检查和配置快照结果，
    让 flow 本体只保留交互编排职责。

    Attributes:
        payload_support: 结果提取支持对象
        status_evaluator: 状态评估器
    """

    payload_support: ProdCheckPayloadSupport = ProdCheckPayloadSupport()
    status_evaluator: ProdCheckStatusEvaluator = ProdCheckStatusEvaluator()

    def build_payload(
        self,
        *,
        env: str,
        runtime_payload: dict[str, Any] | None,
        doctor_payload: dict[str, Any] | None,
        config_payload: dict[str, Any] | None,
    ) -> dict[str, Any]:
        """
        构建生产巡检聚合结果。

        Args:
            env (str): 当前运行环境
            runtime_payload (dict[str, Any] | None): 运行环境结果
            doctor_payload (dict[str, Any] | None): 应用检查结果
            config_payload (dict[str, Any] | None): 配置快照结果

        Returns:
            dict[str, Any]: 聚合结果负载
        """
        return {
            'ok': self.status_evaluator.is_ok(runtime_payload, doctor_payload, config_payload),
            'env': env,
            'message': self.status_evaluator.build_message(),
            'runtime': self.payload_support.extract_runtime_payload(runtime_payload),
            'doctor': self.payload_support.extract_doctor_payload(doctor_payload),
            'config': self.payload_support.extract_config_payload(config_payload),
        }
