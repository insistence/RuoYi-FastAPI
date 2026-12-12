"""
插件模块：plugin deps。

公开接口（按定义顺序）:
    PluginDependencyVersionMatcher: 插件依赖版本匹配器。
        is_satisfied: 判断插件版本是否满足约束。
    PluginDependencyCheckItem: 插件间依赖检查项。
        ok: 判断插件依赖检查项是否通过。
    PluginDependencyCheckResult: 插件间依赖检查结果。
        ok: 判断插件间依赖是否整体通过。
        failed_items: 获取失败的插件依赖检查项。
    PluginDependencyPlanBlocker: 插件批量操作计划阻塞项。
    PluginDependencyPlanItem: 插件批量操作计划项。
        ready: 判断当前计划项是否可执行。
    PluginDependencyPlan: 插件批量操作拓扑计划。
        ok: 判断插件批量操作计划是否可执行。
    PluginDependencyChecker: 插件间依赖检查器。
        check_manifest: 检查单个插件清单的插件间依赖。
        check_enabled_dependents: 检查指定插件是否仍被已启用插件依赖。
    PluginDependencyGraph: 插件依赖图。
        find_cycle_from: 查找从指定插件出发的循环依赖路径。
        find_direct_dependents: 查找直接依赖指定插件的插件。
    PluginDependencyPlanBuilder: 插件批量操作拓扑计划生成器。
        build_plan: 构建插件批量操作拓扑计划。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass  # noqa: I001
from typing import Literal

from plugins.core.discovery.scanner import DiscoveredPlugin
from plugins.core.manifest.schema import PluginDependencyManifest, PluginManifest
from plugins.core.state import PluginStateResolver
from plugins.core.types import PluginStateRecord
from plugins.core.validation.dependencies import DependencyRequirementParser, ParsedDependency
from plugins.core.validation.versioning import PluginVersionConstraintMatcher


PluginDependencyStatus = Literal[
    'satisfied',
    'missing',
    'not_installed',
    'disabled',
    'version_unsatisfied',
    'cycle',
    'dependent',
]
PluginBatchOperation = Literal['install', 'enable', 'upgrade', 'uninstall', 'purge']
PluginDependencyPlanBlockerStatus = Literal[
    'missing',
    'not_installed',
    'disabled',
    'version_unsatisfied',
    'source_version_unsatisfied',
    'cycle',
    'unknown_operation',
]


class PluginDependencyVersionMatcher:
    """
    插件依赖版本匹配器。

    使用 Matcher 模式将插件依赖声明中的版本约束转换为统一版本匹配逻辑，
    避免检查器和计划构建器分别解析约束。
    """

    @staticmethod
    def is_satisfied(installed_version: str | None, version_constraint: str | None) -> bool:
        """
        判断插件版本是否满足约束。

        Args:
            installed_version (str | None): 已安装或源码版本
            version_constraint (str | None): 版本约束

        Returns:
            bool: 是否满足
        """
        if not version_constraint:
            return True
        parsed_dependency = PluginDependencyVersionMatcher._parse_constraint(version_constraint)
        return PluginVersionConstraintMatcher.is_satisfied(
            installed_version,
            parsed_dependency.operator,
            parsed_dependency.version,
        )

    @staticmethod
    def _parse_constraint(version_constraint: str) -> ParsedDependency:
        """
        解析插件版本约束。

        Args:
            version_constraint (str): 版本约束

        Returns:
            ParsedDependency: 已解析依赖声明
        """
        normalized_constraint = version_constraint.strip()
        if normalized_constraint.startswith(('>=', '<=', '==', '!=', '>', '<', '=', '^', '~')):
            return DependencyRequirementParser.parse(f'plugin{normalized_constraint}')

        parsed_dependency = DependencyRequirementParser.parse(f'plugin=={normalized_constraint}')
        return parsed_dependency


@dataclass(frozen=True)
class PluginDependencyCheckItem:
    """插件间依赖检查项。"""

    plugin_id: str
    dependency_id: str
    required_version: str | None
    installed_version: str | None
    status: PluginDependencyStatus
    message: str

    @property
    def ok(self) -> bool:
        """
        判断插件依赖检查项是否通过。

        Returns:
            bool: 是否通过
        """
        return self.status == 'satisfied'


@dataclass(frozen=True)
class PluginDependencyCheckResult:
    """插件间依赖检查结果。"""

    plugin_id: str
    items: list[PluginDependencyCheckItem]

    @property
    def ok(self) -> bool:
        """
        判断插件间依赖是否整体通过。

        Returns:
            bool: 是否通过
        """
        return all(item.ok for item in self.items)

    @property
    def failed_items(self) -> list[PluginDependencyCheckItem]:
        """
        获取失败的插件依赖检查项。

        Returns:
            list[PluginDependencyCheckItem]: 失败检查项列表
        """
        return [item for item in self.items if not item.ok]


@dataclass(frozen=True)
class PluginDependencyPlanBlocker:
    """插件批量操作计划阻塞项。"""

    plugin_id: str
    dependency_id: str
    status: PluginDependencyPlanBlockerStatus
    message: str


@dataclass(frozen=True)
class PluginDependencyPlanItem:
    """插件批量操作计划项。"""

    plugin_id: str
    name: str
    version: str
    operation: PluginBatchOperation
    order: int
    requested: bool
    dependencies: list[str]
    installed_version: str | None
    enabled: str | None
    status: str | None
    blockers: list[PluginDependencyPlanBlocker]

    @property
    def ready(self) -> bool:
        """
        判断当前计划项是否可执行。

        Returns:
            bool: 是否可执行
        """
        return not self.blockers


@dataclass(frozen=True)
class PluginDependencyPlan:
    """插件批量操作拓扑计划。"""

    operation: PluginBatchOperation
    requested_plugin_ids: list[str]
    ordered_plugin_ids: list[str]
    items: list[PluginDependencyPlanItem]
    blockers: list[PluginDependencyPlanBlocker]

    @property
    def ok(self) -> bool:
        """
        判断插件批量操作计划是否可执行。

        Returns:
            bool: 是否可执行
        """
        return not self.blockers


class PluginDependencyChecker:
    """
    插件间依赖检查器。

    使用 Checker 模式校验插件之间的存在性、安装状态、启用状态、版本约束和循环依赖。
    """

    def __init__(
        self,
        discovered_plugins: list[DiscoveredPlugin],
        database_plugins: list[PluginStateRecord] | None = None,
    ) -> None:
        """
        初始化插件间依赖检查器。

        Args:
            discovered_plugins (list[DiscoveredPlugin]): 已发现插件列表
            database_plugins (list[PluginStateRecord] | None): 数据库插件状态列表

        Returns:
            None: None
        """
        self.discovered_plugin_map = {plugin.manifest.id: plugin for plugin in discovered_plugins}
        self.database_plugin_map = {plugin.plugin_id: plugin for plugin in database_plugins or []}

    def check_manifest(self, manifest: PluginManifest) -> PluginDependencyCheckResult:
        """
        检查单个插件清单的插件间依赖。

        Args:
            manifest (PluginManifest): 插件清单

        Returns:
            PluginDependencyCheckResult: 插件间依赖检查结果
        """
        items = [self._check_dependency(manifest.id, dependency) for dependency in manifest.dependencies.plugins]
        items.extend(self._check_cycles(manifest.id))

        return PluginDependencyCheckResult(plugin_id=manifest.id, items=items)

    def check_enabled_dependents(self, plugin_id: str) -> PluginDependencyCheckResult:
        """
        检查指定插件是否仍被已启用插件依赖。

        Args:
            plugin_id (str): 被停用或卸载的插件ID

        Returns:
            PluginDependencyCheckResult: 被依赖方检查结果
        """
        target_plugin = self.discovered_plugin_map.get(plugin_id)
        target_database_plugin = self.database_plugin_map.get(plugin_id)
        installed_version = self._resolve_installed_version(target_plugin, target_database_plugin)
        items: list[PluginDependencyCheckItem] = []
        for dependent_id, dependency in PluginDependencyGraph(self.discovered_plugin_map).find_direct_dependents(
            plugin_id
        ):
            database_plugin = self.database_plugin_map.get(dependent_id)
            if not getattr(database_plugin, 'installed_version', None):
                continue
            if not PluginStateResolver.is_database_plugin_enabled(database_plugin):
                continue
            items.append(
                PluginDependencyCheckItem(
                    plugin_id=dependent_id,
                    dependency_id=plugin_id,
                    required_version=dependency.version,
                    installed_version=installed_version,
                    status='dependent',
                    message=f'插件正在被已启用插件依赖：{dependent_id} -> {plugin_id}',
                )
            )

        return PluginDependencyCheckResult(plugin_id=plugin_id, items=items)

    def _check_dependency(
        self,
        plugin_id: str,
        dependency: PluginDependencyManifest,
    ) -> PluginDependencyCheckItem:
        """
        检查单条插件依赖。

        Args:
            plugin_id (str): 当前插件ID
            dependency (PluginDependencyManifest): 插件依赖声明

        Returns:
            PluginDependencyCheckItem: 插件依赖检查项
        """
        discovered_plugin = self.discovered_plugin_map.get(dependency.id)
        database_plugin = self.database_plugin_map.get(dependency.id)
        installed_version = self._resolve_installed_version(discovered_plugin, database_plugin)
        if not discovered_plugin:
            return self._build_item(plugin_id, dependency, None, 'missing', f'依赖插件不存在：{dependency.id}')
        if not database_plugin or not getattr(database_plugin, 'installed_version', None):
            return self._build_item(
                plugin_id,
                dependency,
                installed_version,
                'not_installed',
                f'依赖插件未安装：{dependency.id}',
            )
        if not PluginStateResolver.is_database_plugin_enabled(database_plugin):
            return self._build_item(
                plugin_id,
                dependency,
                installed_version,
                'disabled',
                f'依赖插件未启用：{dependency.id}',
            )
        if not PluginDependencyVersionMatcher.is_satisfied(installed_version, dependency.version):
            return self._build_item(
                plugin_id,
                dependency,
                installed_version,
                'version_unsatisfied',
                f'依赖插件版本不满足：{dependency.id} installed={installed_version} required={dependency.version}',
            )

        return self._build_item(
            plugin_id,
            dependency,
            installed_version,
            'satisfied',
            f'依赖插件已满足：{dependency.id}',
        )

    def _check_cycles(self, plugin_id: str) -> list[PluginDependencyCheckItem]:
        """
        检查从当前插件出发的循环依赖。

        Args:
            plugin_id (str): 当前插件ID

        Returns:
            list[PluginDependencyCheckItem]: 循环依赖检查项列表
        """
        cycle_path = PluginDependencyGraph(self.discovered_plugin_map).find_cycle_from(plugin_id)
        if not cycle_path:
            return []

        cycle_text = ' -> '.join(cycle_path)
        return [
            PluginDependencyCheckItem(
                plugin_id=plugin_id,
                dependency_id=cycle_path[-1],
                required_version=None,
                installed_version=None,
                status='cycle',
                message=f'插件依赖存在循环：{cycle_text}',
            )
        ]

    @staticmethod
    def _resolve_installed_version(
        discovered_plugin: DiscoveredPlugin | None,
        database_plugin: PluginStateRecord | None,
    ) -> str | None:
        """
        解析依赖插件已安装版本。

        Args:
            discovered_plugin (DiscoveredPlugin | None): 已发现插件
            database_plugin (PluginStateRecord | None): 数据库插件状态

        Returns:
            str | None: 已安装版本
        """
        installed_version = getattr(database_plugin, 'installed_version', None)
        if installed_version:
            return installed_version
        return discovered_plugin.manifest.version if discovered_plugin else None

    @staticmethod
    def _build_item(
        plugin_id: str,
        dependency: PluginDependencyManifest,
        installed_version: str | None,
        status: PluginDependencyStatus,
        message: str,
    ) -> PluginDependencyCheckItem:
        """
        构建插件依赖检查项。

        Args:
            plugin_id (str): 当前插件ID
            dependency (PluginDependencyManifest): 插件依赖声明
            installed_version (str | None): 已安装版本
            status (PluginDependencyStatus): 检查状态
            message (str): 检查消息

        Returns:
            PluginDependencyCheckItem: 插件依赖检查项
        """
        return PluginDependencyCheckItem(
            plugin_id=plugin_id,
            dependency_id=dependency.id,
            required_version=dependency.version,
            installed_version=installed_version,
            status=status,
            message=message,
        )


class PluginDependencyGraph:
    """
    插件依赖图。

    使用 Graph 模式为插件间依赖提供循环检测，并为后续拓扑排序保留扩展点。
    """

    def __init__(self, discovered_plugin_map: dict[str, DiscoveredPlugin]) -> None:
        """
        初始化插件依赖图。

        Args:
            discovered_plugin_map (dict[str, DiscoveredPlugin]): 已发现插件映射

        Returns:
            None: None
        """
        self.discovered_plugin_map = discovered_plugin_map

    def find_cycle_from(self, plugin_id: str) -> list[str]:
        """
        查找从指定插件出发的循环依赖路径。

        Args:
            plugin_id (str): 插件ID

        Returns:
            list[str]: 循环依赖路径，不存在时返回空列表
        """
        return self._find_cycle(plugin_id, [], set())

    def find_direct_dependents(self, plugin_id: str) -> list[tuple[str, PluginDependencyManifest]]:
        """
        查找直接依赖指定插件的插件。

        Args:
            plugin_id (str): 被依赖插件ID

        Returns:
            list[tuple[str, PluginDependencyManifest]]: 依赖方插件ID和依赖声明列表
        """
        return [
            (dependent_id, dependency)
            for dependent_id, discovered_plugin in sorted(self.discovered_plugin_map.items())
            for dependency in discovered_plugin.manifest.dependencies.plugins
            if dependency.id == plugin_id
        ]

    def _find_cycle(
        self,
        plugin_id: str,
        path: list[str],
        visited: set[str],
    ) -> list[str]:
        """
        深度优先查找循环依赖。

        Args:
            plugin_id (str): 当前插件ID
            path (list[str]): 当前访问路径
            visited (set[str]): 已访问插件ID集合

        Returns:
            list[str]: 循环依赖路径
        """
        if plugin_id in path:
            cycle_start = path.index(plugin_id)
            return [*path[cycle_start:], plugin_id]
        if plugin_id in visited:
            return []
        visited.add(plugin_id)

        discovered_plugin = self.discovered_plugin_map.get(plugin_id)
        if not discovered_plugin:
            return []
        for dependency in discovered_plugin.manifest.dependencies.plugins:
            cycle_path = self._find_cycle(dependency.id, [*path, plugin_id], visited)
            if cycle_path:
                return cycle_path

        return []


class PluginDependencyPlanBuilder:
    """
    插件批量操作拓扑计划生成器。

    使用 Planner 模式为批量安装、启用和升级生成依赖优先的执行顺序，并输出阻塞原因。
    """

    def __init__(
        self,
        discovered_plugins: list[DiscoveredPlugin],
        database_plugins: list[PluginStateRecord] | None = None,
    ) -> None:
        """
        初始化插件批量操作拓扑计划生成器。

        Args:
            discovered_plugins (list[DiscoveredPlugin]): 已发现插件列表
            database_plugins (list[PluginStateRecord] | None): 数据库插件状态列表

        Returns:
            None: None
        """
        self.discovered_plugin_map = {plugin.manifest.id: plugin for plugin in discovered_plugins}
        self.database_plugin_map = {plugin.plugin_id: plugin for plugin in database_plugins or []}

    def build_plan(
        self,
        operation: PluginBatchOperation,
        plugin_ids: list[str] | None = None,
    ) -> PluginDependencyPlan:
        """
        构建插件批量操作拓扑计划。

        Args:
            operation (PluginBatchOperation): 批量操作类型
            plugin_ids (list[str] | None): 指定插件ID列表，不传时计划全部已发现插件

        Returns:
            PluginDependencyPlan: 插件批量操作拓扑计划
        """
        requested_plugin_ids = plugin_ids or sorted(self.discovered_plugin_map)
        closure, closure_blockers = self._collect_dependency_closure(requested_plugin_ids)
        ordered_plugin_ids, topology_blockers = self._sort_dependency_first(closure)
        blockers_by_plugin = self._group_blockers([*closure_blockers, *topology_blockers])
        items = [
            self._build_plan_item(
                plugin_id,
                order,
                operation,
                requested=plugin_id in requested_plugin_ids,
                existing_blockers=blockers_by_plugin.get(plugin_id, []),
            )
            for order, plugin_id in enumerate(ordered_plugin_ids, start=1)
        ]
        all_blockers = [*closure_blockers, *topology_blockers]
        for item in items:
            all_blockers.extend(item.blockers)
        all_blockers = self._deduplicate_blockers(all_blockers)

        return PluginDependencyPlan(
            operation=operation,
            requested_plugin_ids=requested_plugin_ids,
            ordered_plugin_ids=ordered_plugin_ids,
            items=items,
            blockers=all_blockers,
        )

    def _collect_dependency_closure(
        self,
        plugin_ids: list[str],
    ) -> tuple[set[str], list[PluginDependencyPlanBlocker]]:
        """
        收集目标插件及其递归依赖闭包。

        Args:
            plugin_ids (list[str]): 目标插件ID列表

        Returns:
            tuple[set[str], list[PluginDependencyPlanBlocker]]: 插件依赖闭包和阻塞项列表
        """
        closure: set[str] = set()
        blockers: list[PluginDependencyPlanBlocker] = []
        visiting: list[str] = []

        def visit(plugin_id: str, requested_by: str) -> None:
            """
            Visit.

            Args:
                plugin_id (str): 插件唯一标识。
                requested_by (str): Requested by 参数。

            Returns:
                None: 无返回值。
            """
            if plugin_id in visiting:
                blockers.extend(self._build_cycle_blockers([*visiting[visiting.index(plugin_id) :], plugin_id]))
                return
            discovered_plugin = self.discovered_plugin_map.get(plugin_id)
            if not discovered_plugin:
                blockers.append(
                    PluginDependencyPlanBlocker(
                        plugin_id=requested_by,
                        dependency_id=plugin_id,
                        status='missing',
                        message=f'依赖插件不存在：{plugin_id}',
                    )
                )
                return
            if plugin_id in closure:
                return
            visiting.append(plugin_id)
            closure.add(plugin_id)
            for dependency in discovered_plugin.manifest.dependencies.plugins:
                visit(dependency.id, plugin_id)
            visiting.pop()

        for plugin_id in plugin_ids:
            visit(plugin_id, plugin_id)

        return closure, blockers

    def _sort_dependency_first(
        self,
        plugin_ids: set[str],
    ) -> tuple[list[str], list[PluginDependencyPlanBlocker]]:
        """
        对插件依赖闭包执行依赖优先拓扑排序。

        Args:
            plugin_ids (set[str]): 插件ID集合

        Returns:
            tuple[list[str], list[PluginDependencyPlanBlocker]]: 排序后的插件ID列表和阻塞项列表
        """
        ordered_plugin_ids: list[str] = []
        blockers: list[PluginDependencyPlanBlocker] = []
        visiting: list[str] = []
        visited: set[str] = set()

        def visit(plugin_id: str) -> None:
            """
            Visit.

            Args:
                plugin_id (str): 插件唯一标识。

            Returns:
                None: 无返回值。
            """
            if plugin_id in visited:
                return
            if plugin_id in visiting:
                cycle_path = [*visiting[visiting.index(plugin_id) :], plugin_id]
                blockers.extend(self._build_cycle_blockers(cycle_path))
                return

            discovered_plugin = self.discovered_plugin_map.get(plugin_id)
            if not discovered_plugin:
                return
            visiting.append(plugin_id)
            for dependency in discovered_plugin.manifest.dependencies.plugins:
                if dependency.id in plugin_ids:
                    visit(dependency.id)
            visiting.pop()
            visited.add(plugin_id)
            ordered_plugin_ids.append(plugin_id)

        for plugin_id in sorted(plugin_ids):
            visit(plugin_id)

        return ordered_plugin_ids, blockers

    @staticmethod
    def _build_cycle_blockers(cycle_path: list[str]) -> list[PluginDependencyPlanBlocker]:
        """
        构建循环依赖阻塞项。

        Args:
            cycle_path (list[str]): 循环依赖路径

        Returns:
            list[PluginDependencyPlanBlocker]: 循环依赖阻塞项列表
        """
        cycle_text = ' -> '.join(cycle_path)
        return [
            PluginDependencyPlanBlocker(
                plugin_id=plugin_id,
                dependency_id=cycle_path[-1],
                status='cycle',
                message=f'插件依赖存在循环：{cycle_text}',
            )
            for plugin_id in set(cycle_path)
        ]

    def _build_plan_item(
        self,
        plugin_id: str,
        order: int,
        operation: PluginBatchOperation,
        *,
        requested: bool,
        existing_blockers: list[PluginDependencyPlanBlocker],
    ) -> PluginDependencyPlanItem:
        """
        构建单个插件批量操作计划项。

        Args:
            plugin_id (str): 插件ID
            order (int): 执行顺序
            operation (PluginBatchOperation): 批量操作类型
            requested (bool): 是否为用户显式指定插件
            existing_blockers (list[PluginDependencyPlanBlocker]): 已收集的阻塞项

        Returns:
            PluginDependencyPlanItem: 插件批量操作计划项
        """
        discovered_plugin = self.discovered_plugin_map[plugin_id]
        database_plugin = self.database_plugin_map.get(plugin_id)
        blockers = [
            *existing_blockers,
            *self._build_dependency_blockers(discovered_plugin.manifest, operation),
        ]
        return PluginDependencyPlanItem(
            plugin_id=plugin_id,
            name=discovered_plugin.manifest.name,
            version=discovered_plugin.manifest.version,
            operation=operation,
            order=order,
            requested=requested,
            dependencies=[dependency.id for dependency in discovered_plugin.manifest.dependencies.plugins],
            installed_version=getattr(database_plugin, 'installed_version', None),
            enabled=getattr(database_plugin, 'enabled', None),
            status=getattr(database_plugin, 'status', None),
            blockers=blockers,
        )

    def _build_dependency_blockers(
        self,
        manifest: PluginManifest,
        operation: PluginBatchOperation,
    ) -> list[PluginDependencyPlanBlocker]:
        """
        根据操作类型构建插件依赖阻塞项。

        Args:
            manifest (PluginManifest): 插件清单
            operation (PluginBatchOperation): 批量操作类型

        Returns:
            list[PluginDependencyPlanBlocker]: 插件依赖阻塞项列表
        """
        blockers = []
        for dependency in manifest.dependencies.plugins:
            blockers.extend(self._build_single_dependency_blocker(manifest, dependency, operation))

        return blockers

    def _build_single_dependency_blocker(
        self,
        manifest: PluginManifest,
        dependency: PluginDependencyManifest,
        operation: PluginBatchOperation,
    ) -> list[PluginDependencyPlanBlocker]:
        """
        检查单个依赖的阻塞项。

        Args:
            manifest (PluginManifest): 插件清单
            dependency (PluginDependencyManifest): 插件依赖声明
            operation (PluginBatchOperation): 批量操作类型

        Returns:
            list[PluginDependencyPlanBlocker]: 依赖阻塞项列表
        """
        discovered_dependency = self.discovered_plugin_map.get(dependency.id)
        if not discovered_dependency:
            return []

        database_dependency = self.database_plugin_map.get(dependency.id)
        source_version = discovered_dependency.manifest.version
        installed_version = getattr(database_dependency, 'installed_version', None)

        if not PluginDependencyVersionMatcher.is_satisfied(source_version, dependency.version):
            return [
                self._build_blocker(
                    manifest.id,
                    dependency.id,
                    'source_version_unsatisfied',
                    f'依赖插件源码版本不满足：{dependency.id} source={source_version} required={dependency.version}',
                )
            ]

        if operation == 'install':
            if database_dependency and not PluginStateResolver.is_database_plugin_enabled(database_dependency):
                return [
                    self._build_blocker(
                        manifest.id,
                        dependency.id,
                        'disabled',
                        f'依赖插件未启用：{dependency.id}',
                    )
                ]
            return []

        if not database_dependency or not installed_version:
            return [
                self._build_blocker(
                    manifest.id,
                    dependency.id,
                    'not_installed',
                    f'依赖插件未安装：{dependency.id}',
                )
            ]

        if operation == 'enable' and not PluginDependencyVersionMatcher.is_satisfied(
            installed_version,
            dependency.version,
        ):
            return [
                self._build_blocker(
                    manifest.id,
                    dependency.id,
                    'version_unsatisfied',
                    (
                        f'依赖插件版本不满足：{dependency.id} '
                        f'installed={installed_version} required={dependency.version}'
                    ),
                )
            ]

        if operation == 'upgrade' and not PluginStateResolver.is_database_plugin_enabled(database_dependency):
            return [
                self._build_blocker(
                    manifest.id,
                    dependency.id,
                    'disabled',
                    f'依赖插件未启用：{dependency.id}',
                )
            ]

        return []

    @staticmethod
    def _build_blocker(
        plugin_id: str,
        dependency_id: str,
        status: PluginDependencyPlanBlockerStatus,
        message: str,
    ) -> PluginDependencyPlanBlocker:
        """
        构建插件批量操作计划阻塞项。

        Args:
            plugin_id (str): 插件ID
            dependency_id (str): 依赖插件ID
            status (PluginDependencyPlanBlockerStatus): 阻塞状态
            message (str): 阻塞说明

        Returns:
            PluginDependencyPlanBlocker: 插件批量操作计划阻塞项
        """
        return PluginDependencyPlanBlocker(
            plugin_id=plugin_id,
            dependency_id=dependency_id,
            status=status,
            message=message,
        )

    @staticmethod
    def _group_blockers(
        blockers: list[PluginDependencyPlanBlocker],
    ) -> dict[str, list[PluginDependencyPlanBlocker]]:
        """
        按插件 ID 分组阻塞项。

        Args:
            blockers (list[PluginDependencyPlanBlocker]): 阻塞项列表

        Returns:
            dict[str, list[PluginDependencyPlanBlocker]]: 阻塞项分组
        """
        blocker_map: dict[str, list[PluginDependencyPlanBlocker]] = {}
        for blocker in blockers:
            blocker_map.setdefault(blocker.plugin_id, []).append(blocker)

        return blocker_map

    @staticmethod
    def _deduplicate_blockers(
        blockers: list[PluginDependencyPlanBlocker],
    ) -> list[PluginDependencyPlanBlocker]:
        """
        去重插件批量操作计划阻塞项。

        Args:
            blockers (list[PluginDependencyPlanBlocker]): 阻塞项列表

        Returns:
            list[PluginDependencyPlanBlocker]: 去重后的阻塞项列表
        """
        blocker_map = {
            (blocker.plugin_id, blocker.dependency_id, blocker.status, blocker.message): blocker for blocker in blockers
        }

        return list(blocker_map.values())
