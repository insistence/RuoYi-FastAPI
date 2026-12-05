from __future__ import annotations

import re
from http import HTTPStatus
from typing import TYPE_CHECKING, Any
from urllib.parse import urlparse

import pytest
from playwright.async_api import expect

from common.config import Config
from common.page_catalog import MENU_PAGES, PageCase
from common.ui import button_name

if TYPE_CHECKING:
    from common.browser_harness import BrowserHarness

pytestmark = pytest.mark.e2e


def builtin_routes(routes: list[dict[str, Any]], parent: str = '') -> set[str]:
    """
    列出服务端真实返回的内置页面，忽略外链和独立插件路由。

    :param routes: 已配置的路由条目
    :param parent: 用于判断路径从属关系的父目录
    :return: 服务端真实返回的内置页面
    """
    paths: set[str] = set()
    for route in routes:
        segment = route['path']
        assert isinstance(segment, str)
        if segment.startswith(('http://', 'https://')):
            continue
        path = segment if segment.startswith('/') else f'{parent}/{segment}'
        if children := route.get('children'):
            paths.update(builtin_routes(children, path))
        elif route.get('component', '').startswith(('system/', 'monitor/', 'tool/')):
            paths.add(path)
    return paths


async def test_every_builtin_menu_has_a_page_case(browser_harness: BrowserHarness) -> None:
    """新增或遗漏内置菜单时让完整 E2E 明确失败，防止页面覆盖再次缩减。"""
    api = await browser_harness.api_context(await browser_harness.login())
    response = await api.get('/getRouters')
    assert response.ok
    payload = await response.json()
    assert payload['code'] == HTTPStatus.OK
    assert builtin_routes(payload['data']) == {case.path for case in MENU_PAGES}


@pytest.mark.parametrize('case', MENU_PAGES, ids=lambda case: case.path)
async def test_builtin_menu_loads_data_and_content(browser_harness: BrowserHarness, case: PageCase) -> None:
    """每个真实菜单都必须加载业务内容及成功的后端响应，而不是只显示导航标题。"""
    page = await browser_harness.new_page(authenticated=True)
    if api_path := case.api:
        async with page.expect_response(
            lambda response: (
                urlparse(response.url).path.endswith(api_path)
                and response.request.method == 'GET'
                and response.request.resource_type in {'xhr', 'fetch'}
            )
        ) as pending:
            await page.goto(case.path)
        response = await pending.value
        assert response.ok, f'{case.path}: HTTP {response.status}'
        payload = await response.json()
        assert payload['code'] == HTTPStatus.OK, f'{case.path}: {payload.get("msg")}'
    else:
        await page.goto(case.path)
    main = page.locator('.app-main')
    await expect(main.locator(case.selector_for(Config.frontend_framework)).first).to_be_visible()
    if case.content:
        await expect(main).to_contain_text(case.content)
    await expect(page.locator('.tags-view-item.active, .tags-item.active')).to_contain_text(case.title)
    assert urlparse(page.url).path == case.path
    assert not [event for event in browser_harness.events if event['kind'] == 'pageerror']


@pytest.mark.parametrize('case', MENU_PAGES, ids=lambda case: case.path)
async def test_builtin_menu_requires_authentication(browser_harness: BrowserHarness, case: PageCase) -> None:
    """每个框架的全部内置管理菜单均由真实路由守卫保护。"""
    page = await browser_harness.new_page()
    await page.goto(case.path)
    await page.wait_for_url('**/login**')
    await expect(page.get_by_placeholder('账号')).to_be_visible()
    await expect(page.locator('.app-main')).to_have_count(0)


@pytest.mark.smoke
async def test_dashboard_page(browser_harness: BrowserHarness) -> None:
    """验证首页组件渲染完成。"""
    page = await browser_harness.new_page(authenticated=True)
    await page.goto('/index')
    await expect(page.locator('.app-main')).to_be_visible()
    await expect(page.locator('.tags-view-item.active, .tags-item.active')).to_contain_text('首页')


async def test_navbar_layout_settings_entry(browser_harness: BrowserHarness) -> None:
    """顶部工具栏省去设置按钮，头像菜单仍能打开布局设置。"""
    page = await browser_harness.new_page(authenticated=True)
    await page.goto('/system/post')
    navbar = page.locator('.navbar, .layout-header')
    await expect(navbar).to_be_visible()
    await expect(navbar.get_by_role('button', name='布局设置', exact=True)).to_have_count(0)
    await navbar.locator('.avatar-wrapper, .header-avatar').hover()
    account_menu = page.locator('.el-dropdown-menu:visible, .ant-dropdown-menu:visible')
    await account_menu.get_by_text('布局设置', exact=True).click()
    await expect(page.get_by_text('系统布局配置', exact=True)).to_be_visible()


