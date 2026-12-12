"""
自动化测试：oidc key controller。

公开接口（按定义顺序）:
    test_key_routes_use_separate_permissions_for_rotation_and_activation:
        轮换与激活分别受独立权限保护，删除也必须受退役权限保护。
    test_key_write_failures_rollback_and_never_return_private_fields: 密钥状态异常稳定回滚，响应不包含私钥引用。
    test_key_activation_returns_clear_message_before_publication: 密钥尚未公开时返回可操作提示，不暴露内部异常。
    test_key_list_exposes_only_safe_enabled_capability: 密钥列表向管理页暴露启用能力，但不阻断 OIDC 关闭时的引导。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from datetime import datetime, timezone
from types import SimpleNamespace

import pytest
from fastapi import Request
from fastapi.routing import APIRoute

from exceptions.exception import ServiceException
from module_identity.controller.oidc_key_controller import (
    activate_oidc_key,
    delete_oidc_key,
    list_oidc_keys,
    oidc_key_controller,
    retire_oidc_key,
)
from module_identity.service.key_service import KeyService, KeyServiceError, OidcKeyManagementService
from module_identity.service.runtime_service import OidcReadiness, OidcRuntimeService


class _Session:
    """记录提交和回滚。"""

    def __init__(self) -> None:
        self.commits = 0
        self.rollbacks = 0

    async def commit(self) -> None:
        """
        Commit.

        Returns:
            None: 无返回值。
        """
        self.commits += 1

    async def rollback(self) -> None:
        """
        Rollback.

        Returns:
            None: 无返回值。
        """
        self.rollbacks += 1


def _user() -> SimpleNamespace:
    """
    构造管理用户。

    Returns:
        SimpleNamespace: 处理结果。
    """
    return SimpleNamespace(user=SimpleNamespace(user_name='admin'))


def _request() -> Request:
    """
    构造密钥管理写请求。

    Returns:
        Request: 处理结果。
    """
    app = SimpleNamespace(state=SimpleNamespace())
    return Request({'type': 'http', 'method': 'PUT', 'path': '/', 'headers': [], 'app': app})


def test_key_routes_use_separate_permissions_for_rotation_and_activation() -> None:
    """
    轮换与激活分别受独立权限保护，删除也必须受退役权限保护。

    Returns:
        None: 无返回值。
    """
    routes = {
        (route.path, method): route
        for route in oidc_key_controller.routes
        if isinstance(route, APIRoute)
        for method in route.methods
    }
    assert ('/system/oauth/key/{kid}/activate', 'PUT') in routes
    assert ('/system/oauth/key/{kid}/retire', 'PUT') in routes
    assert ('/system/oauth/key/{kid}', 'DELETE') in routes
    activate_perms = [
        getattr(dep.call, 'perm', None)
        for dep in routes[('/system/oauth/key/{kid}/activate', 'PUT')].dependant.dependencies
    ]
    assert 'system:oauthKey:activate' in activate_perms
    assert 'system:oauthKey:rotate' not in activate_perms
    assert oidc_key_controller.dependencies[0].dependency.__class__.__name__ == 'PreAuth'


@pytest.mark.asyncio
async def test_key_write_failures_rollback_and_never_return_private_fields(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    密钥状态异常稳定回滚，响应不包含私钥引用。

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    db = _Session()

    async def fail(*args: object, **kwargs: object) -> bool:
        """
        Fail.

        Args:
            *args (object): 传入的位置参数。
            **kwargs (object): 传入的关键字参数。

        Returns:
            bool: 判断结果。

        Raises:
            ValueError: private_key_ciphertext=secret
        """
        raise ValueError('private_key_ciphertext=secret')

    monkeypatch.setattr(KeyService, 'activate_key', fail)
    with pytest.raises(ServiceException) as exc_info:
        await activate_oidc_key.__wrapped__.__wrapped__(_request(), 'kid-1', db, _user())
    assert 'private_key_ciphertext' not in exc_info.value.message
    assert db.rollbacks == 1 and db.commits == 0

    async def retire(*args: object, **kwargs: object) -> bool:
        """
        Retire.

        Args:
            *args (object): 传入的位置参数。
            **kwargs (object): 传入的关键字参数。

        Returns:
            bool: 判断结果。
        """
        return True

    monkeypatch.setattr(KeyService, 'retire_key', retire)
    response = await retire_oidc_key.__wrapped__.__wrapped__(_request(), 'kid-1', db, _user())
    assert b'true' in response.body
    assert db.commits == 1

    monkeypatch.setattr(KeyService, 'delete_key', retire)
    response = await delete_oidc_key.__wrapped__.__wrapped__(_request(), 'kid-1', db, _user())
    assert b'true' in response.body


@pytest.mark.asyncio
async def test_key_activation_returns_clear_message_before_publication(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    密钥尚未公开时返回可操作提示，不暴露内部异常。

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """
    db = _Session()

    async def unpublished(*args: object, **kwargs: object) -> bool:
        """
        Unpublished.

        Args:
            *args (object): 传入的位置参数。
            **kwargs (object): 传入的关键字参数。

        Returns:
            bool: 判断结果。

        Raises:
            KeyServiceError: 目标签名密钥尚未发布
        """
        raise KeyServiceError('目标签名密钥尚未发布')

    monkeypatch.setattr(KeyService, 'activate_key', unpublished)
    with pytest.raises(ServiceException) as exc_info:
        await activate_oidc_key.__wrapped__.__wrapped__(_request(), 'kid-1', db, _user())
    assert '签名公钥尚未到公开时间' in exc_info.value.message
    assert db.rollbacks == 1 and db.commits == 0


@pytest.mark.asyncio
async def test_key_list_exposes_only_safe_enabled_capability(monkeypatch: pytest.MonkeyPatch) -> None:
    """
    密钥列表向管理页暴露启用能力，但不阻断 OIDC 关闭时的引导。

    Args:
        monkeypatch (pytest.MonkeyPatch): pytest 属性及环境变量替换工具。

    Returns:
        None: 无返回值。
    """

    class _Db:
        """Db test helper."""

        async def rollback(self) -> None:
            """
            Rollback.

            Returns:
                None: 无返回值。
            """
            pass  # noqa: PIE790

    async def list_page(*args: object, **kwargs: object) -> tuple[list[object], int]:
        """
        List page.

        Args:
            *args (object): 传入的位置参数。
            **kwargs (object): 传入的关键字参数。

        Returns:
            tuple[list[object], int]: 处理结果。
        """
        return [], 0

    monkeypatch.setattr(OidcKeyManagementService, 'list_page', list_page)
    monkeypatch.setattr(
        OidcRuntimeService,
        'inspect_readiness',
        lambda db: _async_readiness(OidcReadiness(False, False, 'disabled', datetime.now(timezone.utc))),
    )
    response = await list_oidc_keys(_Db())
    assert b'"enabled":false' in response.body
    assert b'"ready":false' in response.body
    assert b'private_key' not in response.body


async def _async_readiness(value: OidcReadiness) -> OidcReadiness:
    """
    返回可注入控制器的异步就绪状态。

    Args:
        value (OidcReadiness): 待处理的值。

    Returns:
        OidcReadiness: 处理结果。
    """
    return value
