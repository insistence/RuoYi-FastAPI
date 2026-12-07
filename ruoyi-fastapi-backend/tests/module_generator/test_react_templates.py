import json
import subprocess
from pathlib import Path

import pytest
from jinja2 import StrictUndefined
from test_generated_time_contract import make_table, render_case, render_table

from module_generator.service.gen_service import GenTableService
from utils.gen_util import GenProjectLayout
from utils.template_util import TemplateInitializer, TemplateUtils


@pytest.mark.parametrize('db_type', ['mysql', 'postgresql'])
@pytest.mark.parametrize('category', ['crud', 'tree', 'sub'])
def test_react_templates_render_all_business_files(db_type: str, category: str) -> None:
    """React 模板渲染全部业务文件。"""
    table = make_table(db_type, category, 'react-antd')
    rendered = render_case(db_type, category, 'react-antd')
    files = {TemplateUtils.get_file_name(name, table): text for name, text in rendered.items()}
    assert '' not in files
    assert len(files) == len(rendered)
    src = GenProjectLayout.discover('react-antd').frontend_src_path('react')
    assert {name for name in files if name.startswith(f'{src}/')} == {
        f'{src}/api/test/item.ts',
        f'{src}/types/api/test/item.types.ts',
        f'{src}/views/test/item/index.tsx',
        f'{src}/views/test/item/view.tsx',
    }
    page = files[f'{src}/views/test/item/index.tsx']
    assert 'serializeTimeFieldsForSubmit' in page
    assert 'prepareTimeFields' in page
    assert 'BusinessDateTimePicker' in page
    assert 'beginBirthday' in page
    assert 'beginOpeningTime' in page
    assert 'test:item:edit' in page
    assert 'ViewDrawer' in page
    assert '<template>' not in page
    assert '<ManagementList' in page and 'filters={' in page and 'actions={' in page
    assert "import Table from '@/components/Table'" in page
    assert 'useDict(' not in page
    view = files[f'{src}/views/test/item/view.tsx']
    assert 'DetailCard' in view and "t('common:basicInfo')" in view
    if category == 'tree':
        assert 'TreeSelect' in page
        assert 'excludeBranch(parents, row.itemId)' in page
        assert 'edit(undefined, row)' in page
        assert 'const rootId = 0' in page
        assert 'parent?.itemId ?? rootId' in page
    if category == 'sub':
        assert 'timedetailList' in page
        assert 'original, ...row' in page
        assert "name={[field.name, 'parentItemId']}" not in page
        assert "name={[field.name, 'detailId']}" in page
        assert "import Table from '@/components/Table'" in view


@pytest.mark.parametrize('category', ['crud', 'tree', 'sub'])
def test_react_templates_do_not_depend_on_missing_context(category: str) -> None:
    """React 模板无需缺失的上下文项。"""
    table = make_table('mysql', category, 'react-antd')
    context = TemplateUtils.prepare_context(table)
    environment = TemplateInitializer.init_jinja2()
    environment.undefined = StrictUndefined
    for name in TemplateUtils.get_template_list(table):
        if name.startswith('react/'):
            environment.get_template(name).render(**context)


def test_react_tree_uses_string_root_for_string_parent_field() -> None:
    """字符型父键的新增表单和选择器使用同一个字符串根节点。"""
    table = make_table('mysql', 'tree', 'react-antd')
    assert table.columns
    parent = next(column for column in table.columns if column.python_field == 'parentId')
    parent.column_type = 'varchar(32)'
    parent.python_type = 'str'
    page = render_table(table, 'mysql')['react/index-tree.tsx.jinja2']
    assert "const rootId = '0'" in page
    assert 'parent?.itemId ?? rootId' in page
    assert 'itemId: rootId' in page


def test_react_form_validation_triggers_follow_the_generated_control() -> None:
    """选择主表字典选项时校验，子表的文本字段在失焦时校验。"""
    table = make_table('mysql', 'sub', 'react-antd')
    assert table.columns and table.sub_table and table.sub_table.columns
    table.columns[1].html_type = 'radio'
    table.columns[1].dict_type = 'item_labels'
    table.columns[1].is_required = '1'
    child = table.sub_table.columns[2]
    child.html_type = 'input'
    child.python_type = 'str'
    child.column_type = 'varchar(30)'
    child.is_required = '1'
    page = render_table(table, 'mysql')['react/index.tsx.jinja2']
    assert "useDict('item_labels')" in page
    items = [item.split('</Form.Item>', 1)[0] for item in page.split('<Form.Item')[1:]]
    assert any('name="itemName"' in item and 'validateTrigger="onChange"' in item for item in items)
    assert any("name={[field.name, 'birthday']}" in item and 'validateTrigger="onBlur"' in item for item in items)