async def test_navbar_theme_transition(browser_harness: BrowserHarness) -> None:
    """明暗双向切换时，应在对应的页面快照上播放圆形过渡。"""
    page = await browser_harness.new_page(authenticated=True)
    await page.emulate_media(reduced_motion='no-preference')
    await page.goto('/system/post')
    toggle = page.locator('.navbar, .layout-header').get_by_role('button', name=re.compile('主题'))
    await expect(toggle).to_have_attribute('aria-pressed', 'false')
    for pressed, snapshot in [('true', 'old'), ('false', 'new')]:
        if pressed == 'true':
            await toggle.click()
        else:
            await toggle.press('Enter')
        animation = await page.wait_for_function(
            """pseudo => document.getAnimations().find(({ effect }) =>
                effect?.pseudoElement === pseudo &&
                effect.getKeyframes().some(frame => frame.clipPath?.startsWith('circle('))
            )""",
            arg=f'::view-transition-{snapshot}(root)',
        )
        await animation.evaluate('animation => animation.finished.then(() => null)')
        await expect(toggle).to_have_attribute('aria-pressed', pressed)


async def test_layout_size_resizes_management_controls(browser_harness: BrowserHarness) -> None:
    """验证布局档位会调整表单、表格、分页和操作按钮，并保留输入及刷新后的偏好。"""
    page = await browser_harness.new_page(authenticated=True)
    await page.goto('/system/post')
    main = page.locator('.app-main')
    add = main.get_by_role('button', name=button_name('新增'))
    tool = main.locator('.right-toolbar button, .top-right-btn button').first
    row_action = main.get_by_role('row').get_by_role('button', name=button_name('修改')).first
    post_code = main.locator('input[placeholder="请输入岗位编码"]:visible')
    await post_code.fill('layout-size-test')
    status_select = main.locator('form .el-select .el-input__inner, form .el-select__wrapper, form .ant-select').first
    page_number = main.locator('.el-pager .number.active, .el-pager .number.is-active, .ant-pagination-item-active')
    data_row = main.locator('.el-table__body .el-table__row, .ant-table-tbody .ant-table-row').first
    menu_search = page.locator('.search-trigger, .ant-btn.header-search')
    dialog = page.get_by_role('dialog')
    stepper = dialog.locator('.el-input-number, .ant-input-number')
    previous_heights: dict[str, float] = {}

    toggle = (
        page.get_by_role('button', name='组件大小')
        if Config.frontend_framework == 'react'
        else page.locator('#size-select')
    )
    menu = page.locator('.el-dropdown-menu:visible, .ant-dropdown-menu:visible')
    if Config.frontend_framework == 'vue2':
        sizes = [('迷你', 24, 24, 12), ('小型', 28, 27, 13), ('中等', 32, 30, 14), ('默认', 40, 38, 16)]
    else:
        sizes = [('稍小', 24, 24, 12), ('默认', 32, 30, 14), ('较大', 40, 38, 16)]
    for name, height, diameter, font_size in sizes:
        await toggle.click()
        await menu.get_by_text(name, exact=True).click()
        await expect(add).to_have_css('height', f'{height}px')
        await expect(tool).to_have_css('width', f'{diameter}px')
        await expect(tool).to_have_css('height', f'{diameter}px')
        await expect(menu_search).to_have_css('height', f'{height + 6}px')
        for icon in (menu_search.locator('.svg-icon'), toggle.locator('.svg-icon')):
            await expect(icon).to_have_css('width', f'{font_size + 8}px')
            await expect(icon).to_have_css('height', f'{font_size + 8}px')
        await expect(row_action).to_have_css('font-size', f'{font_size}px')
        await expect(post_code).to_have_value('layout-size-test')
        if Config.frontend_framework == 'vue2':
            input_height = {'迷你': 28, '小型': 32, '中等': 36, '默认': 40}[name]
            await expect(post_code).to_have_css('height', f'{input_height}px')
        else:
            header = main.get_by_role('columnheader', name='岗位编码', exact=True)
            code_cell = data_row.locator('td:nth-child(3) .cell, td.ant-table-cell:nth-child(3)')
            for control in (header, code_cell, add):
                await expect(control).to_have_css('font-size', f'{font_size}px')
        await add.click()
        await expect(stepper).to_be_visible()
        for label, control in [
            ('筛选下拉框', status_select),
            ('表格数据行', data_row),
            ('当前页码', page_number),
            ('弹窗数字输入框', stepper),
        ]:
            # 对话框的入场动画可能缩放整块面板，用布局高度测量控件自身尺寸。
            current = await control.evaluate('element => element.offsetHeight')
            assert current > previous_heights.get(label, 0), f'{name}档的{label}高度未增加：{current}'
            previous_heights[label] = current
        await dialog.get_by_role('button', name=button_name('取消')).click()
        await expect(dialog).to_be_hidden()

    await page.reload()
    await expect(add).to_have_css('height', '40px')


async def test_druid_page(browser_harness: BrowserHarness) -> None:
    """验证数据监控页面主体。"""
    page = await browser_harness.new_page(authenticated=True)
    await page.goto('/monitor/druid')
    await expect(page.locator('.app-main')).to_contain_text('我是数据监控')


async def test_build_page(browser_harness: BrowserHarness) -> None:
    """验证表单构建器主体，而非仅匹配菜单标题。"""
    page = await browser_harness.new_page(authenticated=True)
    await page.goto('/tool/build')
    main = page.locator('.app-main')
    react = Config.frontend_framework == 'react'
    await expect(main).to_contain_text('表单设计器')
    await expect(main.locator('.builder-palette' if react else '.components-list')).to_be_visible()
    await expect(main.locator('.builder-canvas' if react else '.drawing-board')).to_be_visible()
    await expect(main.locator('.builder-properties' if react else '.right-board')).to_be_visible()
