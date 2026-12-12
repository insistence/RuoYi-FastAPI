"""
插件模块：config。

公开接口（按定义顺序）:
    PluginConfigStatePayload: 插件配置读取/更新 payload。
    PluginConfigExportFailurePayload: 插件配置导出失败 payload。
    PluginConfigExportPayload: 插件配置导出 payload。
    PluginConfigDiagnosticSummaryPayload: 插件配置诊断摘要 payload。
    PluginConfigImportPayload: 插件配置导入 payload。
    PluginConfigAuditChangePayload: 插件配置审计变更项 payload。
    PluginConfigAuditSummaryPayload: 插件配置审计摘要 payload。
    PluginConfigAuditPayload: 插件配置审计 payload。
    PluginConfigPayloadBuilder: 插件配置负载构建器。
        build_read_payload: 构建插件配置读取负载。
        build_export_failure_payload: 构建插件配置导出失败负载。
        build_diagnostic_summary: 构建插件配置诊断摘要。
        build_export_payload: 构建插件配置导出负载。
        build_update_payload: 构建插件配置更新负载。
        build_import_payload: 构建插件配置导入负载。
        build_audit_payload: 构建插件配置变更审计负载。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Mapping
from typing import TypeAlias, cast

from pydantic import Field

from plugins.core.types import PluginConfigValue, SupportsModelDump

from .base import PluginPayloadModel


class PluginConfigStatePayload(PluginPayloadModel):
    """插件配置读取/更新 payload。"""

    ok: bool
    message: str
    plugin_id: str = Field(alias='pluginId')
    configs: list[dict[str, object]]
    operation: str | None = None


class PluginConfigExportFailurePayload(PluginPayloadModel):
    """插件配置导出失败 payload。"""

    ok: object
    message: object
    plugin_id: str = Field(alias='pluginId')
    reveal_secret: bool = Field(alias='revealSecret')
    values: dict[str, object]
    metadata: list[dict[str, object]]


class PluginConfigExportPayload(PluginPayloadModel):
    """插件配置导出 payload。"""

    ok: bool
    message: str
    plugin_id: str = Field(alias='pluginId')
    reveal_secret: bool = Field(alias='revealSecret')
    configs: list[dict[str, object]]
    values: dict[str, object]
    metadata: list[dict[str, object]]


class PluginConfigDiagnosticSummaryPayload(PluginPayloadModel):
    """插件配置诊断摘要 payload。"""

    total: int
    secret_count: int = Field(alias='secretCount')
    required_count: int = Field(alias='requiredCount')
    configured_count: int = Field(alias='configuredCount')
    missing_required_count: int = Field(alias='missingRequiredCount')
    missing_required_keys: list[str] = Field(alias='missingRequiredKeys')
    masked: bool


class PluginConfigImportPayload(PluginPayloadModel):
    """插件配置导入 payload。"""

    ok: object | None = None
    message: object | None = None
    plugin_id: object | None = Field(default=None, alias='pluginId')
    operation: str | None = None
    configs: list[dict[str, object]] | None = None
    imported_keys: list[str] = Field(alias='importedKeys')


class PluginConfigAuditChangePayload(PluginPayloadModel):
    """插件配置审计变更项 payload。"""

    key: str
    label: object
    secret: bool
    before: object
    after: object


class PluginConfigAuditSummaryPayload(PluginPayloadModel):
    """插件配置审计摘要 payload。"""

    changed_count: int = Field(alias='changedCount')
    changed_keys: list[str] = Field(alias='changedKeys')
    changes: list[dict[str, object]]


class PluginConfigAuditPayload(PluginPayloadModel):
    """插件配置审计 payload。"""

    ok: bool
    operation: str
    plugin_id: str = Field(alias='pluginId')
    message: str
    summary: dict[str, object]


PluginConfigStatePayloadDict: TypeAlias = dict[str, object]
PluginConfigExportFailurePayloadDict: TypeAlias = dict[str, object]
PluginConfigExportPayloadDict: TypeAlias = dict[str, object]
PluginConfigDiagnosticSummaryPayloadDict: TypeAlias = dict[str, object]
PluginConfigImportPayloadDict: TypeAlias = dict[str, object]
PluginConfigAuditPayloadDict: TypeAlias = dict[str, object]


class PluginConfigPayloadBuilder:
    """
    插件配置负载构建器。

    使用 Builder 模式集中处理配置诊断摘要、配置导出和配置变更审计负载。
    """

    @classmethod
    def build_read_payload(
        cls,
        plugin_id: str,
        configs: list[SupportsModelDump],
    ) -> PluginConfigStatePayloadDict:
        """
        构建插件配置读取负载。

        Args:
            plugin_id (str): 插件ID
            configs (list[SupportsModelDump]): 插件配置模型列表

        Returns:
            PluginConfigStatePayloadDict: 插件配置读取负载
        """
        return cls._build_state_payload(
            plugin_id=plugin_id,
            message='插件配置读取完成',
            configs=configs,
        )

    @staticmethod
    def build_export_failure_payload(
        plugin_id: str,
        payload: Mapping[str, object],
        *,
        reveal_secret: bool,
    ) -> PluginConfigExportFailurePayloadDict:
        """
        构建插件配置导出失败负载。

        Args:
            plugin_id (str): 插件ID
            payload (Mapping[str, object]): 配置读取失败负载
            reveal_secret (bool): 是否导出敏感配置明文

        Returns:
            PluginConfigExportFailurePayloadDict: 插件配置导出失败负载
        """
        export_payload = dict(payload)
        export_payload.update(
            {
                'pluginId': plugin_id,
                'revealSecret': reveal_secret,
                'values': {},
                'metadata': [],
            }
        )
        return PluginConfigExportFailurePayload.model_validate(export_payload).to_payload()

    @staticmethod
    def build_diagnostic_summary(configs: object) -> PluginConfigDiagnosticSummaryPayloadDict:
        """
        构建插件配置诊断摘要。

        Args:
            configs (object): 插件配置明细列表

        Returns:
            PluginConfigDiagnosticSummaryPayloadDict: 配置诊断摘要
        """
        config_items = [config for config in configs if isinstance(config, dict)] if isinstance(configs, list) else []
        secret_count = sum(1 for config in config_items if bool(config.get('secret')))
        required_count = sum(1 for config in config_items if bool(config.get('required')))
        missing_required_keys = [
            str(config.get('key', '-'))
            for config in config_items
            if bool(config.get('required')) and not config.get('value')
        ]
        configured_count = sum(
            1
            for config in config_items
            if config.get('value') not in (None, '') and str(config.get('value')) != '******'
        )

        return PluginConfigDiagnosticSummaryPayload(
            total=len(config_items),
            secret_count=secret_count,
            required_count=required_count,
            configured_count=configured_count,
            missing_required_count=len(missing_required_keys),
            missing_required_keys=missing_required_keys,
            masked=secret_count > 0,
        ).to_payload()

    @classmethod
    def build_export_payload(
        cls,
        plugin_id: str,
        configs: list[object],
        *,
        reveal_secret: bool = False,
    ) -> PluginConfigExportPayloadDict:
        """
        构建插件配置导出负载。

        Args:
            plugin_id (str): 插件ID
            configs (list[object]): 插件配置列表
            reveal_secret (bool): 是否导出敏感配置明文

        Returns:
            PluginConfigExportPayloadDict: 插件配置导出负载
        """
        config_items = [cast('dict[str, object]', config) for config in configs if isinstance(config, dict)]
        return PluginConfigExportPayload(
            ok=True,
            message='插件配置导出完成',
            plugin_id=plugin_id,
            reveal_secret=reveal_secret,
            configs=config_items,
            values={
                config.get('key'): cast('PluginConfigValue', config.get('value'))
                for config in config_items
                if isinstance(config.get('key'), str)
            },
            metadata=[cls._build_export_metadata(config) for config in config_items],
        ).to_payload()

    @classmethod
    def build_update_payload(
        cls,
        plugin_id: str,
        *,
        operation: str,
        message: str,
        configs: list[SupportsModelDump],
    ) -> PluginConfigStatePayloadDict:
        """
        构建插件配置更新负载。

        Args:
            plugin_id (str): 插件ID
            operation (str): 配置操作类型
            message (str): 成功提示
            configs (list[SupportsModelDump]): 更新后的配置模型列表

        Returns:
            PluginConfigStatePayloadDict: 插件配置更新负载
        """
        return cls._build_state_payload(
            plugin_id=plugin_id,
            message=message,
            configs=configs,
            operation=operation,
        )

    @staticmethod
    def build_import_payload(
        plugin_id: str,
        payload: Mapping[str, object],
        values: dict[str, PluginConfigValue],
    ) -> PluginConfigImportPayloadDict:
        """
        构建插件配置导入负载。

        Args:
            plugin_id (str): 插件ID
            payload (Mapping[str, object]): 配置更新负载
            values (dict[str, PluginConfigValue]): 待导入配置键值

        Returns:
            PluginConfigImportPayloadDict: 插件配置导入负载
        """
        if payload.get('ok', False):
            import_payload = dict(payload)
            import_payload['importedKeys'] = sorted(values)
            return PluginConfigImportPayload.model_validate(import_payload).to_payload(exclude_none=True)

        import_payload = dict(payload)
        import_payload.setdefault('pluginId', plugin_id)
        import_payload['importedKeys'] = []
        return PluginConfigImportPayload.model_validate(import_payload).to_payload(exclude_none=True)

    @classmethod
    def build_audit_payload(
        cls,
        plugin_id: str,
        *,
        operation: str,
        values: dict[str, PluginConfigValue],
        before_configs: list[SupportsModelDump],
        after_configs: list[SupportsModelDump],
        message: str,
    ) -> PluginConfigAuditPayloadDict:
        """
        构建插件配置变更审计负载。

        Args:
            plugin_id (str): 插件ID
            operation (str): 配置操作类型
            values (dict[str, PluginConfigValue]): 本次请求更新的配置键值
            before_configs (list[SupportsModelDump]): 更新前配置列表
            after_configs (list[SupportsModelDump]): 更新后配置列表
            message (str): 审计备注信息

        Returns:
            PluginConfigAuditPayloadDict: 插件配置变更审计负载
        """
        before_map = cls._build_audit_map(before_configs)
        after_map = cls._build_audit_map(after_configs)
        changed_keys = sorted(str(key) for key in values)
        changed_items = [
            cls._build_audit_item(key, before_map.get(key, {}), after_map.get(key, {})) for key in changed_keys
        ]

        return PluginConfigAuditPayload(
            ok=True,
            operation=operation,
            plugin_id=plugin_id,
            message=message,
            summary=PluginConfigAuditSummaryPayload(
                changed_count=len(changed_items),
                changed_keys=changed_keys,
                changes=changed_items,
            ).to_payload(),
        ).to_payload()

    @staticmethod
    def _build_state_payload(
        *,
        plugin_id: str,
        message: str,
        configs: list[SupportsModelDump],
        operation: str | None = None,
    ) -> PluginConfigStatePayloadDict:
        """
        构建插件配置读取/更新状态负载。

        Args:
            plugin_id (str): 插件ID
            message (str): 响应消息
            configs (list[SupportsModelDump]): 插件配置模型列表
            operation (str | None): 配置操作类型

        Returns:
            PluginConfigStatePayloadDict: 插件配置读取/更新状态负载
        """
        return PluginConfigStatePayload(
            ok=True,
            message=message,
            plugin_id=plugin_id,
            configs=[cast('dict[str, object]', config.model_dump(by_alias=True)) for config in configs],
            operation=operation,
        ).to_payload(exclude_none=True)

    @staticmethod
    def _build_export_metadata(config: Mapping[str, object]) -> dict[str, object]:
        """
        构建不包含配置值的导出元数据。

        Args:
            config (Mapping[str, object]): 配置项

        Returns:
            dict[str, object]: 配置导出元数据
        """
        return {
            key: config.get(key)
            for key in (
                'key',
                'label',
                'type',
                'default',
                'required',
                'secret',
                'group',
                'order',
                'placeholder',
                'min',
                'max',
                'pattern',
                'options',
                'description',
            )
        }

    @staticmethod
    def _build_audit_map(configs: list[SupportsModelDump]) -> dict[str, dict[str, PluginConfigValue]]:
        """
        构建按配置键索引的审计配置映射。

        Args:
            configs (list[SupportsModelDump]): 插件配置模型列表

        Returns:
            dict[str, dict[str, PluginConfigValue]]: 按配置键索引的配置审计映射
        """
        config_map: dict[str, dict[str, PluginConfigValue]] = {}
        for config in configs:
            payload = config.model_dump(by_alias=True) if hasattr(config, 'model_dump') else {}
            if not isinstance(payload, dict) or not isinstance(payload.get('key'), str):
                continue
            config_map[payload['key']] = cast('dict[str, PluginConfigValue]', payload)

        return config_map

    @classmethod
    def _build_audit_item(
        cls,
        key: str,
        before_config: dict[str, PluginConfigValue],
        after_config: dict[str, PluginConfigValue],
    ) -> PluginConfigAuditChangePayload:
        """
        构建单个配置项的脱敏变更摘要。

        Args:
            key (str): 配置键
            before_config (dict[str, PluginConfigValue]): 变更前配置负载
            after_config (dict[str, PluginConfigValue]): 变更后配置负载

        Returns:
            PluginConfigAuditChangePayload: 单个配置项脱敏变更摘要
        """
        secret = bool(before_config.get('secret') or after_config.get('secret'))

        return PluginConfigAuditChangePayload(
            key=key,
            label=after_config.get('label') or before_config.get('label'),
            secret=secret,
            before=cls._mask_audit_value(before_config.get('value'), secret),
            after=cls._mask_audit_value(after_config.get('value'), secret),
        ).to_payload()

    @staticmethod
    def _mask_audit_value(value: PluginConfigValue, secret: bool) -> PluginConfigValue:
        """
        对配置审计值执行敏感信息脱敏。

        Args:
            value (PluginConfigValue): 配置值
            secret (bool): 是否敏感配置

        Returns:
            PluginConfigValue: 脱敏后的配置值
        """
        return '******' if secret and value is not None else value
