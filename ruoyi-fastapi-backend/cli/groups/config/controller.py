"""
命令行工具模块：controller。

公开接口（按定义顺序）:
    ConfigCommandController: 参数配置命令控制器。
        list_configs: 查看参数配置列表。
        get_config: 查看单个参数配置详情。
        set_config: 新增或更新单个参数配置。
        sync_cache: 刷新参数配置缓存。
        doctor: 诊断参数配置数据库与缓存是否一致。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Literal

from cli.core import (
    DEFAULT_CORE_SERVICES,
    CliContextFactory,
    CliExecutionService,
)
from cli.runtime.config import CONFIG_RUNTIME, ConfigRuntimeService

from .presenter import ConfigCommandPresenter


class ConfigCommandController:
    """
    参数配置命令控制器。

    该控制器负责组织 `config` 命令组的上下文准备、runtime 调用、
    payload 注入，以及基于输出格式选择 presenter 或直接返回 JSON。

    Attributes:
        context_factory: CLI 上下文工厂
        execution_service: CLI 执行服务
        presenter: 参数配置命令文本渲染器
    """

    def __init__(
        self,
        *,
        context_factory: CliContextFactory | None = None,
        execution_service: CliExecutionService | None = None,
        presenter: ConfigCommandPresenter | None = None,
        runtime_service: ConfigRuntimeService | None = None,
    ) -> None:
        """
        初始化参数配置命令控制器。

        Args:
            context_factory (CliContextFactory | None): CLI 上下文工厂
            execution_service (CliExecutionService | None): CLI 执行服务
            presenter (ConfigCommandPresenter | None): 参数配置命令文本渲染器
            runtime_service (ConfigRuntimeService | None): 参数配置运行时服务

        Returns:
            None: None
        """
        self.context_factory = context_factory or DEFAULT_CORE_SERVICES.context_factory
        self.execution_service = execution_service or DEFAULT_CORE_SERVICES.execution_service
        self.presenter = presenter or ConfigCommandPresenter()
        self.runtime_service = runtime_service or CONFIG_RUNTIME

    def list_configs(
        self,
        env: str,
        output: str,
        *,
        config_name: str,
        config_key: str,
        config_type: Literal['Y', 'N'] | None,
        begin_date: str,
        end_date: str,
        paged: bool,
        page_num: int,
        page_size: int,
    ) -> None:
        """
        查看参数配置列表。

        Args:
            env (str): 当前命令运行环境
            output (str): 输出格式
            config_name (str): 参数名称过滤条件
            config_key (str): 参数键名过滤条件
            config_type (Literal['Y', 'N'] | None): 参数类型过滤条件
            begin_date (str): 查询开始日期
            end_date (str): 查询结束日期
            paged (bool): 是否启用分页
            page_num (int): 页码
            page_size (int): 每页数量

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.execution_service.run_async(
            self.runtime_service.list_configs(
                config_name=config_name,
                config_key=config_key,
                config_type=config_type,
                begin_date=begin_date,
                end_date=end_date,
                paged=paged,
                page_num=page_num,
                page_size=page_size,
            )
        )
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_config_list_text,
            text_condition=lambda data: data.get('ok', False),
        )

    def get_config(
        self,
        config_key: str,
        env: str,
        output: str,
        *,
        source: Literal['db', 'cache', 'both'],
    ) -> None:
        """
        查看单个参数配置详情。

        Args:
            config_key (str): 需要查询的参数键名
            env (str): 当前命令运行环境
            output (str): 输出格式
            source (Literal['db', 'cache', 'both']): 配置读取来源

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.execution_service.run_async(self.runtime_service.get_config(config_key, source=source))
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_config_get_text,
            text_condition=lambda data: data.get('ok', False),
        )

    def set_config(
        self,
        config_key: str,
        env: str,
        output: str,
        allow_prod: bool,
        yes: bool,
        dry_run: bool,
        *,
        value: str,
        name: str | None,
        config_type: Literal['Y', 'N'] | None,
        remark: str | None,
    ) -> None:
        """
        新增或更新单个参数配置。

        Args:
            config_key (str): 需要写入的参数键名
            env (str): 当前命令运行环境
            output (str): 输出格式
            allow_prod (bool): 是否允许生产环境危险命令
            yes (bool): 是否跳过确认
            dry_run (bool): 是否演练执行
            value (str): 参数键值
            name (str | None): 参数名称
            config_type (Literal['Y', 'N'] | None): 参数类型
            remark (str | None): 参数备注

        Returns:
            None: None
        """
        ctx = self.context_factory.build_dangerous(
            env,
            output,
            allow_prod,
            yes,
            dry_run,
            command_name='config set',
        )
        payload = self.execution_service.run_async(
            self.runtime_service.set_config(
                config_key,
                value,
                config_name=name,
                config_type=config_type,
                remark=remark,
                dry_run=dry_run,
            )
        )
        payload['env'] = ctx.env
        self.execution_service.complete_payload(ctx, payload)

    def sync_cache(
        self,
        env: str,
        output: str,
        allow_prod: bool,
        yes: bool,
    ) -> None:
        """
        刷新参数配置缓存。

        Args:
            env (str): 当前命令运行环境
            output (str): 输出格式
            allow_prod (bool): 是否允许生产环境危险命令
            yes (bool): 是否跳过确认

        Returns:
            None: None
        """
        ctx = self.context_factory.build_dangerous(
            env,
            output,
            allow_prod,
            yes,
            False,
            command_name='config sync-cache',
        )
        payload = self.execution_service.run_async(self.runtime_service.sync_config_cache())
        payload['env'] = ctx.env
        self.execution_service.complete_payload(ctx, payload)

    def doctor(
        self,
        env: str,
        output: str,
        *,
        sample_limit: int,
    ) -> None:
        """
        诊断参数配置数据库与缓存是否一致。

        Args:
            env (str): 当前命令运行环境
            output (str): 输出格式
            sample_limit (int): 问题示例键名输出上限

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.execution_service.run_async(self.runtime_service.diagnose_config(sample_limit=sample_limit))
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_config_doctor_text,
            text_condition=lambda data: 'error' not in data,
        )
