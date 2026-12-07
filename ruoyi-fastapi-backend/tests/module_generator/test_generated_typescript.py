import json
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import pytest
from test_generated_time_contract import column, make_table, render_table

from utils.gen_util import GenProjectLayout
from utils.template_util import TemplateUtils


@pytest.mark.parametrize(
    ('framework', 'web_type'), [('react', 'react-antd'), ('vue2', 'element-ui'), ('vue3', 'element-plus')]
)
def test_generated_typescript_matches_host(framework: str, web_type: str) -> None:
    """用宿主的严格类型配置编译生成的 CRUD、树表和主子表。"""
    layout = GenProjectLayout.discover(web_type)
    web_root = Path(layout.frontend_src_path(framework)).parent
    host = layout.frontend_root / framework / 'web'
    cache = host / '.cache'
    cache.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=cache) as temporary:
        project = Path(temporary)
        for category in ('crud', 'tree', 'sub'):
            db_type = 'postgresql' if category == 'tree' else 'mysql'
            table = make_table(db_type, category, web_type)
            table.module_name = f'test_{category}'
            table.function_name = '业务记录\n多行说明'
            assert table.columns
            flags = column('flags', 'varchar(64)', 'str')
            flags.html_type = 'checkbox'
            flags.dict_type = 'sys_test'
            table.columns.append(flags)
            for name, sql_type, python_type, control in (
                ('amount', 'decimal(10,2)', 'Decimal', 'input'),
                ('picture', 'varchar(255)', 'str', 'imageUpload'),
                ('attachments', 'text', 'str', 'fileUpload'),
                ('description', 'text', 'str', 'editor'),
                ('active', 'boolean', 'bool', 'input'),
                ('extras', 'json', 'dict', 'textarea'),
            ):
                field = column(name, sql_type, python_type)
                field.html_type = control
                table.columns.append(field)
            if table.sub_table and table.sub_table.columns:
                table.sub_table.columns.extend([flags.model_copy(), column('tags', 'json', 'list')])
            for template, content in render_table(table, db_type).items():
                filename = TemplateUtils.get_file_name(template, table)
                if Path(filename).is_relative_to(web_root / 'src'):
                    target = project / Path(filename).relative_to(web_root)
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_text(content, encoding='utf-8')

            assert (project / 'src/api' / f'test_{category}' / 'item.ts').is_file()
            types = (project / 'src/types/api' / f'test_{category}' / 'item.types.ts').read_text(encoding='utf-8')
            assert 'occurredAt?: IsoTimestamp | null' in types
            assert 'birthday?: string | null' in types

        shutil.copyfile(host / 'src/types/api/contracts.ts', project / 'src/types/api/contracts.ts')
        paths = json.loads((host / 'tsconfig.json').read_text(encoding='utf-8'))['compilerOptions']['paths']
        aliases = {name: [(host / path).as_posix() for path in values] for name, values in paths.items()}
        aliases['@/*'].insert(0, './src/*')
        config = {
            'extends': (host / 'tsconfig.json').as_posix(),
            'compilerOptions': {'paths': aliases},
            'include': ['./src/**/*', (host / 'src/**/*.d.ts').as_posix()],
        }
        (project / 'tsconfig.json').write_text(json.dumps(config), encoding='utf-8')
        compiler = 'typescript/bin/tsc' if framework == 'react' else 'vue-tsc/bin/vue-tsc.js'
        result = subprocess.run(
            ['node', str(host / 'node_modules' / compiler), '-p', str(project), '--noEmit', '--pretty', 'false'],
            cwd=host,
            capture_output=True,
            text=True,
            encoding='utf-8',
            timeout=120,
            check=False,
        )
        assert result.returncode == 0, result.stdout + result.stderr


def test_generated_json_filters_and_payload_use_the_expected_wire_formats() -> None:
    """执行生成的 API 与表单代码，验证字符串主键、JSON 筛选、输入校验和写入请求。"""
    table = make_table('mysql', 'crud', 'react-antd')
    assert table.columns and table.pk_column
    table.pk_column.python_type = table.columns[0].python_type = 'str'
    table.pk_column.column_type = table.columns[0].column_type = 'varchar(64)'
    table.columns.extend([column('extras', 'json', 'dict'), column('tags', 'json', 'list')])
    rendered = render_table(table, 'mysql')
    sources = {name: rendered[f'typescript/{name}.ts.jinja2'] for name in ('api', 'fields')}
    script = """
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { SourceTextModule, SyntheticModule } from 'node:vm';
const sources = JSON.parse(readFileSync(0, 'utf8'));
async function load(name) {
  const source = new SourceTextModule(stripTypeScriptTypes(sources[name]));
  await source.link((id) => {
    const key = id === '@/utils/request' ? 'default' : 't';
    assert.ok(id === '@/utils/request' || id === '@/i18n', id);
    return new SyntheticModule([key], function () { this.setExport(key, value => value); });
  });
  await source.evaluate();
  return source.namespace;
}
const api = await load('api');
const fields = await load('fields');
assert.equal(api.getItem('A#3').url, '/test/item/A%233');
assert.equal(api.delItem(['A#3', 'B?1']).url, '/test/item/A%233,B%3F1');
const values = {extras: {key: ['a&b', 0]}, tags: [false, {id: 4}, 'a,b']};
const formatted = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, fields.formatJsonField(value)]));
assert.deepEqual(fields.parseItemFormJson(formatted, assert.fail), values);
const filters = fields.parseItemQueryFormJson(formatted, assert.fail);
assert.deepEqual(filters, values);
const request = api.listItem({...filters, pageNum: 2});
assert.deepEqual(request.params, {...formatted, pageNum: 2});
assert.deepEqual(api.encodeItemQuery({extras: {}, tags: []}), {extras: '{}', tags: '[]'});
assert.deepEqual(api.encodeItemQuery({extras: null}), {extras: undefined, tags: undefined});
assert.deepEqual(api.addItem(values).data, values);
const errors = [];
for (const input of [{extras: '[]'}, {tags: '{}'}, {extras: '{'}]) {
  assert.equal(fields.parseItemFormJson(input, message => errors.push(message)), null);
}
assert.equal(errors.length, 3);
"""
    result = subprocess.run(
        ['node', '--experimental-vm-modules', '--input-type=module', '-e', script],
        input=json.dumps(sources),
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=30,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
