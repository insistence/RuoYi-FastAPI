"""
命令行工具模块：controller。

公开接口（按定义顺序）:
    GenCommandController: 代码生成命令控制器。
        import_table: 导入数据库表到代码生成业务表。
        list_tables: 查看代码生成业务表列表。
        list_db_tables: 查看数据库中可导入的物理表列表。
        show_detail: 查看单个代码生成业务表详情。
        create_table: 根据建表 SQL 创建表结构并导入代码生成业务表。
        preview: 预览指定业务表的代码生成结果。
        export: 导出代码生成结果。
        sync_db: 同步指定业务表的数据库表结构。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.core import (
    DEFAULT_CORE_SERVICES,
    CliContextFactory,
    CliExecutionService,
)
from cli.runtime.gen import GEN_RUNTIME, GenRuntimeService

from .presenter import GenCommandPresenter


class GenCommandController:
    """
    代码生成命令控制器。

    该控制器负责组织 `gen` 命令组的上下文准备、runtime 调用、
    payload 注入，以及基于输出格式选择 presenter 或直接返回 JSON。

    Attributes:
        context_factory: CLI 上下文工厂
        execution_service: CLI 执行服务
        presenter: 代码生成命令文本渲染器
    """

    def __init__(
        self,
        *,
        context_factory: CliContextFactory | None = None,
        execution_service: CliExecutionService | None = None,
        presenter: GenCommandPresenter | None = None,
        runtime_service: GenRuntimeService | None = None,
    ) -> None:
        """
        初始化代码生成命令控制器。

        Args:
            context_factory (CliContextFactory | None): CLI 上下文工厂
            execution_service (CliExecutionService | None): CLI 执行服务
            presenter (GenCommandPresenter | None): 代码生成命令文本渲染器
            runtime_service (GenRuntimeService | None): 代码生成运行时服务

        Returns:
            None: None
        """
        self.context_factory = context_factory or DEFAULT_CORE_SERVICES.context_factory
        self.execution_service = execution_service or DEFAULT_CORE_SERVICES.execution_service
        self.presenter = presenter or GenCommandPresenter()
        self.runtime_service = runtime_service or GEN_RUNTIME

    def import_table(
        self,
        table_names: list[str],
        env: str,
        output: str,
        allow_prod: bool,
        yes: bool,
        dry_run: bool,
    ) -> None:
        """
        导入数据库表到代码生成业务表。

        Args:
            table_names (list[str]): 待导入表名列表
            env (str): 当前命令运行环境
            output (str): 输出格式
            allow_prod (bool): 是否允许生产环境危险命令
            yes (bool): 是否跳过确认
            dry_run (bool): 是否演练执行

        Returns:
            None: None
        """
        ctx = self.context_factory.build_dangerous(
            env,
            output,
            allow_prod,
            yes,
            dry_run,
            command_name='gen import-table',
        )
        payload = self.execution_service.run_async(self.runtime_service.import_tables(table_names, dry_run=dry_run))
        payload['env'] = ctx.env
        self.execution_service.complete_payload(ctx, payload)

    def list_tables(
        self,
        env: str,
        output: str,
        *,
        table_name: str,
        table_comment: str,
        paged: bool,
        page_num: int,
        page_size: int,
    ) -> None:
        """
        查看代码生成业务表列表。

        Args:
            env (str): 当前命令运行环境
            output (str): 输出格式
            table_name (str): 表名称过滤条件
            table_comment (str): 表描述过滤条件
            paged (bool): 是否启用分页
            page_num (int): 页码
            page_size (int): 每页数量

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.execution_service.run_async(
            self.runtime_service.list_gen_tables(
                table_name=table_name,
                table_comment=table_comment,
                paged=paged,
                page_num=page_num,
                page_size=page_size,
            )
        )
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=lambda data: self.presenter.build_gen_table_list_text(data, db_mode=False),
            text_condition=lambda data: data.get('ok', False),
        )

    def list_db_tables(
        self,
        env: str,
        output: str,
        *,
        table_name: str,
        table_comment: str,
        paged: bool,
        page_num: int,
        page_size: int,
    ) -> None:
        """
        查看数据库中可导入的物理表列表。

        Args:
            env (str): 当前命令运行环境
            output (str): 输出格式
            table_name (str): 表名称过滤条件
            table_comment (str): 表描述过滤条件
            paged (bool): 是否启用分页
            page_num (int): 页码
            page_size (int): 每页数量

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.execution_service.run_async(
            self.runtime_service.list_gen_db_tables(
                table_name=table_name,
                table_comment=table_comment,
                paged=paged,
                page_num=page_num,
                page_size=page_size,
            )
        )
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=lambda data: self.presenter.build_gen_table_list_text(data, db_mode=True),
            text_condition=lambda data: data.get('ok', False),
        )

    def show_detail(
        self,
        table_id: int,
        env: str,
        output: str,
    ) -> None:
        """
        查看单个代码生成业务表详情。

        Args:
            table_id (int): 业务表 ID
            env (str): 当前命令运行环境
            output (str): 输出格式

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.execution_service.run_async(self.runtime_service.get_gen_table_detail(table_id))
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_gen_detail_text,
            text_condition=lambda data: 'error' not in data,
        )

    def create_table(
        self,
        env: str,
        output: str,
        allow_prod: bool,
        yes: bool,
        dry_run: bool,
        *,
        sql: str,
        sql_file: str,
    ) -> None:
        """
        根据建表 SQL 创建表结构并导入代码生成业务表。

        Args:
            env (str): 当前命令运行环境
            output (str): 输出格式
            allow_prod (bool): 是否允许生产环境危险命令
            yes (bool): 是否跳过确认
            dry_run (bool): 是否演练执行
            sql (str): 直接传入的 SQL 文本
            sql_file (str): SQL 文件路径

        Returns:
            None: None
        """
        ctx = self.context_factory.build_dangerous(
            env,
            output,
            allow_prod,
            yes,
            dry_run,
            command_name='gen create-table',
        )
        payload = self.execution_service.run_async(self.runtime_service.create_tables(sql, sql_file, dry_run=dry_run))
        payload['env'] = ctx.env
        self.execution_service.complete_payload(ctx, payload)

    def preview(
        self,
        table_id: int,
        env: str,
        output: str,
    ) -> None:
        """
        预览指定业务表的代码生成结果。

        Args:
            table_id (int): 业务表 ID
            env (str): 当前命令运行环境
            output (str): 输出格式

        Returns:
            None: None
        """
        ctx = self.context_factory.build_readonly(env, output)
        payload = self.execution_service.run_async(self.runtime_service.preview_code(table_id))
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_gen_preview_text,
            text_condition=lambda data: data.get('ok', False),
        )

    def export(
        self,
        table_names: list[str],
        env: str,
        output: str,
        allow_prod: bool,
        yes: bool,
        dry_run: bool,
        *,
        mode: str,
        output_file: str,
    ) -> None:
        """
        导出代码生成结果。

        Args:
            table_names (list[str]): 业务表名称列表
            env (str): 当前命令运行环境
            output (str): 输出格式
            allow_prod (bool): 是否允许生产环境危险命令
            yes (bool): 是否跳过确认
            dry_run (bool): 是否演练执行
            mode (str): 导出模式
            output_file (str): zip 导出目标文件路径

        Returns:
            None: None
        """
        ctx = self.context_factory.build_dangerous(
            env,
            output,
            allow_prod,
            yes,
            dry_run,
            command_name='gen export',
        )
        payload = self.execution_service.run_async(
            self.runtime_service.export_code(table_names, mode=mode, output_file=output_file, dry_run=dry_run)
        )
        payload['env'] = ctx.env
        self.execution_service.complete_payload_with_text(
            ctx,
            payload,
            text_builder=self.presenter.build_gen_export_text,
            text_condition=lambda data: data.get('ok', False),
        )

    def sync_db(
        self,
        table_name: str,
        env: str,
        output: str,
        allow_prod: bool,
        yes: bool,
    ) -> None:
        """
        同步指定业务表的数据库表结构。

        Args:
            table_name (str): 业务表名称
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
            command_name='gen sync-db',
        )
        payload = self.execution_service.run_async(self.runtime_service.sync_gen_table_from_db(table_name))
        payload['env'] = ctx.env
        self.execution_service.complete_payload(ctx, payload)