def test_react_generated_fields_respect_range_contract_and_child_keys() -> None:
    """非时间字段保留单值查询，子表自增键随行保存，外键由宿主填充。"""
    table = make_table('mysql', 'sub', 'react-antd')
    assert table.columns and table.sub_table and table.sub_table.columns
    table.columns[1].query_type = 'BETWEEN'
    child_key = table.sub_table.columns[0]
    child_key.increment = True
    assert table.sub_table.pk_column
    table.sub_table.pk_column.increment = True
    page = render_table(table, 'mysql')['react/index.tsx.jinja2']
    assert '<Form.Item name="itemName" label=' in page and 'name="beginItemName"' not in page
    assert 'name="beginBirthday"' in page and 'name="endBirthday"' in page
    assert "name={[field.name, 'detailId']} hidden" in page
    assert "name={[field.name, 'parentItemId']}" not in page


@pytest.mark.parametrize('category', ['crud', 'tree', 'sub'])
def test_react_preview_preserves_unicode_and_safe_string_literals(category: str, tmp_path: Path) -> None:
    """React 预览保留 Unicode 并安全生成字符串字面量。"""
    table = make_table('mysql', category, 'react-antd')
    label = '中文名称「测试」😀 "引号" \\路径 <标签> & 单引号\''
    assert table.columns
    table.columns[1].column_comment = label
    if table.sub_table:
        assert table.sub_table.columns
        table.sub_table.columns[2].column_comment = '子表日期'
    context = TemplateUtils.prepare_context(table)
    environment = TemplateInitializer.init_jinja2()
    templates = TemplateUtils.get_template_list(table)
    filenames = [TemplateUtils.get_file_name(name, table) for name in templates]
    files = GenTableService._render_files(environment, (templates, filenames, context, table))
    namespace = context['i18nNamespace']
    i18n = context['generatedI18n']
    resource = files[i18n.frontend_catalog_path('zh-CN')]
    assert '中文名称「测试」😀' in resource
    assert '\\u4e2d' not in resource
    assert '\ufffd' not in resource
    values = json.loads(resource)
    assert values['fields']['itemName']['label'] == label
    label_key = f'{namespace}:fields.itemName.label'
    sources = {name: content for name, content in files.items() if name.endswith('.tsx')}
    assert {Path(name).name for name in sources} == {'index.tsx', 'view.tsx'}
    for name, rendered in sources.items():
        # 预览和下载的 TSX 引用语言资源，避免将用户标签嵌入源码或原始 HTML。
        assert f"t('{label_key}')" in rendered
        assert '<标签>' not in rendered
        if category == 'sub' and not name.endswith('/view.tsx'):
            assert table.sub_table is not None and table.sub_table.columns
            child = table.sub_table.columns[2]
            child_key = f'{namespace}:subfields.{table.sub_table.business_name}.{child.python_field}.label'
            assert f"t('{child_key}')" in rendered
            assert values['subfields'][table.sub_table.business_name][child.python_field]['label'] == '子表日期'

    specimen = tmp_path / 'unicode-preview.json'
    specimen.write_text(
        json.dumps(
            {'sources': sources, 'namespace': namespace, 'resources': values, 'label': label, 'key': label_key},
            ensure_ascii=False,
        ),
        encoding='utf-8',
    )
    script = r"""
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createRequire} = require('node:module');
const load = createRequire(process.argv[1] + '/package.json');
const specimen = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
(async () => {
  for (const [name, source] of Object.entries(specimen.sources)) {
    await load('vite').transformWithOxc(source, name, {lang:'tsx'});
  }
  const engine = load('i18next').createInstance();
  await engine.init({lng:'zh-CN', defaultNS:specimen.namespace, initAsync:false,
    resources:{'zh-CN':{[specimen.namespace]:specimen.resources}}, interpolation:{escapeValue:false}});
  const translated = engine.t(specimen.key);
  assert.equal(translated, specimen.label);
  const React = load('react');
  const html = load('react-dom/server').renderToStaticMarkup(React.createElement('span', null, translated));
  assert.ok(html.includes('中文名称「测试」😀'));
  assert.ok(html.includes('&lt;标签&gt;'));
  assert.ok(!html.includes('<标签>'));
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
    result = subprocess.run(
        ['node', '-e', script, str(i18n.app_root), str(specimen)],
        capture_output=True,
        text=True,
        encoding='utf-8',
        check=False,
        timeout=60,
    )
    assert result.returncode == 0, result.stderr
