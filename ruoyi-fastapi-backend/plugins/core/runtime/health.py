"""
插件模块：health。

公开接口（按定义顺序）:
    PluginHealthContext: 插件健康检查上下文。
    PluginHealthResult: 插件健康检查结果。
    PluginHealthChecker: 插件健康检查器。
        check: 执行插件健康检查。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import asyncio
import inspect
from dataclasses import dataclass
from time import perf_counter
from typing import Any, cast

from common.constant import PluginRuntimeConstant
from plugins.core.discovery.scanner import DiscoveredPlugin
from plugins.core.runtime.callable import LoadedPluginCallable, PluginCallableLoader
from plugins.core.types import JSONObject


@dataclass(frozen=True)
class PluginHealthContext:
    """
    插件健康检查上下文。

    Attributes:
        plugin_id: 插件 ID
        discovered_plugin: 已发现插件对象
        app: FastAPI 应用对象
        query_db: orm对象
    """

    plugin_id: str
    discovered_plugin: DiscoveredPlugin
    app: Any | None = None
    query_db: Any | None = None


@dataclass(frozen=True)
class PluginHealthResult:
    """
    插件健康检查结果。

    Attributes:
        plugin_id: 插件 ID
        ok: 健康检查是否通过
        status: 健康状态
        message: 健康检查说明
        checker: 健康检查声明路径
        duration_ms: 检查耗时毫秒
        details: 健康检查扩展详情
        error: 健康检查异常信息
    """

    plugin_id: str
    ok: bool
    status: str
    message: str
    checker: str | None
    duration_ms: float
    details: JSONObject
    error: str | None = None


class PluginHealthChecker:
    """
    插件健康检查器。

    使用 Strategy + Command Runner 思路执行插件 manifest 中声明的只读健康检查 callable。
    """

    def __init__(
        self,
        discovered_plugin: DiscoveredPlugin,
        *,
        timeout_seconds: float | None = None,
    ) -> None:
        """
        初始化插件健康检查器。

        Args:
            discovered_plugin (DiscoveredPlugin): 已发现插件对象
            timeout_seconds (float | None): 异步健康检查超时时间

        Returns:
            None: None
        """
        self.discovered_plugin = discovered_plugin
        self.timeout_seconds = timeout_seconds or PluginRuntimeConstant.PLUGIN_HEALTH_TIMEOUT_SECONDS

    async def check(
        self,
        *,
        app: Any | None = None,
        query_db: Any | None = None,
    ) -> PluginHealthResult:
        """
        执行插件健康检查。

        Args:
            app (Any | None): FastAPI 应用对象
            query_db (Any | None): orm对象

        Returns:
            PluginHealthResult: 插件健康检查结果
        """
        checker_path = self.discovered_plugin.manifest.backend.health.checker
        started_at = perf_counter()
        if not checker_path:
            return self._build_result(
                ok=True,
                status='unknown',
                message='插件未声明健康检查',
                checker=None,
                started_at=started_at,
            )

        try:
            checker_callable = self._load_checker_callable(checker_path)
            context = PluginHealthContext(
                plugin_id=self.discovered_plugin.manifest.id,
                discovered_plugin=self.discovered_plugin,
                app=app,
                query_db=query_db,
            )
            raw_result = await self._invoke_checker_with_timeout(checker_callable, context)
            return self._normalize_result(raw_result, checker_path, started_at)
        except asyncio.TimeoutError:
            return self._build_result(
                ok=False,
                status='timeout',
                message='插件健康检查执行超时',
                checker=checker_path,
                started_at=started_at,
                error=f'插件健康检查执行超时，超过 {self.timeout_seconds} 秒',
            )
        except Exception as exc:
            return self._build_result(
                ok=False,
                status='error',
                message='插件健康检查执行失败',
                checker=checker_path,
                started_at=started_at,
                error=str(exc),
            )

    def _load_checker_callable(self, checker_path: str) -> LoadedPluginCallable:
        """
        加载健康检查 callable。

        Args:
            checker_path (str): 健康检查声明路径

        Returns:
            LoadedPluginCallable: 健康检查 callable
        """
        return PluginCallableLoader(self.discovered_plugin, label='健康检查').load(checker_path)

    async def _invoke_checker_with_timeout(
        self,
        checker_callable: LoadedPluginCallable,
        context: PluginHealthContext,
    ) -> object:
        """
        在超时约束内执行健康检查 callable。

        Args:
            checker_callable (LoadedPluginCallable): 已加载的健康检查 callable
            context (PluginHealthContext): 健康检查上下文

        Returns:
            object: 健康检查原始返回值

        Raises:
            TypeError: 插件健康检查必须使用 async def 声明，平台不会在线程中执行不可终止的同步检查
        """
        callable_object = checker_callable.callable_object
        if not inspect.iscoroutinefunction(callable_object):
            raise TypeError('插件健康检查必须使用 async def 声明，平台不会在线程中执行不可终止的同步检查')
        raw_result = self._invoke_checker(checker_callable, context)
        if inspect.isawaitable(raw_result):
            return await asyncio.wait_for(raw_result, timeout=self.timeout_seconds)

        return raw_result

    @staticmethod
    def _invoke_checker(checker_callable: LoadedPluginCallable, context: PluginHealthContext) -> object:
        """
        调用健康检查 callable。

        Args:
            checker_callable (LoadedPluginCallable): 已加载的健康检查 callable
            context (PluginHealthContext): 健康检查上下文

        Returns:
            object: 健康检查原始返回值
        """
        callable_object = checker_callable.callable_object
        signature = inspect.signature(callable_object)
        if not signature.parameters:
            return callable_object()

        return callable_object(context)

    def _normalize_result(
        self,
        raw_result: object,
        checker_path: str,
        started_at: float,
    ) -> PluginHealthResult:
        """
        规范化健康检查返回值。

        Args:
            raw_result (object): 健康检查原始返回值
            checker_path (str): 健康检查声明路径
            started_at (float): 检查开始时间

        Returns:
            PluginHealthResult: 插件健康检查结果
        """
        if isinstance(raw_result, dict):
            raw_details = raw_result.get('details')
            ok = bool(raw_result.get('ok', raw_result.get('healthy', True)))
            return self._build_result(
                ok=ok,
                status=str(raw_result.get('status') or ('healthy' if ok else 'unhealthy')),
                message=str(raw_result.get('message') or ('插件健康检查通过' if ok else '插件健康检查未通过')),
                checker=checker_path,
                started_at=started_at,
                details=cast('JSONObject', raw_details) if isinstance(raw_details, dict) else {},
            )
        if isinstance(raw_result, bool):
            return self._build_result(
                ok=raw_result,
                status='healthy' if raw_result else 'unhealthy',
                message='插件健康检查通过' if raw_result else '插件健康检查未通过',
                checker=checker_path,
                started_at=started_at,
            )

        return self._build_result(
            ok=True,
            status='healthy',
            message='插件健康检查通过',
            checker=checker_path,
            started_at=started_at,
        )

    def _build_result(
        self,
        *,
        ok: bool,
        status: str,
        message: str,
        checker: str | None,
        started_at: float,
        details: JSONObject | None = None,
        error: str | None = None,
    ) -> PluginHealthResult:
        """
        构建健康检查结果。

        Args:
            ok (bool): 健康检查是否通过
            status (str): 健康状态
            message (str): 健康检查说明
            checker (str | None): 健康检查声明路径
            started_at (float): 检查开始时间
            details (JSONObject | None): 健康检查扩展详情
            error (str | None): 健康检查异常信息

        Returns:
            PluginHealthResult: 插件健康检查结果
        """
        return PluginHealthResult(
            plugin_id=self.discovered_plugin.manifest.id,
            ok=ok,
            status=status,
            message=message,
            checker=checker,
            duration_ms=round((perf_counter() - started_at) * 1000, 3),
            details=details or {},
            error=error,
        )
