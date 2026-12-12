"""
命令行工具模块：gateway。

公开接口（按定义顺序）:
    GenInfrastructureGateway: 代码生成基础设施网关。
        get_sqlglot_module: 获取 `sqlglot` 模块。
        get_sqlglot_expressions_module: 获取 `sqlglot.expressions` 模块。
        get_async_session_local: 获取异步数据库会话工厂。
        get_page_model: 获取分页模型类型。
        get_database_config: 获取数据库配置对象。
        get_gen_config: 获取代码生成配置对象。
        get_service_exception_class: 获取业务异常类型。
        get_user_vo_module: 获取用户 VO 模块。
        get_gen_vo_module: 获取代码生成 VO 模块。
        get_gen_table_service: 获取代码生成服务类。
        get_gen_table_column_service: 获取代码生成字段服务类。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from importlib import import_module
from typing import Any


class GenInfrastructureGateway:
    """
    代码生成基础设施网关。

    该对象负责延迟加载 sqlglot、数据库会话、分页模型、配置对象、
    业务异常和代码生成服务依赖，供代码生成运行时 facade 与其协作对象统一复用。
    """

    @staticmethod
    def get_sqlglot_module() -> Any:
        """
        获取 `sqlglot` 模块。

        Returns:
            Any: `sqlglot` 模块
        """
        return import_module('sqlglot')

    @staticmethod
    def get_sqlglot_expressions_module() -> Any:
        """
        获取 `sqlglot.expressions` 模块。

        Returns:
            Any: `sqlglot.expressions` 模块
        """
        return import_module('sqlglot.expressions')

    @staticmethod
    def get_async_session_local() -> Any:
        """
        获取异步数据库会话工厂。

        Returns:
            Any: 异步数据库会话工厂
        """
        return import_module('config.database').DataSourceRegistry.session

    @staticmethod
    def get_page_model() -> Any:
        """
        获取分页模型类型。

        Returns:
            Any: 分页模型类型
        """
        return import_module('common.vo').PageModel

    @staticmethod
    def get_database_config() -> Any:
        """
        获取数据库配置对象。

        Returns:
            Any: 数据库配置对象
        """
        return import_module('config.env').DataBaseConfig.default_source

    @staticmethod
    def get_gen_config() -> Any:
        """
        获取代码生成配置对象。

        Returns:
            Any: 代码生成配置对象
        """
        return import_module('config.env').GenConfig

    @staticmethod
    def get_service_exception_class() -> type[Exception]:
        """
        获取业务异常类型。

        Returns:
            type[Exception]: 业务异常类型
        """
        return import_module('exceptions.exception').ServiceException

    @staticmethod
    def get_user_vo_module() -> Any:
        """
        获取用户 VO 模块。

        Returns:
            Any: 用户 VO 模块
        """
        return import_module('module_admin.entity.vo.user_vo')

    @staticmethod
    def get_gen_vo_module() -> Any:
        """
        获取代码生成 VO 模块。

        Returns:
            Any: 代码生成 VO 模块
        """
        return import_module('module_generator.entity.vo.gen_vo')

    @staticmethod
    def get_gen_table_service() -> Any:
        """
        获取代码生成服务类。

        Returns:
            Any: 代码生成服务类
        """
        return import_module('module_generator.service.gen_service').GenTableService

    @staticmethod
    def get_gen_table_column_service() -> Any:
        """
        获取代码生成字段服务类。

        Returns:
            Any: 代码生成字段服务类
        """
        return import_module('module_generator.service.gen_service').GenTableColumnService
