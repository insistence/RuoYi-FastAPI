from __future__ import annotations

import re
from typing import TYPE_CHECKING
from urllib.parse import parse_qs, urlsplit

import pytest
from playwright.async_api import expect

if TYPE_CHECKING:
    from playwright.async_api import Page, Route

    from common.browser_harness import BrowserHarness

pytestmark = pytest.mark.e2e


async def open_session(browser_harness: BrowserHarness, permissions: list[str], menus: list[dict[str, object]]) -> Page:
    """
    提供隔离的普通账号会话。

    :param browser_harness: 管理本次测试浏览器会话的夹具
    :param permissions: 分配给账号的权限标识
    :param menus: 服务端返回给账号的菜单树
    :return: 已拦截账号信息和菜单请求的页面
    """
    context = await browser_harness.new_context(token='dashboard-fixture')
    page = await context.new_page()
    await page.route(
        '**/getInfo',
        lambda route: route.fulfill(
            json={
                'code': 200,
                'roles': ['employee'],
                'permissions': permissions,
                'user': {
                    'userId': 97,
                    'userName': 'reader',
                    'nickName': '林雨',
                    'locale': 'zh-CN',
                    'localeRevision': '1',
                },
                'appTimezone': 'Asia/Shanghai',
            }
        ),
    )
    await page.route('**/getRouters', lambda route: route.fulfill(json={'code': 200, 'data': menus}))
    await page.route('**/system/notice/listTop', lambda route: route.fulfill(json={'code': 200, 'data': []}))
    return page


async def test_workspace_uses_assigned_menus(browser_harness: BrowserHarness) -> None:
    """分组、标题与跳转目标均来自当前账号的菜单配置。"""
    menus: list[dict[str, object]] = [
        {
            'path': '/projects',
            'name': 'Projects',
            'component': 'Layout',
            'meta': {'title': '项目协作'},
            'children': [
                {
                    'path': 'resources',
                    'name': 'ProjectResources',
                    'component': 'system/file/index',
                    'meta': {'title': '项目资料', 'icon': 'documentation'},
                    'query': '{"tab":"mine"}',
                }
            ],
        },
        {
            'path': 'https://example.org/handbook',
            'name': 'Handbook',
            'component': 'Layout',
            'meta': {'title': '团队手册', 'icon': 'link'},
        },
    ]
    page = await open_session(browser_harness, [], menus)
    await page.goto('/index', wait_until='commit')
    apps = page.locator('.wb-applications')
    await expect(apps.get_by_role('heading', name='我的应用')).to_be_visible(timeout=30000)
    await expect(apps.get_by_role('link', name='项目资料')).to_have_attribute('href', '/projects/resources?tab=mine')
    await apps.get_by_role('button', name='团队手册').click()
    await expect(apps.get_by_role('link', name='团队手册')).to_have_attribute('href', 'https://example.org/handbook')


@pytest.mark.parametrize('permission', ['monitor:logininfor:remove', 'monitor:logininfor:list', '*:*:*'])
async def test_analytics_requires_login_log_permission(browser_harness: BrowserHarness, permission: str) -> None:
    """深链接依权限进入工作台或分析页，授权用户仅请求聚合接口。"""
    page = await open_session(browser_harness, [permission], [])
    requests = []

    async def capture_logs(route: Route) -> None:
        """
        记录页面选择的统计接口和时段，并返回独立于本地数据库的测试数据。

        :param route: 浏览器发起的登录日志请求
        """
        url = urlsplit(route.request.url)
        requests.append((url.path.rsplit('/', 1)[-1], parse_qs(url.query).get('days')))
        await route.fulfill(
            json={
                'code': 200,
                'data': {
                    'allTimeTotal': 235,
                    'total': 0,
                    'success': 0,
                    'failed': 0,
                    'activeAccounts': 0,
                    'daily': [],
                    'browsers': [],
                    'systems': [],
                    'recent': [],
                },
            }
        )

    await page.route('**/monitor/logininfor/**', capture_logs)
    await page.goto('/index?view=analytics&from=bookmark#home', wait_until='commit')
    if permission == 'monitor:logininfor:remove':
        await expect(page.get_by_role('heading', name='我的应用')).to_be_visible(timeout=30000)
        await expect(page.get_by_text('当前账号尚未分配菜单。', exact=True)).to_be_visible()
        await expect(page.locator('.wb-profile')).to_be_visible()
        await expect(page.get_by_role('link', name=re.compile('分析页'))).to_have_count(0)
        await expect(page).to_have_url(re.compile(r'/index\?from=bookmark#home$'))
        assert not requests
        return
    await expect(page.get_by_role('heading', name='登录分析')).to_be_visible(timeout=30000)
    await expect(page.get_by_text('235', exact=True)).to_be_visible()
    async with page.expect_response(lambda response: 'logininfor/analytics?days=7' in response.url):
        await page.get_by_text('近 7 天', exact=True).click()
    assert {name for name, _ in requests} == {'analytics'}
    assert {tuple(days or []) for _, days in requests} == {('7',), ('14',)}
