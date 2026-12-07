import asyncio
import json
import re
from http import HTTPStatus
from pathlib import Path
from typing import Any
from urllib.parse import urlparse
from uuid import uuid4
from zipfile import ZipFile

import pytest
from playwright.async_api import Locator, expect

from common.browser_harness import BrowserHarness
from common.config import Config
from common.ui import button_name
from system.page import SystemPage

pytestmark = pytest.mark.e2e


class GenTableTest(SystemPage):
    """
    只操作本用例导入的生成配置，验证编辑、代码预览及下载。

    :cvar table_id: 代码生成表的记录标识
    :cvar table_name: 表名称
    :cvar table_comment: 表描述过滤条件
    """

    table_id: int | None = None
    table_name: str = ''
    table_comment: str = ''

    def table_row(self) -> Locator:
        """
        定位代码生成列表中的目标表。

        :return: 匹配目标表名的数据行定位器
        """
        return self.row(self.table_name)

    async def search_table(self) -> dict[str, Any]:
        """
        等待搜索接口与表格完成，避免初始响应覆盖查询结果。

        :return: 随调用传入或返回的结构化数据
        """
        form = self.page.locator('form').first
        await (
            form.locator('.el-form-item, .ant-form-item')
            .filter(has_text='表名称')
            .locator('input')
            .fill(self.table_name)
        )
        async with self.page.expect_response(
            lambda response: urlparse(response.url).path.endswith('/tool/gen/list')
        ) as pending:
            await form.get_by_role('button', name=button_name('搜索')).click()
        payload = await (await pending.value).json()
        assert payload['code'] == HTTPStatus.OK, payload
        await expect(self.page.locator('.el-table .el-loading-mask:visible, .ant-spin-spinning:visible')).to_have_count(
            0
        )
        return payload

    async def import_table(self) -> None:
        """从未导入的真实表中选择一张，不删除任何既有生成配置。"""
        async with self.page.expect_response(
            lambda response: urlparse(response.url).path.endswith('/tool/gen/db/list')
        ) as pending:
            await self.page.get_by_role('button', name=button_name('导入')).click()
        payload = await (await pending.value).json()
        assert payload['code'] == HTTPStatus.OK and payload['rows'], payload
        self.table_name = payload['rows'][0]['tableName']
        dialog = self.page.get_by_role('dialog', name='导入表', exact=True)
        row = dialog.locator('tbody tr').filter(has=self.page.get_by_text(self.table_name, exact=True))
        await row.locator('.el-checkbox, .ant-checkbox-wrapper').click()
        await expect(row.locator('input[type=checkbox]')).to_be_checked()
        async with self.page.expect_response(
            lambda response: (
                response.request.method == 'POST' and urlparse(response.url).path.endswith('/tool/gen/importTable')
            )
        ) as pending:
            await dialog.get_by_role('button', name=re.compile(r'确\s*定$')).click()
        result = await (await pending.value).json()
        assert result['code'] == HTTPStatus.OK, result
        await expect(dialog).to_be_hidden()
        listed = await self.search_table()
        assert len(listed['rows']) == 1, listed
        self.table_id = listed['rows'][0]['tableId']
        await expect(self.table_row()).to_have_count(1)

    async def edit_table(self) -> None:
        """修改实际生成配置，并重新读取确认服务端持久化结果。"""
        details = await self.action(
            self.table_row().locator('td').last.get_by_role('button').nth(1).click,
            f'/tool/gen/{self.table_id}',
        )
        await self.page.wait_for_url(f'**/tool/gen-edit/index/{self.table_id}**')
        self.table_comment = f'生成验收{uuid4().hex[:8]}'
        await self.page.get_by_role('tab', name='基本信息', exact=True).click()
        comment = (
            self.page.get_by_role('tabpanel', name='基本信息', exact=True)
            .locator('.el-form-item:visible, .ant-form-item:visible')
            .filter(has_text='表描述')
            .locator('input')
        )
        # URL 和输入框可见时详情仍可能在加载，必须等初始值回填后再修改。
        await expect(comment).to_have_value(details['data']['info']['tableComment'])
        await comment.fill(self.table_comment)
        if self.is_react:
            await self.page.get_by_role('tab', name='生成信息', exact=True).click()
            await self.choose(
                self.page.get_by_role('tabpanel').filter(visible=True), '前端类型', 'React Ant Design 模板'
            )
        async with self.page.expect_response(
            lambda response: response.request.method == 'PUT' and urlparse(response.url).path.endswith('/tool/gen')
        ) as pending:
            await self.page.get_by_role('button', name=button_name('提交')).click()
        response = await pending.value
        submitted = response.request.post_data_json
        assert isinstance(submitted, dict), submitted
        assert submitted['tableComment'] == self.table_comment, submitted
        await self.payload(response)
        await self.page.wait_for_url(re.compile(r'/tool/gen(?:\?.*)?$'))
        listed = await self.search_table()
        assert listed['rows'][0]['tableComment'] == self.table_comment
        await expect(self.table_row()).to_contain_text(self.table_comment)

    async def select_preview_file(self, dialog: Locator, name: str) -> None:
        """
        通过预览标签或弹窗内的溢出菜单切换到指定文件。

        :param dialog: 测试正在操作的对话框
        :param name: 用于查找或标识当前对象的名称
        """
        tab = dialog.get_by_role('tab', name=name, exact=True)
        target = tab
        menu = dialog.get_by_role('listbox')
        more = dialog.locator('button[aria-haspopup="listbox"]')
        if self.is_react and await more.is_visible():
            await more.click()
            await expect(menu).to_be_visible()
            option = menu.get_by_role('option', name=name, exact=True)
            if await option.count():
                target = option
            else:
                await more.click()
                await expect(menu).to_be_hidden()
        await target.click()
        await expect(tab).to_have_attribute('aria-selected', 'true')
        if self.is_react:
            await expect(menu).to_be_hidden()

    async def preview_and_download(self) -> None:
        """核对预览接口、可见 Python 代码和实际下载 ZIP 的内容。"""
        async with self.page.expect_response(
            lambda response: urlparse(response.url).path.endswith(f'/tool/gen/preview/{self.table_id}')
        ) as pending:
            await self.table_row().locator('td').last.get_by_role('button').nth(0).click()
        payload = await (await pending.value).json()
        assert payload['code'] == HTTPStatus.OK, payload
        code = payload['data']
        assert any(name.endswith('do.py.jinja2') for name in code), code.keys()
        assert 'typescript/api.ts.jinja2' in code and 'typescript/types.ts.jinja2' in code
        if self.is_react:
            assert any(name.endswith('.tsx.jinja2') for name in code), code.keys()
        assert any(self.table_comment in source for source in code.values())
        dialog = self.page.get_by_role('dialog', name='代码预览', exact=True)
        await expect(dialog.locator('pre:visible').first).to_contain_text('class')
        await expect(dialog.locator('pre:visible').first).to_contain_text(self.table_comment)
        for filename in ('api.ts', 'types.ts'):
            await self.select_preview_file(dialog, filename)
            preview = dialog.locator('pre:visible').first
            await expect(preview).to_have_text(code[f'typescript/{filename}.jinja2'])
            if Config.frontend_framework == 'vue2':
                await expect(preview.locator('.hljs-keyword').first).to_be_visible()
        locale_files = {
            name: source for name, source in code.items() if '/i18n/locales/' in name and name.endswith('.json')
        }
        assert any('/zh-CN/' in name for name in locale_files), code.keys()
        assert any('/en-US/' in name for name in locale_files), code.keys()
        for name, source in locale_files.items():
            await self.select_preview_file(dialog, name)
            preview = dialog.locator('pre:visible').first
            await expect(preview).to_have_text(source)
            rendered = await preview.inner_text()
            assert json.loads(rendered) == json.loads(source)
        await dialog.locator('.el-dialog__headerbtn, .ant-modal-close').click()
        async with self.page.expect_download() as pending:
            await self.table_row().locator('td').last.get_by_role('button').nth(4).click()
        download = await pending.value
        assert download.suggested_filename.endswith('.zip')
        zip_path = Path(await download.path())

        def read_generated_code() -> tuple[list[str], str]:
            """
            从导出压缩包读取生成的源码。

            :return: 压缩包内的文件名及拼接后的源码
            """
            with ZipFile(zip_path) as archive:
                names = archive.namelist()
                return names, '\n'.join(archive.read(name).decode('utf-8') for name in names if name.endswith('.py'))

        names, generated = await asyncio.to_thread(read_generated_code)
        catalogs = {name for name in code if '/i18n/catalogs/' in name and name.endswith('.po')}
        assert catalogs and catalogs.union(locale_files).issubset(names), names
        (web_src,) = {name.rsplit('/i18n/locales/', 1)[0] for name in locale_files}
        (backend_root,) = {name.rsplit('/i18n/catalogs/', 1)[0] for name in catalogs}
        assert any(name.startswith(f'{web_src}/api/') and name.endswith('.ts') for name in names), names
        assert any(name.startswith(f'{web_src}/types/api/') and name.endswith('.types.ts') for name in names), names
        page_suffix = '.tsx' if self.is_react else '.vue'
        assert any(name.startswith(f'{web_src}/views/') and name.endswith(page_suffix) for name in names), names
        if self.is_react:
            assert not any(name.endswith('.vue') for name in names), names
        assert any(name.startswith(f'{backend_root}/') and name.endswith('.py') for name in names), names
        assert self.table_comment in generated and self.table_name in generated

    async def delete_table(self) -> None:
        """通过界面移除刚创建的元数据，并确认实际业务表仍存在。"""
        await self.table_row().locator('td').last.get_by_role('button').nth(2).click()
        async with self.page.expect_response(
            lambda response: (
                response.request.method == 'DELETE'
                and urlparse(response.url).path.endswith(f'/tool/gen/{self.table_id}')
            )
        ) as pending:
            await self.page.get_by_role('button', name=button_name('确定')).click()
        assert (await (await pending.value).json())['code'] == HTTPStatus.OK
        self.table_id = None
        await self.search_table()
        await expect(self.table_row()).to_have_count(0)
        api = await self.harness.api_context(self.token)
        available = await api.get('/tool/gen/db/list', params={'tableName': self.table_name})
        assert any(row['tableName'] == self.table_name for row in (await available.json())['rows'])

    async def cleanup_imported_table(self) -> None:
        """失败时仍只清理由本次导入取得 ID 的元数据。"""
        if self.table_id is not None:
            api = await self.harness.api_context(self.token)
            response = await api.delete(f'/tool/gen/{self.table_id}')
            assert (await response.json())['code'] == HTTPStatus.OK


@pytest.mark.asyncio
async def test_gen_table_page(browser_harness: BrowserHarness) -> None:
    """测试真实数据库表的导入、编辑、预览、下载与删除。"""
    test = GenTableTest()
    await test.setup(browser_harness)
    try:
        async with test.page.expect_response(lambda response: urlparse(response.url).path.endswith('/tool/gen/list')):
            await test.page.goto(Config.frontend_url + '/tool/gen')
        await test.import_table()
        await test.edit_table()
        await test.preview_and_download()
        await test.delete_table()
    finally:
        await test.cleanup_imported_table()
