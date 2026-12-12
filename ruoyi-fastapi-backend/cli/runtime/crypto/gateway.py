"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    CryptoInfrastructureGateway: 传输加密基础设施网关。
        get_serialization_module: 获取 cryptography 序列化模块。
        get_rsa_module: 获取 RSA 非对称算法模块。
        get_transport_crypto_config: 获取传输加密配置对象。
        get_transport_crypto_util: 获取传输加密工具类。
        get_transport_key_provider: 获取传输加密密钥提供者。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from typing import Any


class CryptoInfrastructureGateway:
    """
    传输加密基础设施网关。

    该对象负责延迟加载 cryptography、环境配置和传输加密工具依赖，
    供传输加密运行时 facade 与其协作对象统一复用。
    """

    @staticmethod
    def get_serialization_module() -> Any:
        """
        获取 cryptography 序列化模块。

        Returns:
            Any: 序列化模块
        """
        return import_module('cryptography.hazmat.primitives.serialization')

    @staticmethod
    def get_rsa_module() -> Any:
        """
        获取 RSA 非对称算法模块。

        Returns:
            Any: RSA 模块
        """
        return import_module('cryptography.hazmat.primitives.asymmetric.rsa')

    @staticmethod
    def get_transport_crypto_config() -> Any:
        """
        获取传输加密配置对象。

        Returns:
            Any: 传输加密配置对象
        """
        return import_module('config.env').TransportCryptoConfig

    @staticmethod
    def get_transport_crypto_util() -> Any:
        """
        获取传输加密工具类。

        Returns:
            Any: 传输加密工具类
        """
        return import_module('utils.transport_crypto_util').TransportCryptoUtil

    @staticmethod
    def get_transport_key_provider() -> Any:
        """
        获取传输加密密钥提供者。

        Returns:
            Any: 传输加密密钥提供者
        """
        return import_module('utils.transport_crypto_util').TransportKeyProvider
