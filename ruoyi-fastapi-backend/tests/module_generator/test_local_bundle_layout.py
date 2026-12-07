import json
from pathlib import Path

import pytest

from exceptions.exception import ServiceWarning
from module_generator.entity.vo.gen_vo import GenTableModel
from module_generator.service.gen_service import GenTableService
from utils.gen_i18n_util import GenI18nUtil
from utils.gen_util import GenProjectLayout


@pytest.mark.parametrize('use_app_root', [False, True])
def test_frontend_override_resolves_ambiguous_checkouts_and_reads_selected_locales(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch, use_app_root: bool
) -> None:
    """同级候选目录存在歧义时，显式聚合目录或 Web 应用路径均可选定词库。"""
    backend = tmp_path / 'api'
    backend.mkdir()
    monkeypatch.setenv('RUOYI_BACKEND_ROOT', str(backend))
    monkeypatch.delenv('RUOYI_FRONTEND_ROOT', raising=False)
    for checkout, locale in [('客户界面', 'fr-FR'), ('管理后台', 'de-DE')]:
        app = tmp_path / checkout / 'vue3/web'
        (app / 'src/i18n').mkdir(parents=True)
        (app / 'package.json').write_text('{}', encoding='utf-8')
        (app / 'src/i18n/locale-meta.json').write_text(
            json.dumps(
                {'sourceLocale': 'zh-CN', 'locales': [{'code': code, 'enabled': True} for code in ['zh-CN', locale]]}
            ),
            encoding='utf-8',
        )
    table = GenTableModel(module_name='sales', business_name='item', tpl_web_type='element-plus')
    with pytest.raises(ServiceWarning) as error:
        GenI18nUtil(table)
    assert error.value.msg_key == 'generator.ambiguousFrontendRoot'

    selected = tmp_path / '管理后台'
    monkeypatch.setenv('RUOYI_FRONTEND_ROOT', str(selected / 'vue3/web' if use_app_root else selected))
    i18n = GenI18nUtil(table)
    assert i18n.locales == ['zh-CN', 'de-DE']
    assert '管理后台/vue3/web/src/i18n/locales/de-DE/generated.sales.item.json' in i18n.artifacts()


@pytest.mark.parametrize('legacy_framework', ['vue3', 'vue2', None])
def test_local_bundle_carries_forward_matching_legacy_translations(
    tmp_path: Path, legacy_framework: str | None
) -> None:
    """首次生成到新目录时继承旧包 PO 和同框架的 JSON，之后优先保留新路径的译文。"""
    i18n = GenI18nUtil(GenTableModel(module_name='demo', business_name='item', tpl_web_type='element-plus'))
    files = i18n.artifacts()
    legacy_json = tmp_path / 'frontend/src/i18n/locales/en-US/generated.demo.item.json'
    legacy_json.parent.mkdir(parents=True)
    legacy_json.write_text('{"title": "Reviewed title"}', encoding='utf-8')
    if legacy_framework:
        readme = tmp_path / 'i18n/generated.demo.item.README.md'
        readme.parent.mkdir()
        readme.write_text(
            f'# generated.demo.item\n\n目标应用：{legacy_framework}/web；基准语言：zh-CN。', encoding='utf-8'
        )
    legacy_po = tmp_path / 'backend/i18n/catalogs/en-US/LC_MESSAGES/core/generated.demo.item.po'
    legacy_po.parent.mkdir(parents=True)
    key = 'generated.demo.item.title'
    legacy_po.write_text(i18n.po_content({key: 'Reviewed backend title'}, 'en-US'), encoding='utf-8')

    GenTableService._merge_local_catalogs(tmp_path, files, i18n)
    frontend = i18n.frontend_catalog_path('en-US')
    backend = i18n.backend_catalog_path('en-US')
    assert json.loads(files[frontend])['title'] == ('Reviewed title' if legacy_framework == 'vue3' else '')
    assert i18n.read_catalog(files[backend])[key].string == 'Reviewed backend title'
    assert legacy_json.read_text(encoding='utf-8') == '{"title": "Reviewed title"}'

    current = tmp_path / frontend
    current.parent.mkdir(parents=True)
    current.write_text('{"title":"Updated title"}', encoding='utf-8')
    GenTableService._merge_local_catalogs(tmp_path, files, i18n)
    assert json.loads(files[frontend])['title'] == 'Updated title'


@pytest.mark.parametrize('marker', ['backend', 'frontend'])
def test_local_output_rejects_checkout_root_but_allows_its_build_directory(tmp_path: Path, marker: str) -> None:
    """仓库相对路径不能覆盖现有检出目录，可以在其构建目录中生成独立包。"""
    layout = GenProjectLayout.discover('react-antd')
    entrypoint = (
        tmp_path / layout.backend_root.name / 'app.py'
        if marker == 'backend'
        else tmp_path / layout.frontend_root.name / 'react/web/package.json'
    )
    entrypoint.parent.mkdir(parents=True)
    entrypoint.touch()
    for checkout in (layout.backend_root.parent, tmp_path):
        with pytest.raises(ServiceWarning) as error:
            GenTableService._get_output_root(GenTableModel(gen_path=str(checkout)))
        assert error.value.msg_key == 'generator.outputMustBeBundleRoot'
    target = tmp_path / 'build'
    assert GenTableService._get_output_root(GenTableModel(gen_path=str(target))) == target
