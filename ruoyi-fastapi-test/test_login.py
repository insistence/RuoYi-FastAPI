from __future__ import annotations

import asyncio
import re
from typing import TYPE_CHECKING
from urllib.parse import urlsplit

import pytest
from playwright.async_api import expect

from common.ui import form_layout

if TYPE_CHECKING:
    from playwright.async_api import Route

    from common.browser_harness import BrowserHarness

pytestmark = [pytest.mark.e2e, pytest.mark.smoke]


async def test_login_page_loads(browser_harness: BrowserHarness) -> None:
    """登录表单完成渲染后才验收。"""
    page = await browser_harness.new_page()
    await page.goto('/login')
    await expect(page.get_by_placeholder('账号')).to_be_visible()
    await expect(page.get_by_placeholder('密码')).to_be_visible()
    await expect(page.get_by_role('button', name=re.compile(r'登\s*录'))).to_be_enabled()


async def test_login_footer_clears_glass_card(browser_harness: BrowserHarness) -> None:
    """同时显示验证码和注册链接时，版权在玻璃卡片下方居中，整页适配桌面视口。"""
    min_gap = 12
    page = await browser_harness.new_page(viewport={'width': 1455, 'height': 750})
    await page.route(
        '**/captchaImage*',
        lambda route: route.fulfill(json={'code': 200, 'registerEnabled': True, 'captchaEnabled': True}),
    )
    await page.goto('/login')
    await expect(page.get_by_role('link', name='立即注册')).to_be_visible()
    await expect(page.get_by_label('验证码', exact=True)).to_be_visible()
    footer = page.locator('.account-panel footer')
    await expect(footer).to_be_visible()
    await page.evaluate('document.fonts.ready')

    metrics = await footer.evaluate("""footer => {
        const card = footer.parentElement.querySelector('.account-content, .login-card');
        const box = card.getBoundingClientRect();
        const inset = parseFloat(getComputedStyle(card, '::before').bottom) || 0;
        const text = document.createRange();
        text.selectNodeContents(footer);
        const copyright = text.getBoundingClientRect();
        const root = document.documentElement;
        return {
            gap: copyright.top - (box.bottom - inset),
            centerOffset: copyright.x + copyright.width / 2 - (box.x + box.width / 2),
            overflow: root.scrollHeight - root.clientHeight,
        };
    }""")
    assert metrics['gap'] >= min_gap, metrics
    assert metrics['centerOffset'] == pytest.approx(0, abs=1), metrics
    assert metrics['overflow'] <= 1, metrics


async def test_login_required_fields_validate_on_blur(browser_harness: BrowserHarness) -> None:
    """账号和密码离开空输入框时提示，填写并再次离开后清除提示。"""
    page = await browser_harness.new_page()
    await page.goto('/login')
    for label in ('账号', '密码'):
        field = page.get_by_label(label, exact=True)
        item = page.locator('.el-form-item, .ant-form-item').filter(has=field)
        error = item.locator('.el-form-item__error, .ant-form-item-explain-error')
        await field.focus()
        await expect(error).to_be_hidden()
        await field.blur()
        await expect(error).to_be_visible()
        await field.fill('example')
        await field.blur()
        await expect(error).to_be_hidden()


async def test_login_validation_preserves_layout(browser_harness: BrowserHarness) -> None:
    """必填提示出现和消失时，登录表单保持高度和提交按钮位置。"""
    page = await browser_harness.new_page(viewport={'width': 1366, 'height': 750})
    async with page.expect_response(
        lambda response: urlsplit(response.url).path.endswith('/captchaImage'), timeout=60000
    ) as pending:
        await page.goto('/login')
    captcha_enabled = (await (await pending.value).json())['captchaEnabled']
    captcha = page.get_by_label('验证码', exact=True)
    if captcha_enabled:
        await expect(captcha).to_be_visible()
    else:
        await expect(captcha).to_have_count(0)

    form = page.locator('form')
    submit = form.get_by_role('button', name=re.compile(r'^登\s*录$'))
    await expect(submit).to_be_enabled()
    await page.evaluate('document.fonts.ready')

    initial_layout = await form_layout(form, submit)

    await submit.click()
    errors = form.locator('.el-form-item__error:visible, .ant-form-item-explain-error:visible')
    await expect(errors).to_have_count(3 if captcha_enabled else 2)
    assert await form_layout(form, submit) == pytest.approx(initial_layout, abs=1)

    await page.get_by_label('账号', exact=True).fill('example')
    password = page.get_by_label('密码', exact=True)
    await password.fill('example-password')
    await password.blur()
    if captcha_enabled:
        await captcha.fill('0')
    await expect(errors).to_have_count(0)
    assert await form_layout(form, submit) == pytest.approx(initial_layout, abs=1)


