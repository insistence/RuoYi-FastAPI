import json
import subprocess
from pathlib import Path

import pytest
from test_generated_time_contract import column, make_table, render_table

from utils.gen_util import GenProjectLayout


@pytest.mark.parametrize(('framework', 'web_type'), [('vue2', 'element-ui'), ('vue3', 'element-plus')])
def test_generated_vue_page_controls_and_requests(framework: str, web_type: str) -> None:
    """按两个宿主渲染并运行列表、字符串树主键及主子表的组件逻辑。"""
    pages: dict[str, str] = {}
    for category in ('crud', 'tree', 'sub'):
        table = make_table('mysql', category, web_type)
        assert table.columns and table.pk_column
        for field in (table.pk_column, table.columns[0]):
            field.python_type, field.column_type = 'str', 'varchar(64)'
        if category == 'crud':
            numeric = column('status', 'integer', 'int')
            numeric.html_type, numeric.dict_type = 'select', 'status_codes'
            active = column('active', 'boolean', 'bool')
            active.html_type, active.dict_type = 'radio', 'boolean_codes'
            table.columns.extend([numeric, active])
        if category == 'tree':
            table.columns[-1].python_type = 'str'
        if table.sub_table:
            assert table.sub_table.pk_column and table.sub_table.columns
            for field in (table.sub_table.pk_column, table.sub_table.columns[0]):
                field.python_type, field.column_type = 'str', 'varchar(64)'
            readonly = column('read_only', 'varchar(64)', 'str')
            readonly.insert = readonly.edit = False
            table.sub_table.columns.append(readonly)
        rendered = render_table(table, 'mysql')
        page = next(content for name, content in rendered.items() if '/index' in name and name.endswith('.vue.jinja2'))
        drawer = next(content for name, content in rendered.items() if name.endswith('/view.vue.jinja2'))
        root = 'ManagementList' if framework == 'vue3' else 'management-list'
        assert f'<{root}>' in page
        assert '<template #filters>' in page and '<template #actions>' in page
        assert 'v-model="form.itemId"' in page
        assert '@click="handleExport"' in page
        assert 'v-hasPermi="[\'test:item:export\']"' in page
        if category == 'crud':
            filters = page.split('<template #actions>')[0]
            assert ':value="Number(dict.value)"' in filters
            assert ':value="true"' in filters and ':value="false"' in filters
        if category == 'sub':
            assert 'v-model="scope.row.detailId"' in page
            assert 'v-model="scope.row.readOnly"' not in page
            assert '{{ scope.row.readOnly }}' in page
            assert 'info.timedetailList' in drawer
            assert 'row.readOnly' in drawer and 'row.parentItemId' not in drawer
        pages[category] = page
        pages['drawer'] = drawer

    host = GenProjectLayout.discover(web_type).frontend_root / framework / 'web'
    result = subprocess.run(
        ['node', str(Path(__file__).with_name('vue_page_runtime.mjs')), framework],
        cwd=host,
        input=json.dumps(pages),
        text=True,
        encoding='utf-8',
        capture_output=True,
        timeout=30,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
