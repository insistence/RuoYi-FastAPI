"""
插件模块：config。

公开接口（按定义顺序）:
    PluginConfigManager: 插件配置管理器。
        build_config_model: 根据 manifest 配置项构建数据库配置模型。
        build_config_value: 构建面向插件管理接口和运行时负载的插件配置值。
        migrate_config_secret_storage: 在 manifest 修改 secret 属性时迁移已有配置值的存储格式。
        serialize_value: 序列化插件配置值。
        serialize_config_value: 序列化插件配置值，敏感值加密落库。
        deserialize_value: 反序列化插件配置值。
        deserialize_config_value: 反序列化插件配置值，敏感配置必须是平台加密格式。
        deserialize_options: 反序列化配置选项。
        validate_update_value: 校验配置更新值。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import json
import re
from typing import cast

from plugins.core.management.entity.vo.schemas import PluginConfigModel, PluginConfigValueModel
from plugins.core.manifest.schema import PluginConfigItemManifest
from plugins.core.types import PluginConfigValue
from utils.crypto_util import CryptoUtil
from utils.log_util import logger


class PluginConfigManager:
    """
    插件配置管理器。

    使用 Manager 模式集中处理配置声明、配置值序列化、默认值安装和脱敏输出。
    """

    MASK_VALUE = '******'
    ENCRYPTED_PREFIX = 'enc:v1:'

    @classmethod
    def build_config_model(
        cls,
        plugin_id: str,
        item: PluginConfigItemManifest,
    ) -> PluginConfigModel:
        """
        根据 manifest 配置项构建数据库配置模型。

        Args:
            plugin_id (str): 插件ID
            item (PluginConfigItemManifest): 插件配置项声明

        Returns:
            PluginConfigModel: 插件配置数据库模型
        """
        serialized_default = cls.serialize_config_value(item.default, secret=item.secret)

        return PluginConfigModel(
            pluginId=plugin_id,
            configKey=item.key,
            configLabel=item.label,
            configType=item.type,
            configValue=serialized_default,
            defaultValue=serialized_default,
            required='0' if item.required else '1',
            secret='0' if item.secret else '1',
            options=cls.serialize_value([option.model_dump() for option in item.options]),
            description=item.description,
        )

    @classmethod
    def build_config_value(
        cls,
        config: object,
        manifest_item: PluginConfigItemManifest | None = None,
        *,
        reveal_secret: bool = False,
    ) -> PluginConfigValueModel:
        """
        构建面向插件管理接口和运行时负载的插件配置值。

        Args:
            config (object): 数据库配置对象
            manifest_item (PluginConfigItemManifest | None): manifest 配置项声明
            reveal_secret (bool): 是否展示敏感配置原值

        Returns:
            PluginConfigValueModel: 插件配置值模型
        """
        secret = getattr(config, 'secret', '1') == '0'
        raw_value = getattr(config, 'config_value', None)
        config_type = getattr(config, 'config_type', 'string')
        value = cls.deserialize_config_value(raw_value, config_type, secret=secret)
        if secret and not reveal_secret and value not in (None, ''):
            value = cls.MASK_VALUE
        default = cls.deserialize_config_value(getattr(config, 'default_value', None), config_type, secret=secret)
        if secret and not reveal_secret and default not in (None, ''):
            default = cls.MASK_VALUE
        config_key = config.config_key

        return PluginConfigValueModel(
            key=config_key,
            label=getattr(config, 'config_label', None) or getattr(manifest_item, 'label', None),
            type=getattr(config, 'config_type', None) or getattr(manifest_item, 'type', 'string'),
            value=value,
            default=default,
            required=getattr(config, 'required', '1') == '0',
            secret=secret,
            group=getattr(manifest_item, 'group', 'default'),
            order=getattr(manifest_item, 'order', 0),
            placeholder=getattr(manifest_item, 'placeholder', ''),
            min=getattr(manifest_item, 'min_value', None),
            max=getattr(manifest_item, 'max_value', None),
            pattern=getattr(manifest_item, 'pattern', None),
            options=cls.deserialize_options(getattr(config, 'options', None)),
            description=getattr(config, 'description', None) or getattr(manifest_item, 'description', None),
        )

    @classmethod
    def migrate_config_secret_storage(
        cls,
        config: object,
        item: PluginConfigItemManifest,
    ) -> str | None:
        """
        在 manifest 修改 secret 属性时迁移已有配置值的存储格式。

        Args:
            config (object): 已有数据库配置对象
            item (PluginConfigItemManifest): 当前 manifest 配置声明

        Returns:
            str | None: 使用新 secret 策略序列化后的配置值
        """
        old_secret = getattr(config, 'secret', '1') == '0'
        if old_secret == item.secret:
            return getattr(config, 'config_value', None)

        current_value = cls.deserialize_config_value(
            getattr(config, 'config_value', None),
            getattr(config, 'config_type', 'string'),
            secret=old_secret,
        )
        return cls.serialize_config_value(current_value, secret=item.secret)

    @classmethod
    def serialize_value(cls, value: PluginConfigValue) -> str | None:
        """
        序列化插件配置值。

        Args:
            value (PluginConfigValue): 原始配置值

        Returns:
            str | None: 字符串配置值
        """
        if value is None:
            return None
        if isinstance(value, str):
            return value
        return json.dumps(value, ensure_ascii=False)

    @classmethod
    def serialize_config_value(
        cls,
        value: PluginConfigValue,
        *,
        secret: bool = False,
    ) -> str | None:
        """
        序列化插件配置值，敏感值加密落库。

        Args:
            value (PluginConfigValue): 原始配置值
            secret (bool): 是否敏感配置

        Returns:
            str | None: 可落库字符串
        """
        serialized_value = cls.serialize_value(value)
        if not secret or serialized_value in (None, ''):
            return serialized_value

        return f'{cls.ENCRYPTED_PREFIX}{CryptoUtil.encrypt(serialized_value)}'

    @classmethod
    def deserialize_value(
        cls,
        value: str | None,
        config_type: str = 'string',
    ) -> PluginConfigValue:
        """
        反序列化插件配置值。

        Args:
            value (str | None): 字符串配置值
            config_type (str): 配置值类型

        Returns:
            PluginConfigValue: 反序列化后的配置值
        """
        if value is None:
            return None
        if config_type == 'boolean':
            return str(value).lower() in {'1', 'true', 'yes', 'on'}
        if config_type == 'number':
            try:
                return int(value) if float(value).is_integer() else float(value)
            except ValueError:
                return value
        if config_type == 'json':
            try:
                return cast('PluginConfigValue', json.loads(value))
            except json.JSONDecodeError:
                return value
        return value

    @classmethod
    def deserialize_config_value(
        cls,
        value: str | None,
        config_type: str = 'string',
        *,
        secret: bool = False,
    ) -> PluginConfigValue:
        """
        反序列化插件配置值，敏感配置必须是平台加密格式。

        Args:
            value (str | None): 数据库存储值
            config_type (str): 配置类型
            secret (bool): 是否敏感配置

        Returns:
            PluginConfigValue: 反序列化后的配置值

        Raises:
            ValueError: 敏感插件配置不是加密存储格式
        """
        raw_value = value
        if secret and raw_value not in (None, ''):
            if not isinstance(raw_value, str) or not raw_value.startswith(cls.ENCRYPTED_PREFIX):
                raise ValueError('敏感插件配置不是加密存储格式')
            raw_value = CryptoUtil.decrypt(raw_value.removeprefix(cls.ENCRYPTED_PREFIX))

        return cls.deserialize_value(raw_value, config_type)

    @classmethod
    def deserialize_options(cls, value: str | None) -> list[dict[str, PluginConfigValue]]:
        """
        反序列化配置选项。

        Args:
            value (str | None): 配置选项 JSON 字符串

        Returns:
            list[dict[str, PluginConfigValue]]: 配置选项列表
        """
        if not value:
            return []
        try:
            options = json.loads(value)
        except json.JSONDecodeError as exc:
            logger.warning(f'⚠️ 插件配置选项 JSON 解析失败：{exc}')
            return [{'parseError': '配置选项 JSON 解析失败'}]
        if not isinstance(options, list):
            logger.warning('⚠️ 插件配置选项 JSON 内容不是数组')
            return [{'parseError': '配置选项 JSON 内容不是数组'}]
        return cast('list[dict[str, PluginConfigValue]]', options)

    @classmethod
    def validate_update_value(
        cls,
        item: PluginConfigItemManifest,
        value: PluginConfigValue,
    ) -> None:
        """
        校验配置更新值。

        Args:
            item (PluginConfigItemManifest): 插件配置项声明
            value (PluginConfigValue): 待更新配置值

        Returns:
            None: None

        Raises:
            ValueError: 未满足当前函数显式校验的约束时抛出。
        """
        if item.required and value in (None, ''):
            raise ValueError(f'配置 {item.key} 不能为空')
        if item.type == 'boolean' and not isinstance(value, bool):
            raise ValueError(f'配置 {item.key} 必须是布尔值')
        if item.type == 'number' and (not isinstance(value, int | float) or isinstance(value, bool)):
            raise ValueError(f'配置 {item.key} 必须是数字')
        if item.type == 'select' and item.options:
            allowed_values = [option.value for option in item.options]
            if value not in allowed_values:
                raise ValueError(f'配置 {item.key} 不在允许的选项范围内')
        if item.type == 'number':
            cls._validate_number_range(item, value)
        if (
            item.pattern
            and item.type in {'string', 'textarea', 'password'}
            and value not in (None, '')
            and not re.fullmatch(item.pattern, str(value))
        ):
            raise ValueError(f'配置 {item.key} 不匹配正则约束')

    @classmethod
    def _validate_number_range(
        cls,
        item: PluginConfigItemManifest,
        value: int | float,
    ) -> None:
        """
        校验数字配置值范围。

        Args:
            item (PluginConfigItemManifest): 插件配置项声明
            value (int | float): 待更新配置值

        Returns:
            None: None

        Raises:
            ValueError: 未满足当前函数显式校验的约束时抛出。
        """
        if item.min_value is not None and value < item.min_value:
            raise ValueError(f'配置 {item.key} 不能小于 {item.min_value}')
        if item.max_value is not None and value > item.max_value:
            raise ValueError(f'配置 {item.key} 不能大于 {item.max_value}')
