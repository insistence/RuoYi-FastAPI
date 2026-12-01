import json
import shutil
import subprocess
from pathlib import Path

import pytest

from cli.runtime.plugin.scaffold.frontend import PluginFrontendScaffoldTemplateBuilder
from cli.runtime.plugin.scaffold.locales import PluginLocaleScaffoldBuilder


@pytest.mark.parametrize('framework', ['vue2', 'vue3', 'react'])
def test_source_plugin_views_use_local_namespace_and_reactive_host_adapter(framework: str) -> None:
    """源码插件视图使用本地命名空间及响应式宿主适配器。"""
    view = PluginFrontendScaffoldTemplateBuilder.build_crud_view('demo', framework)
    assert "from '../i18n'" in view
    assert 'plugin.demo:nameRequired' in view
    assert 'plugin.demo:deleteConfirm' in view
    assert 'plugin.demo:editTitle' in view
    assert '名称不能为空' not in view
    assert 'label="名称"' not in view
    if framework == 'react':
        assert 'useI18n()' in view
        assert 'useLocalizedFormErrors(form)' in view
    else:
        assert ':validate-on-rule-change="false"' in view
        if framework == 'vue3':
            assert 'useLocaleForm(itemRef)' in view
        assert 'dialogTitle =' not in view or 'computed(' in view


def test_plugin_locale_scaffold_keeps_future_languages_pending_in_its_own_directory(tmp_path: Path) -> None:
    """插件翻译脚手架在自身目录保留待支持的语言。"""
    frontend = tmp_path / 'web'
    meta = PluginLocaleScaffoldBuilder.load_metadata(frontend)
    meta['locales'].append({'code': 'ja-JP', 'enabled': True, 'fallback': ['en-US'], 'direction': 'ltr'})
    meta_path = frontend / 'src' / 'i18n' / 'locale-meta.json'
    meta_path.parent.mkdir(parents=True)
    meta_path.write_text(json.dumps(meta), encoding='utf-8')
    root = frontend / 'plugins' / 'demo'
    generated = dict(PluginLocaleScaffoldBuilder.build_files('demo', root, frontend))
    assert all(path.is_relative_to(root) for path in generated)
    zh = json.loads(generated[root / 'locales' / 'zh-CN.json'])
    en = json.loads(generated[root / 'locales' / 'en-US.json'])
    ja = json.loads(generated[root / 'locales' / 'ja-JP.json'])
    assert zh.keys() == en.keys() == ja.keys()
    assert all(value == '' for value in ja.values())
    assert "const namespace = 'plugin.demo'" in generated[root / 'i18n.ts']
    assert 'createPluginI18n(meta, resources, namespace)' in generated[root / 'i18n.ts']
    assert json.loads(generated[root / 'locale-meta.json']) == meta
    assert "new URL('./locale-meta.json', import.meta.url)" in generated[root / 'x18n.config.mjs']
    assert 'src/i18n/locale-meta.json' not in generated[root / 'i18n.ts']
    bundle = dict(PluginLocaleScaffoldBuilder.build_bundle_files(tmp_path / 'bundle', frontend))
    assert json.loads(bundle[tmp_path / 'bundle' / 'src' / 'locale-meta.json']) == meta
    assert all(value == '' for value in json.loads(bundle[tmp_path / 'bundle' / 'locales' / 'ja-JP.json']).values())


def test_plugin_locale_scaffold_rejects_locale_paths_outside_plugin(tmp_path: Path) -> None:
    """插件翻译脚手架拒绝越出插件目录的路径。"""
    meta = PluginLocaleScaffoldBuilder.load_metadata(tmp_path)
    meta['locales'].append({'code': '../escape'})
    path = tmp_path / 'src' / 'i18n' / 'locale-meta.json'
    path.parent.mkdir(parents=True)
    path.write_text(json.dumps(meta), encoding='utf-8')
    with pytest.raises(ValueError, match='路径分隔符'):
        PluginLocaleScaffoldBuilder.build_files('demo', tmp_path / 'plugins' / 'demo', tmp_path)
    with pytest.raises(ValueError, match='路径分隔符'):
        PluginLocaleScaffoldBuilder.build_bundle_files(tmp_path / 'bundle', tmp_path)


def test_bundle_registry_honors_its_own_declared_language_families() -> None:
    """资源包注册表遵循自身声明的语系。"""
    node = shutil.which('node')
    if not node:
        pytest.skip('Node is required for the generated bundle runtime check')
    template = Path(__file__).resolve().parents[4] / 'cli/runtime/plugin/scaffold/assets/web/i18n.js.tmpl'
    script = r"""
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const source = readFileSync(0, 'utf8').replace(/^import .*\r?\n/gm, '').split('const namespace =')[0]
const { createLocaleRegistry } = await import('data:text/javascript,' + encodeURIComponent(source))
const meta = { sourceLocale: 'zh-CN', defaultLocale: 'en-US', languageFallbacks: { en: 'en-US' },
  locales: ['zh-CN', 'en-US'].map(code => ({ code, enabled: true, aliases: [], fallback: [] })) }
const resources = { 'zh-CN': { plugin: {} }, 'en-US': { plugin: {} } }
const registry = createLocaleRegistry(meta, resources)
assert.equal(registry.resolve('en-GB'), 'en-US')
assert.equal(registry.resolve('zh-Hant'), 'en-US')
assert.deepEqual(registry.chain('en-US'), ['en-US', 'zh-CN'])
assert.throws(() => createLocaleRegistry({ ...meta, languageFallbacks: { en: 'ja-JP' } }, resources), /Invalid language fallback/)
"""
    result = subprocess.run(
        [node, '--input-type=module', '-e', script],
        input=template.read_text(encoding='utf-8'),
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=30,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
