from pathlib import Path

import pytest

from exceptions.exception import ServiceWarning
from module_generator.entity.vo.gen_vo import GenTableColumnModel, GenTableModel
from utils.gen_util import GenUtils
from utils.template_util import TemplateInitializer, TemplateUtils


def test_imported_crud_table_renders_with_default_route_and_package() -> None:
    """新导入的单表可直接预览，控制器进入宿主扫描目录并沿用原路由前缀。"""
    key = GenTableColumnModel(column_name='id', column_type='bigint', python_field='id', python_type='int', is_pk='1')
    table = GenTableModel(
        table_name='demo_item', table_comment='示例表', tpl_category='crud', columns=[key], pk_column=key
    )
    GenUtils.init_table(table, 'tester')

    context = TemplateUtils.prepare_context(table)
    templates = TemplateUtils.get_template_list(table)
    rendered = TemplateUtils.render_templates(TemplateInitializer.init_jinja2(), templates, context)
    controller = 'python/controller.py.jinja2'
    assert (
        TemplateUtils.get_file_name(controller, table)
        == f'{Path(__file__).resolve().parents[2].name}/module_system/controller/item_controller.py'
    )
    assert "prefix='/system/item'" in rendered[controller]
    assert 'vue/index.vue.jinja2' in rendered
    assert context['basePackage'] == ''


@pytest.mark.parametrize('category', ['tree', 'sub'])
def test_related_templates_still_require_configuration(category: str) -> None:
    """树表和主子表仍需填写关联配置。"""
    with pytest.raises(ServiceWarning) as error:
        TemplateUtils.prepare_context(GenTableModel(tpl_category=category))
    assert error.value.msg_key == 'generator.configurationRequired'


@pytest.mark.parametrize(
    ('column_type', 'control'),
    [('varchar(499)', 'input'), ('varchar(500)', 'textarea'), ('varchar(1024)', 'textarea'), ('varchar', 'input')],
)
def test_import_uses_declared_character_width_for_form_control(column_type: str, control: str) -> None:
    """导入字段时使用数据库声明的字符数选择表单控件。"""
    column = GenTableColumnModel(column_name='notes', column_type=column_type)
    GenUtils.init_column_field(column, GenTableModel())
    assert column.html_type == control
