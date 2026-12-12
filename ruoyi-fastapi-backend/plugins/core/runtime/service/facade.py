"""
插件模块：facade。

公开接口（按定义顺序）:
    PluginRuntimeService: 插件应用运行时服务。
        set_dependency_checker: 替换插件依赖检查器。
        refresh_dependency_checker: 刷新插件 Python/npm 依赖检查器。
        list_plugins: 获取本地插件列表。
        list_plugins_with_state: 获取合并数据库状态的本地插件列表。
        get_plugin_info: 获取插件详情。
        get_plugin_info_with_state: 获取包含数据库状态的插件详情。
        check_plugin: 检查插件依赖状态。
        check_plugin_async: 异步检查插件依赖状态。
        check_plugin_dependencies: 检查插件依赖状态。
        health_plugin: 执行插件健康检查。
        diagnose_plugin: 生成插件诊断包。
        get_plugin_config: 获取插件配置。
        export_plugin_config: 导出插件配置快照。
        set_plugin_config: 更新插件配置。
        import_plugin_config: 导入插件配置。
        precheck_plugin_operation: 执行插件操作预检。
        plan_plugins: 生成插件批量操作拓扑计划。
        plan_plugins_async: 异步生成插件批量操作拓扑计划。
        batch_plugins: 批量执行插件安装、启用或升级。
        execute_batch_plugin_item: 执行单个批量插件操作项。
        install_plugin_dependencies: 安装插件依赖。
        install_plugin_dependencies_from_cli: 从 CLI 受控入口安装插件依赖。
        install_plugin_dependencies_from_result: 根据既有依赖检查结果生成计划并执行依赖安装。
        install_plugin_dependencies_from_result_async: 根据既有依赖检查结果异步生成计划并执行依赖安装。
        record_plugin_operation_log: 记录插件操作审计日志。
        record_plugin_failure_state: 记录插件操作失败状态。
        list_plugin_migrations: 查询插件 migration 历史。
        mark_plugin_migration_success: 人工标记插件 migration 为成功。
        mark_plugin_migration_failed: 人工标记插件 migration 为失败。
        install_plugin: 安装插件并按需记录审计日志。
        set_plugin_enabled: 更新插件启停状态并按需记录审计日志。
        uninstall_plugin: 安全卸载插件。
        purge_plugin: 物理清理插件平台元数据并按需记录审计日志。
        upgrade_plugin: 升级插件并按需记录审计日志。
        generate_plugin_docs: 生成插件 Markdown 文档片段。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import asyncio
from collections.abc import Awaitable, Callable, Mapping
from typing import cast

from plugins.core.environment import PLUGIN_RUNTIME_ENVIRONMENT, PluginRuntimeEnvironmentService
from plugins.core.runtime.support import PluginRuntimePayloadBuilder
from plugins.core.types import PluginConfigValue
from plugins.core.validation.dependencies import NpmDependencyInspector, PluginDependencyChecker
from plugins.core.validation.dependency_policy import DependencyInstallPolicyConfig

from .audit import PluginAuditUseCase
from .batch import PluginBatchUseCase
from .config import PluginConfigUseCase
from .context import PluginRuntimeContextService
from .dependencies import PluginDependencyUseCase
from .dependency_container import PluginRuntimeDependencies, PluginRuntimeGatewayOverrides
from .gateway import (
    DefaultPluginCommandRunnerGateway,
    PluginCommandOutputCallback,
    PluginCommandRunnerGateway,
    PluginManagementModelGateway,
    UnavailablePluginAuditGateway,
    UnavailablePluginConfigGateway,
    UnavailablePluginLifecycleStateGateway,
    UnavailablePluginLifecycleUnitOfWorkGateway,
    UnavailablePluginManagementModelGateway,
    UnavailablePluginMigrationExecutionGateway,
    UnavailablePluginMigrationHistoryGateway,
    UnavailablePluginPurgePlanGateway,
    UnavailablePluginStateQueryGateway,
)
from .lifecycle import PluginEnableUseCase, PluginInstallUseCase, PluginPurgeUseCase, PluginUpgradeUseCase
from .lifecycle_lock import NoopPluginLifecycleLock, PluginLifecycleLock
from .migration import MigrationRecoveryStatus, PluginMigrationUseCase
from .precheck import PluginPrecheckUseCase
from .query import PluginQueryUseCase
from .responses import (
    PluginBatchItemExecutionResponse,
    PluginBatchResponse,
    PluginCatalogInfoResponse,
    PluginCatalogListResponse,
    PluginCheckResponse,
    PluginConfigExportResponse,
    PluginConfigImportResponse,
    PluginConfigStateResponse,
    PluginDependencyCheckResponse,
    PluginDependencyInstallResponse,
    PluginDiagnoseResponse,
    PluginDocumentationResponse,
    PluginHealthResponse,
    PluginLifecycleResponse,
    PluginPlanResponse,
    PluginPrecheckResponse,
)
from .tools import PluginToolUseCase


class PluginRuntimeService:
    """
    插件应用运行时服务。

    使用 Facade + 组合式 use case 管理插件查询、检查、生命周期、配置、测试和模板等核心能力。
    数据库状态、管理模型和命令执行等外部依赖通过显式端口注入。
    """

    def __init__(
        self,
        *,
        runtime_environment: PluginRuntimeEnvironmentService | None = None,
        dependency_checker: PluginDependencyChecker | None = None,
        gateways: PluginRuntimeGatewayOverrides | None = None,
        model_gateway: PluginManagementModelGateway | None = None,
        command_gateway: PluginCommandRunnerGateway | None = None,
        lifecycle_lock: PluginLifecycleLock | None = None,
    ) -> None:
        """
        初始化插件应用运行时服务。

        Args:
            runtime_environment (PluginRuntimeEnvironmentService | None): 插件运行时环境服务
            dependency_checker (PluginDependencyChecker | None): 插件依赖检查器
            gateways (PluginRuntimeGatewayOverrides | None): 插件运行时窄端口覆盖项
            model_gateway (PluginManagementModelGateway | None): 插件管理模型工厂网关
            command_gateway (PluginCommandRunnerGateway | None): 插件命令执行网关
            lifecycle_lock (PluginLifecycleLock | None): 插件生命周期操作锁

        Returns:
            None: None
        """
        resolved_environment = runtime_environment or PLUGIN_RUNTIME_ENVIRONMENT
        resolved_dependency_checker = dependency_checker or PluginDependencyChecker(
            npm_inspector=NpmDependencyInspector(frontend_root=resolved_environment.get_frontend_dir()),
            frontend_mode=resolved_environment.get_frontend_mode(),
        )
        gateway_overrides = gateways or PluginRuntimeGatewayOverrides()
        self._replace_dependencies(
            PluginRuntimeDependencies(
                runtime_environment=resolved_environment,
                dependency_checker=resolved_dependency_checker,
                config_gateway=gateway_overrides.config_gateway or UnavailablePluginConfigGateway(),
                audit_gateway=gateway_overrides.audit_gateway or UnavailablePluginAuditGateway(),
                state_query_gateway=gateway_overrides.state_query_gateway or UnavailablePluginStateQueryGateway(),
                migration_history_gateway=(
                    gateway_overrides.migration_history_gateway or UnavailablePluginMigrationHistoryGateway()
                ),
                purge_plan_gateway=gateway_overrides.purge_plan_gateway or UnavailablePluginPurgePlanGateway(),
                lifecycle_state_gateway=(
                    gateway_overrides.lifecycle_state_gateway or UnavailablePluginLifecycleStateGateway()
                ),
                lifecycle_uow_gateway=(
                    gateway_overrides.lifecycle_uow_gateway or UnavailablePluginLifecycleUnitOfWorkGateway()
                ),
                migration_execution_gateway=(
                    gateway_overrides.migration_execution_gateway or UnavailablePluginMigrationExecutionGateway()
                ),
                model_gateway=model_gateway or UnavailablePluginManagementModelGateway(),
                command_gateway=command_gateway or DefaultPluginCommandRunnerGateway(),
            )
        )
        self.lifecycle_lock = lifecycle_lock or NoopPluginLifecycleLock()
        self._background_audit_tasks: set[asyncio.Task[None]] = set()

    def _replace_dependencies(self, dependencies: PluginRuntimeDependencies) -> None:
        """
        替换插件运行时依赖容器并刷新组合 use case。

        Args:
            dependencies (PluginRuntimeDependencies): 新的插件运行时依赖容器

        Returns:
            None: None
        """
        self.dependencies = dependencies
        self.context = PluginRuntimeContextService(dependencies)
        self.audit = PluginAuditUseCase(dependencies)
        self.batch = PluginBatchUseCase(dependencies, runtime_operations=self, context=self.context)
        self.config = PluginConfigUseCase(dependencies, context=self.context)
        self.dependency = PluginDependencyUseCase(dependencies, context=self.context)
        self.enable = PluginEnableUseCase(dependencies, runtime_operations=self, context=self.context)
        self.install = PluginInstallUseCase(dependencies, runtime_operations=self, context=self.context)
        self.migration = PluginMigrationUseCase(dependencies)
        self.precheck = PluginPrecheckUseCase(dependencies, context=self.context)
        self.purge = PluginPurgeUseCase(dependencies, runtime_operations=self, context=self.context)
        self.query = PluginQueryUseCase(dependencies, runtime_operations=self, context=self.context)
        self.tools = PluginToolUseCase(dependencies, context=self.context)
        self.upgrade = PluginUpgradeUseCase(dependencies, runtime_operations=self, context=self.context)

    def set_dependency_checker(self, dependency_checker: PluginDependencyChecker) -> None:
        """
        替换插件依赖检查器。

        Args:
            dependency_checker (PluginDependencyChecker): 新的依赖检查器

        Returns:
            None: None
        """
        self.dependencies.dependency_checker = dependency_checker

    def refresh_dependency_checker(self) -> None:
        """
        刷新插件 Python/npm 依赖检查器。

        Returns:
            None: None
        """
        self.set_dependency_checker(
            PluginDependencyChecker(
                npm_inspector=NpmDependencyInspector(
                    frontend_root=self.dependencies.runtime_environment.get_frontend_dir(),
                ),
                frontend_mode=self.dependencies.runtime_environment.get_frontend_mode(),
            )
        )

    def list_plugins(self) -> PluginCatalogListResponse:
        """
        获取本地插件列表。

        Returns:
            PluginCatalogListResponse: 插件列表负载
        """
        return cast('PluginCatalogListResponse', self.query.list_plugins())

    async def list_plugins_with_state(self) -> PluginCatalogListResponse:
        """
        获取合并数据库状态的本地插件列表。

        Returns:
            PluginCatalogListResponse: 插件列表负载
        """
        return cast('PluginCatalogListResponse', await self.query.list_plugins_with_state())

    def get_plugin_info(self, plugin_id: str) -> PluginCatalogInfoResponse:
        """
        获取插件详情。

        Args:
            plugin_id (str): 插件ID

        Returns:
            PluginCatalogInfoResponse: 插件详情负载
        """
        return cast('PluginCatalogInfoResponse', self.query.get_plugin_info(plugin_id))

    async def get_plugin_info_with_state(self, plugin_id: str) -> PluginCatalogInfoResponse:
        """
        获取包含数据库状态的插件详情。

        Args:
            plugin_id (str): 插件ID

        Returns:
            PluginCatalogInfoResponse: 插件详情负载
        """
        return cast('PluginCatalogInfoResponse', await self.query.get_plugin_info_with_state(plugin_id))

    def check_plugin(self, plugin_id: str | None = None) -> PluginCheckResponse:
        """
        检查插件依赖状态。

        Args:
            plugin_id (str | None): 插件ID，未传入时检查全部插件

        Returns:
            PluginCheckResponse: 插件检查负载
        """
        return cast('PluginCheckResponse', self.query.check_plugin(plugin_id))

    async def check_plugin_async(self, plugin_id: str | None = None) -> PluginCheckResponse:
        """
        异步检查插件依赖状态。

        Args:
            plugin_id (str | None): 插件ID，未传入时检查全部插件

        Returns:
            PluginCheckResponse: 插件检查负载
        """
        return cast('PluginCheckResponse', await self.query.check_plugin_async(plugin_id))

    def check_plugin_dependencies(self, plugin_id: str) -> PluginDependencyCheckResponse:
        """
        检查插件依赖状态。

        Args:
            plugin_id (str): 插件ID

        Returns:
            PluginDependencyCheckResponse: 插件依赖检查负载
        """
        return cast('PluginDependencyCheckResponse', self.query.check_plugin_dependencies(plugin_id))

    async def health_plugin(self, plugin_id: str) -> PluginHealthResponse:
        """
        执行插件健康检查。

        Args:
            plugin_id (str): 插件ID

        Returns:
            PluginHealthResponse: 插件健康检查负载
        """
        return cast('PluginHealthResponse', await self.query.health_plugin(plugin_id))

    async def diagnose_plugin(self, plugin_id: str) -> PluginDiagnoseResponse:
        """
        生成插件诊断包。

        Args:
            plugin_id (str): 插件ID

        Returns:
            PluginDiagnoseResponse: 插件诊断包负载
        """
        return cast('PluginDiagnoseResponse', await self.query.diagnose_plugin(plugin_id))

    async def get_plugin_config(
        self,
        plugin_id: str,
        *,
        reveal_secret: bool = False,
    ) -> PluginConfigStateResponse:
        """
        获取插件配置。

        Args:
            plugin_id (str): 插件ID
            reveal_secret (bool): 是否展示敏感配置原值

        Returns:
            PluginConfigStateResponse: 插件配置负载
        """
        return cast(
            'PluginConfigStateResponse', await self.config.get_plugin_config(plugin_id, reveal_secret=reveal_secret)
        )

    async def export_plugin_config(
        self,
        plugin_id: str,
        *,
        reveal_secret: bool = False,
    ) -> PluginConfigExportResponse:
        """
        导出插件配置快照。

        Args:
            plugin_id (str): 插件ID
            reveal_secret (bool): 是否导出敏感配置明文

        Returns:
            PluginConfigExportResponse: 插件配置导出负载
        """
        return cast(
            'PluginConfigExportResponse', await self.config.export_plugin_config(plugin_id, reveal_secret=reveal_secret)
        )

    async def set_plugin_config(
        self,
        plugin_id: str,
        values: dict[str, PluginConfigValue],
        *,
        audit_operation: str = 'config_set',
        success_message: str = '插件配置已更新',
    ) -> PluginConfigStateResponse:
        """
        更新插件配置。

        Args:
            plugin_id (str): 插件ID
            values (dict[str, PluginConfigValue]): 配置键值
            audit_operation (str): 审计操作类型
            success_message (str): 操作成功提示

        Returns:
            PluginConfigStateResponse: 插件配置更新负载
        """
        return cast(
            'PluginConfigStateResponse',
            await self.config.set_plugin_config(
                plugin_id,
                values,
                audit_operation=audit_operation,
                success_message=success_message,
            ),
        )

    async def import_plugin_config(
        self,
        plugin_id: str,
        values: dict[str, PluginConfigValue],
    ) -> PluginConfigImportResponse:
        """
        导入插件配置。

        Args:
            plugin_id (str): 插件ID
            values (dict[str, PluginConfigValue]): 待导入配置键值

        Returns:
            PluginConfigImportResponse: 插件配置导入负载
        """
        return cast('PluginConfigImportResponse', await self.config.import_plugin_config(plugin_id, values))

    async def precheck_plugin_operation(
        self,
        plugin_id: str,
        operation: str,
    ) -> PluginPrecheckResponse:
        """
        执行插件操作预检。

        Args:
            plugin_id (str): 插件ID
            operation (str): 操作类型

        Returns:
            PluginPrecheckResponse: 插件操作预检负载
        """
        return cast('PluginPrecheckResponse', await self.precheck.precheck_plugin_operation(plugin_id, operation))

    def plan_plugins(
        self,
        operation: str,
        plugin_ids: list[str] | None = None,
    ) -> PluginPlanResponse:
        """
        生成插件批量操作拓扑计划。

        Args:
            operation (str): 批量操作类型
            plugin_ids (list[str] | None): 插件ID列表

        Returns:
            PluginPlanResponse: 插件批量操作拓扑计划负载
        """
        return cast('PluginPlanResponse', self.batch.plan_plugins(operation, plugin_ids))

    async def plan_plugins_async(
        self,
        operation: str,
        plugin_ids: list[str] | None = None,
    ) -> PluginPlanResponse:
        """
        异步生成插件批量操作拓扑计划。

        Args:
            operation (str): 批量操作类型
            plugin_ids (list[str] | None): 插件ID列表

        Returns:
            PluginPlanResponse: 插件批量操作拓扑计划负载
        """
        return cast('PluginPlanResponse', await self.batch.plan_plugins_async(operation, plugin_ids))

    async def batch_plugins(
        self,
        operation: str,
        plugin_ids: list[str] | None = None,
        *,
        dry_run: bool = False,
        continue_on_error: bool = False,
    ) -> PluginBatchResponse:
        """
        批量执行插件安装、启用或升级。

        Args:
            operation (str): 批量操作类型
            plugin_ids (list[str] | None): 插件ID列表
            dry_run (bool): 是否仅预演
            continue_on_error (bool): 失败后是否继续执行后续插件

        Returns:
            PluginBatchResponse: 插件批量执行结果负载
        """
        return cast(
            'PluginBatchResponse',
            await self.batch.batch_plugins(
                operation,
                plugin_ids,
                dry_run=dry_run,
                continue_on_error=continue_on_error,
            ),
        )

    async def execute_batch_plugin_item(
        self,
        operation: str,
        plugin_id: str,
    ) -> PluginBatchItemExecutionResponse:
        """
        执行单个批量插件操作项。

        Args:
            operation (str): 批量操作类型
            plugin_id (str): 插件ID

        Returns:
            PluginBatchItemExecutionResponse: 单插件操作结果负载
        """
        return cast(
            'PluginBatchItemExecutionResponse', await self.batch.execute_batch_plugin_item(operation, plugin_id)
        )

    def install_plugin_dependencies(
        self,
        plugin_id: str,
        *,
        dry_run: bool = False,
        policy_config: DependencyInstallPolicyConfig | None = None,
        confirmed: bool = False,
        record_operation_log: bool = True,
        output_callback: PluginCommandOutputCallback | None = None,
    ) -> PluginDependencyInstallResponse:
        """
        安装插件依赖。

        Args:
            plugin_id (str): 插件ID
            dry_run (bool): 是否仅预演
            policy_config (DependencyInstallPolicyConfig | None): 依赖安装策略配置
            confirmed (bool): 是否已显式确认
            record_operation_log (bool): 是否记录插件操作审计日志
            output_callback (PluginCommandOutputCallback | None): 依赖安装实时输出回调

        Returns:
            PluginDependencyInstallResponse: 插件依赖安装负载
        """
        return self._execute_plugin_dependency_install(
            self.dependency.install_plugin_dependencies,
            plugin_id,
            dry_run=dry_run,
            policy_config=policy_config,
            confirmed=confirmed,
            record_operation_log=record_operation_log,
            output_callback=output_callback,
        )

    def install_plugin_dependencies_from_cli(
        self,
        plugin_id: str,
        *,
        dry_run: bool = False,
        policy_config: DependencyInstallPolicyConfig | None = None,
        confirmed: bool = False,
        record_operation_log: bool = True,
        output_callback: PluginCommandOutputCallback | None = None,
    ) -> PluginDependencyInstallResponse:
        """
        从 CLI 受控入口安装插件依赖。

        该入口可在非开发模式越过运行时能力拦截，但仍必须通过依赖安装
        策略、生产确认及允许列表/锁文件等校验。

        Args:
            plugin_id (str): 插件ID
            dry_run (bool): 是否仅预演
            policy_config (DependencyInstallPolicyConfig | None): 依赖安装策略配置
            confirmed (bool): 是否已显式确认
            record_operation_log (bool): 是否记录插件操作审计日志
            output_callback (PluginCommandOutputCallback | None): 依赖安装实时输出回调

        Returns:
            PluginDependencyInstallResponse: 插件依赖安装负载
        """
        return self._execute_plugin_dependency_install(
            self.dependency.install_plugin_dependencies_from_cli,
            plugin_id,
            dry_run=dry_run,
            policy_config=policy_config,
            confirmed=confirmed,
            record_operation_log=record_operation_log,
            output_callback=output_callback,
        )

    def _execute_plugin_dependency_install(
        self,
        installer: Callable[..., PluginDependencyInstallResponse],
        plugin_id: str,
        *,
        dry_run: bool,
        policy_config: DependencyInstallPolicyConfig | None,
        confirmed: bool,
        record_operation_log: bool,
        output_callback: PluginCommandOutputCallback | None,
    ) -> PluginDependencyInstallResponse:
        """
        调用指定依赖安装入口并统一处理审计日志。

        Args:
            installer (Callable[..., PluginDependencyInstallResponse]): Web/运行时或 CLI 依赖安装入口
            plugin_id (str): 插件ID
            dry_run (bool): 是否仅预演
            policy_config (DependencyInstallPolicyConfig | None): 依赖安装策略配置
            confirmed (bool): 是否已显式确认
            record_operation_log (bool): 是否记录插件操作审计日志
            output_callback (PluginCommandOutputCallback | None): 依赖安装实时输出回调

        Returns:
            PluginDependencyInstallResponse: 插件依赖安装负载
        """
        if output_callback is None:
            dependency_payload = installer(
                plugin_id,
                dry_run=dry_run,
                policy_config=policy_config,
                confirmed=confirmed,
            )
        else:
            dependency_payload = installer(
                plugin_id,
                dry_run=dry_run,
                policy_config=policy_config,
                confirmed=confirmed,
                output_callback=output_callback,
            )
        payload = cast('PluginDependencyInstallResponse', dependency_payload)
        if record_operation_log and not dry_run:
            self._record_plugin_operation_log_sync(payload, dry_run=False, continue_on_error=False)
        return payload

    def _record_plugin_operation_log_sync(
        self,
        payload: Mapping[str, object],
        *,
        dry_run: bool,
        continue_on_error: bool,
    ) -> None:
        """
        从同步入口记录插件操作审计日志。

        Args:
            payload (Mapping[str, object]): 操作结果负载
            dry_run (bool): 是否预演
            continue_on_error (bool): 失败后是否继续

        Returns:
            None: None
        """
        record_coro = self.record_plugin_operation_log(
            payload,
            dry_run=dry_run,
            continue_on_error=continue_on_error,
        )
        try:
            running_loop = asyncio.get_running_loop()
        except RuntimeError:
            asyncio.run(record_coro)
            return
        task = running_loop.create_task(record_coro)
        self._background_audit_tasks.add(task)
        task.add_done_callback(self._background_audit_tasks.discard)

    def install_plugin_dependencies_from_result(
        self,
        plugin_id: str,
        dependency_result: object,
        *,
        dry_run: bool = False,
        discovered_plugin: object | None = None,
        policy_config: DependencyInstallPolicyConfig | None = None,
        confirmed: bool = False,
    ) -> PluginDependencyInstallResponse:
        """
        根据既有依赖检查结果生成计划并执行依赖安装。

        Args:
            plugin_id (str): 插件ID
            dependency_result (object): 依赖检查结果
            dry_run (bool): 是否仅预演
            discovered_plugin (object | None): 已发现插件
            policy_config (DependencyInstallPolicyConfig | None): 依赖安装策略配置
            confirmed (bool): 是否已显式确认

        Returns:
            PluginDependencyInstallResponse: 插件依赖安装负载
        """
        return cast(
            'PluginDependencyInstallResponse',
            self.dependency.install_plugin_dependencies_from_result(
                plugin_id,
                dependency_result,
                dry_run=dry_run,
                discovered_plugin=discovered_plugin,
                policy_config=policy_config,
                confirmed=confirmed,
            ),
        )

    async def install_plugin_dependencies_from_result_async(
        self,
        plugin_id: str,
        dependency_result: object,
        *,
        dry_run: bool = False,
        discovered_plugin: object | None = None,
        policy_config: DependencyInstallPolicyConfig | None = None,
        confirmed: bool = False,
    ) -> PluginDependencyInstallResponse:
        """
        根据既有依赖检查结果异步生成计划并执行依赖安装。

        Args:
            plugin_id (str): 插件ID
            dependency_result (object): 依赖检查结果
            dry_run (bool): 是否仅预演
            discovered_plugin (object | None): 已发现插件
            policy_config (DependencyInstallPolicyConfig | None): 依赖安装策略配置
            confirmed (bool): 是否已显式确认

        Returns:
            PluginDependencyInstallResponse: 插件依赖安装负载
        """
        return cast(
            'PluginDependencyInstallResponse',
            await self.dependency.install_plugin_dependencies_from_result_async(
                plugin_id,
                dependency_result,
                dry_run=dry_run,
                discovered_plugin=discovered_plugin,
                policy_config=policy_config,
                confirmed=confirmed,
            ),
        )

    async def record_plugin_operation_log(
        self,
        payload: Mapping[str, object],
        *,
        dry_run: bool,
        continue_on_error: bool,
    ) -> None:
        """
        记录插件操作审计日志。

        Args:
            payload (Mapping[str, object]): 插件操作结果负载
            dry_run (bool): 是否预演
            continue_on_error (bool): 失败后是否继续

        Returns:
            None: None
        """
        await self.audit.record_plugin_operation_log(
            cast('dict[str, object]', payload),
            dry_run=dry_run,
            continue_on_error=continue_on_error,
        )

    async def record_plugin_failure_state(
        self,
        payload: Mapping[str, object],
        default_message: str,
    ) -> None:
        """
        记录插件操作失败状态。

        Args:
            payload (Mapping[str, object]): 插件操作返回负载
            default_message (str): 缺省失败信息

        Returns:
            None: None
        """
        await self.audit.record_plugin_failure_state(cast('dict[str, object]', payload), default_message)

    async def list_plugin_migrations(
        self,
        plugin_id: str,
        status: str | None = None,
    ) -> dict[str, object]:
        """
        查询插件 migration 历史。

        Args:
            plugin_id (str): 插件ID
            status (str | None): 执行状态

        Returns:
            dict[str, object]: 插件 migration 历史负载
        """
        return await self.migration.list_plugin_migrations(plugin_id, status)

    async def mark_plugin_migration_success(
        self,
        plugin_id: str,
        migration_path: str,
        *,
        note: str | None = None,
        record_operation_log: bool = True,
    ) -> dict[str, object]:
        """
        人工标记插件 migration 为成功。

        Args:
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            note (str | None): 人工恢复备注
            record_operation_log (bool): 是否记录插件操作审计日志

        Returns:
            dict[str, object]: 插件 migration 状态标记负载
        """
        return await self._mark_plugin_migration_status(
            plugin_id,
            migration_path,
            'success',
            note=note,
            record_operation_log=record_operation_log,
        )

    async def mark_plugin_migration_failed(
        self,
        plugin_id: str,
        migration_path: str,
        *,
        note: str | None = None,
        record_operation_log: bool = True,
    ) -> dict[str, object]:
        """
        人工标记插件 migration 为失败。

        Args:
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            note (str | None): 人工恢复备注
            record_operation_log (bool): 是否记录插件操作审计日志

        Returns:
            dict[str, object]: 插件 migration 状态标记负载
        """
        return await self._mark_plugin_migration_status(
            plugin_id,
            migration_path,
            'failed',
            note=note,
            record_operation_log=record_operation_log,
        )

    async def _mark_plugin_migration_status(
        self,
        plugin_id: str,
        migration_path: str,
        status: MigrationRecoveryStatus,
        *,
        note: str | None,
        record_operation_log: bool,
    ) -> dict[str, object]:
        """
        在生命周期锁内人工标记插件 migration 状态。

        Args:
            plugin_id (str): 插件ID
            migration_path (str): migration 相对路径
            status (MigrationRecoveryStatus): 目标状态
            note (str | None): 人工恢复备注
            record_operation_log (bool): 是否记录插件操作审计日志

        Returns:
            dict[str, object]: 插件 migration 状态标记负载
        """
        operation = f'migration_mark_{status}'
        async with self.lifecycle_lock.lock(plugin_id, operation) as lock_result:
            if not lock_result.acquired:
                return cast(
                    'dict[str, object]',
                    PluginRuntimePayloadBuilder.build_invalid_operation_payload(
                        plugin_id,
                        operation,
                        message=lock_result.message,
                    ),
                )
            payload = await self.migration.mark_plugin_migration_status(
                plugin_id,
                migration_path,
                status,
                note=note,
            )

        if record_operation_log and payload.get('ok') is True:
            await self.record_plugin_operation_log(payload, dry_run=False, continue_on_error=False)

        return payload

    async def install_plugin(
        self,
        plugin_id: str,
        *,
        dry_run: bool = False,
        record_operation_log: bool = True,
        operated_by: str | None = None,
    ) -> PluginLifecycleResponse:
        """
        安装插件并按需记录审计日志。

        Args:
            plugin_id (str): 插件ID
            dry_run (bool): 是否仅预演
            record_operation_log (bool): 是否记录插件操作审计日志
            operated_by (str | None): 操作者用户名，非预演时写入审计日志

        Returns:
            PluginLifecycleResponse: 插件安装结果负载
        """
        return await self._run_with_lifecycle_lock(
            plugin_id,
            'install',
            dry_run=dry_run,
            operation=lambda: self.install.install_plugin(
                plugin_id,
                dry_run=dry_run,
                record_operation_log=record_operation_log,
                operated_by=operated_by,
            ),
        )

    async def set_plugin_enabled(
        self,
        plugin_id: str,
        *,
        enabled: bool,
        dry_run: bool = False,
        record_operation_log: bool = True,
    ) -> PluginLifecycleResponse:
        """
        更新插件启停状态并按需记录审计日志。

        Args:
            plugin_id (str): 插件ID
            enabled (bool): 是否启用
            dry_run (bool): 是否仅预演
            record_operation_log (bool): 是否记录插件操作审计日志

        Returns:
            PluginLifecycleResponse: 插件启停结果负载
        """
        operation = 'enable' if enabled else 'disable'
        return await self._run_with_lifecycle_lock(
            plugin_id,
            operation,
            dry_run=dry_run,
            operation=lambda: self.enable.set_plugin_enabled(
                plugin_id,
                enabled=enabled,
                dry_run=dry_run,
                record_operation_log=record_operation_log,
            ),
        )

    async def uninstall_plugin(
        self,
        plugin_id: str,
        *,
        dry_run: bool = False,
        record_operation_log: bool = True,
        operated_by: str | None = None,
    ) -> PluginLifecycleResponse:
        """
        安全卸载插件。

        Args:
            plugin_id (str): 插件ID
            dry_run (bool): 是否仅预演
            record_operation_log (bool): 是否记录插件操作审计日志
            operated_by (str | None): 操作者用户名，非预演时写入审计日志

        Returns:
            PluginLifecycleResponse: 插件卸载结果负载
        """
        return await self._run_with_lifecycle_lock(
            plugin_id,
            'uninstall',
            dry_run=dry_run,
            operation=lambda: self.enable.uninstall_plugin(
                plugin_id,
                dry_run=dry_run,
                record_operation_log=record_operation_log,
                operated_by=operated_by,
            ),
        )

    async def purge_plugin(
        self,
        plugin_id: str,
        *,
        dry_run: bool = False,
        record_operation_log: bool = True,
        operated_by: str | None = None,
    ) -> PluginLifecycleResponse:
        """
        物理清理插件平台元数据并按需记录审计日志。

        Args:
            plugin_id (str): 插件ID
            dry_run (bool): 是否仅预演
            record_operation_log (bool): 是否记录插件操作审计日志
            operated_by (str | None): 操作者用户名，非预演时写入审计日志

        Returns:
            PluginLifecycleResponse: 插件物理清理结果负载
        """
        return await self._run_with_lifecycle_lock(
            plugin_id,
            'purge',
            dry_run=dry_run,
            operation=lambda: self.purge.purge_plugin(
                plugin_id,
                dry_run=dry_run,
                record_operation_log=record_operation_log,
                operated_by=operated_by,
            ),
        )

    async def upgrade_plugin(
        self,
        plugin_id: str,
        *,
        dry_run: bool = False,
        record_operation_log: bool = True,
        operated_by: str | None = None,
    ) -> PluginLifecycleResponse:
        """
        升级插件并按需记录审计日志。

        Args:
            plugin_id (str): 插件ID
            dry_run (bool): 是否仅预演
            record_operation_log (bool): 是否记录插件操作审计日志
            operated_by (str | None): 操作者用户名，非预演时写入审计日志

        Returns:
            PluginLifecycleResponse: 插件升级结果负载
        """
        return await self._run_with_lifecycle_lock(
            plugin_id,
            'upgrade',
            dry_run=dry_run,
            operation=lambda: self.upgrade.upgrade_plugin(
                plugin_id,
                dry_run=dry_run,
                record_operation_log=record_operation_log,
                operated_by=operated_by,
            ),
        )

    async def _run_with_lifecycle_lock(
        self,
        plugin_id: str,
        lock_operation: str,
        *,
        dry_run: bool,
        operation: Callable[[], Awaitable[PluginLifecycleResponse]],
    ) -> PluginLifecycleResponse:
        """
        在插件生命周期分布式锁内执行写操作。

        Args:
            plugin_id (str): 插件ID
            lock_operation (str): 锁定的操作类型
            dry_run (bool): 是否仅预演
            operation (Callable[[], Awaitable[PluginLifecycleResponse]]): 实际操作

        Returns:
            PluginLifecycleResponse: 插件生命周期操作结果
        """
        if dry_run:
            return await operation()
        async with self.lifecycle_lock.lock(plugin_id, lock_operation) as lock_result:
            if not lock_result.acquired:
                return cast(
                    'PluginLifecycleResponse',
                    PluginRuntimePayloadBuilder.build_invalid_operation_payload(
                        plugin_id,
                        lock_operation,
                        message=lock_result.message,
                    ),
                )
            return await operation()

    def generate_plugin_docs(self, plugin_id: str) -> PluginDocumentationResponse:
        """
        生成插件 Markdown 文档片段。

        Args:
            plugin_id (str): 插件ID

        Returns:
            PluginDocumentationResponse: 插件文档生成负载
        """
        return self.tools.generate_plugin_docs(plugin_id)
