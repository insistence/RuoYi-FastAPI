"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    OidcInfrastructureGateway: OIDC 基础设施网关
        get_data_source_registry: 获取数据源注册表
        get_oidc_config: 获取 OIDC 配置对象
        get_redis_util: 获取 Redis 工具类
        get_runtime_service: 获取 OIDC 运行时服务
        get_key_management_service: 获取 OIDC 签名密钥管理服务

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from typing import Any


class OidcInfrastructureGateway:
    """
    OIDC 基础设施网关

    该对象负责延迟加载 OIDC CLI 所需的数据库、Redis、运行时检查
    与签名密钥管理依赖。
    """

    @staticmethod
    def get_data_source_registry() -> Any:
        """
        获取数据源注册表

        Returns:
            Any: 数据源注册表
        """
        return import_module('config.database').DataSourceRegistry

    @staticmethod
    def get_oidc_config() -> Any:
        """
        获取 OIDC 配置对象

        Returns:
            Any: OIDC 配置对象
        """
        return import_module('config.env').OidcConfig

    @staticmethod
    def get_redis_util() -> Any:
        """
        获取 Redis 工具类

        Returns:
            Any: Redis 工具类
        """
        return import_module('config.get_redis').RedisUtil

    @staticmethod
    def get_runtime_service() -> Any:
        """
        获取 OIDC 运行时服务

        Returns:
            Any: OIDC 运行时服务类
        """
        return import_module('module_identity.service.runtime_service').OidcRuntimeService

    @staticmethod
    def get_key_management_service() -> Any:
        """
        获取 OIDC 签名密钥管理服务

        Returns:
            Any: OIDC 签名密钥管理服务类
        """
        return import_module('module_identity.service.key_service').OidcKeyManagementService