@pytest.mark.parametrize(
    ('locale', 'message'),
    [('zh-CN', '正在加载系统资源，请耐心等待'), ('en-US', 'Loading system resources. Please wait.')],
)
async def test_loading_message_before_app_starts(browser_harness: BrowserHarness, locale: str, message: str) -> None:
    """延迟应用脚本，验证刷新期间可见的提示使用当前语言。"""
    page = await browser_harness.new_page()
    await page.goto('/login')
    language = page.get_by_role('button', name='语言', exact=True)
    await expect(language).to_be_visible()
    if locale == 'en-US':
        await language.click()
        await page.get_by_text('English', exact=True).click()
        language = page.get_by_role('button', name='Language', exact=True)
        await expect(language).to_be_visible()

    resume = asyncio.Event()
    entries = await page.locator('script[type="module"][src], script[defer][src]').evaluate_all(
        '(scripts) => scripts.map(script => script.src)'
    )
    assert entries

    async def delay_scripts(route: Route) -> None:
        """
        暂停页面脚本请求直到测试允许继续。

        :param route: 当前请求匹配的路由
        """
        await resume.wait()
        await route.continue_()

    await page.route(lambda url: url in entries, delay_scripts)
    loading = page.get_by_text(message, exact=True)
    try:
        await page.reload(wait_until='commit')
        await expect(loading).to_be_visible()
    finally:
        resume.set()
    await expect(language).to_be_visible()
    await expect(loading).to_be_hidden()


async def test_captcha_generation(browser_harness: BrowserHarness) -> None:
    """验证隔离测试环境确实关闭验证码。"""
    api = await browser_harness.api_context()
    response = await api.get('/captchaImage')
    assert response.ok
    assert (await response.json())['captchaEnabled'] is False
    page = await browser_harness.new_page()
    await page.goto('/login')
    await expect(page.get_by_placeholder('账号')).to_be_visible()
    await expect(page.get_by_placeholder('验证码')).to_have_count(0)


async def test_login_without_captcha(browser_harness: BrowserHarness) -> None:
    """真实登录 API 必须返回有效令牌。"""
    assert await browser_harness.login()


async def test_login_flow_with_playwright(browser_harness: BrowserHarness) -> None:
    """通过表单登录，验证首页内容在跳转和刷新后均可见。"""
    page = await browser_harness.new_page()
    await page.goto('/login')
    await expect(page.get_by_placeholder('账号')).to_be_visible()
    await expect(page.get_by_placeholder('验证码')).to_have_count(0)
    await browser_harness.login_through_page(page)
    dashboard = page.locator('.app-main')
    section = dashboard.get_by_role('heading', name='我的应用', exact=True)
    shortcut = dashboard.locator('.wb-menu-grid').get_by_role('link').first
    await expect(section).to_be_visible()
    await expect(shortcut).to_be_visible()
    await page.reload()
    await expect(section).to_be_visible()
    await expect(shortcut).to_be_visible()
    assert not [event for event in browser_harness.events if event['kind'] == 'pageerror']


async def test_protected_routes_require_auth(browser_harness: BrowserHarness) -> None:
    """独立无 Cookie 上下文必须被路由守卫送回登录页。"""
    page = await browser_harness.new_page()
    await page.goto('/system/user')
    await page.wait_for_url('**/login**')
    await expect(page.get_by_placeholder('账号')).to_be_visible()
    await expect(page.get_by_placeholder('密码')).to_be_visible()


async def test_authenticated_access(browser_harness: BrowserHarness) -> None:
    """已登录用户必须加载用户管理数据表。"""
    page = await browser_harness.new_page(authenticated=True)
    await page.goto('/system/user')
    await expect(page.locator('.app-main .el-table, .app-main .ant-table')).to_be_visible()
    assert '/login' not in page.url
