"""
自动化测试：oidc cors refresh。

公开接口（按定义顺序）:
    test_registered_cors_changes_reach_other_workers_and_fail_closed: Verify registered cors changes reach other workers
        and fail closed.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from config.env import OidcConfig
from module_identity.service.runtime_service import OidcRuntimeService


@pytest.mark.asyncio
async def test_registered_cors_changes_reach_other_workers_and_fail_closed(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    Verify registered cors changes reach other workers and fail closed.

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    monkeypatch.setattr(OidcConfig, 'oidc_enabled', True)
    state = {'version': '0', 'origins': ('https://old.example',)}

    async def get(_key: str) -> str:
        """
        Get.

        Args:
            _key (str): Key 参数。

        Returns:
            str: 处理结果。
        """
        return state['version']

    async def incr(_key: str) -> None:
        """
        Incr.

        Args:
            _key (str): Key 参数。

        Returns:
            None: 无返回值。
        """
        state['version'] = str(int(state['version']) + 1)

    async def load() -> tuple[str, ...]:
        """
        Load.

        Returns:
            tuple[str, ...]: 处理结果。
        """
        return state['origins']

    redis = SimpleNamespace(get=get, incr=incr)
    worker_a = SimpleNamespace(state=SimpleNamespace(redis=redis))
    worker_b = SimpleNamespace(state=SimpleNamespace(redis=redis))
    monkeypatch.setattr(OidcRuntimeService, 'load_cors_origins', load)
    for app in (worker_a, worker_b):
        await OidcRuntimeService.ensure_cors_snapshot(app)
    state['origins'] = ('https://new.example',)
    await OidcRuntimeService.cors_snapshot_callback(worker_a)()
    await OidcRuntimeService.ensure_cors_snapshot(worker_b)
    assert (
        worker_a.state.oidc_registered_cors_origins == worker_b.state.oidc_registered_cors_origins == state['origins']
    )
    # 有时限的缓存兜底无需依赖变更通知
    state['origins'] = ()
    worker_b.state.oidc_cors_loaded_at = 0
    await OidcRuntimeService.ensure_cors_snapshot(worker_b)
    assert worker_b.state.oidc_registered_cors_origins == ()
    worker_a.state.oidc_cors_loaded_at = 0
    monkeypatch.setattr(
        OidcRuntimeService, 'load_cors_origins', AsyncMock(side_effect=RuntimeError('database unavailable'))
    )
    await OidcRuntimeService.ensure_cors_snapshot(worker_a)
    assert worker_a.state.oidc_registered_cors_origins == ()
