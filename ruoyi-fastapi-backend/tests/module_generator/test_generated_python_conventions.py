import runpy
from pathlib import Path

import pytest
from pydantic_validation_decorator.exceptions import FieldValidationError
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from exceptions.exception import ServiceException
from tests.module_generator.test_generated_time_contract import column, import_generated, make_table, render_table


def test_physical_column_can_be_aliased_away_from_protected_members(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """物理列可以保留 model_dump，业务别名使用保护前缀时仍可生成和序列化。"""
    table = make_table('mysql', 'crud', 'element-plus')
    assert table.columns
    field = column('model_dump', 'varchar(64)', 'str')
    field.python_field = 'modelDumpStatus'
    table.columns.append(field)
    with pytest.warns(UserWarning, match='model_dump_status'):
        _, orm, vo, _, _ = import_generated(tmp_path, monkeypatch, render_table(table, 'mysql'))
    assert orm.TimeItem.model_dump_status.property.columns[0].name == 'model_dump'
    assert vo.ItemModel(modelDumpStatus='就绪').model_dump(by_alias=True)['modelDumpStatus'] == '就绪'


def test_generated_metadata_and_child_validation(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """生成的路由和模型能保留含引号的元数据，校验明细时使用生成模块的翻译键。"""
    table = make_table('mysql', 'sub', 'element-plus')
    assert table.columns and table.pk_column and table.sub_table and table.sub_table.columns
    title = '''客户 O'Brien 的 """订单"""'''
    table.function_name = title
    table.pk_column.column_comment = "客户's 编号"
    table.sub_table.function_name = title + '明细'
    table.sub_table.table_comment = '客户随单明细'
    table.columns[1].python_field = 'item2name'
    table.columns[1].required = True
    table.sub_table.columns[1].required = True  # 外键由服务写入，客户端只提交业务字段。
    table.sub_table.columns.append(column('description', 'varchar(64)', 'str'))
    table.sub_table.columns[-1].required = True
    generated = render_table(table, 'mysql')
    _, orm, vo, _, _ = import_generated(tmp_path, monkeypatch, generated)
    controller_file = tmp_path / 'item_controller.py'
    controller_file.write_text(generated['python/controller.py.jinja2'], encoding='utf-8')
    router = runpy.run_path(str(controller_file))['item_controller']
    assert router.tags == [title]
    assert any(route.summary == f'新增{title}接口' for route in router.routes)
    assert orm.TimeDetail.__table__.comment == '客户随单明细'
    assert orm.TimeItem.__doc__ == f'{title}表。'
    assert 'item2name' in vo.ItemModel.model_json_schema()['properties']
    assert vo.ItemModel.model_fields['item_id'].alias_priority == 1

    with pytest.raises(FieldValidationError) as caught:
        vo.ItemModel(item2name='名称', timedetailList=[{}]).validate_fields()
    assert caught.value.field_name == 'description'
    assert getattr(caught.value.message, 'msg_key', None) == 'generated.test.item.subfields.detail.description.required'
    vo.ItemModel(item2name='名称', timedetailList=[{'description': '明细'}]).validate_fields()


@pytest.mark.asyncio
async def test_generated_unique_checks_match_provided_values(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """可选唯一字段按已提供的值检查，零和空字符串参与去重，部分更新保留未提交字段。"""
    table = make_table('mysql', 'crud', 'element-plus')
    assert table.columns
    table.columns = [*table.columns[:2], column('batch', 'int', 'int'), column('code', 'varchar(64)', 'str')]
    for field in table.columns[-2:]:
        field.unique = True
    generated = render_table(table, 'mysql')
    assert 'CurrentUserDependency' not in generated['python/controller.py.jinja2']
    assert 'ValidateFields' not in generated['python/controller.py.jinja2']
    base, _, vo, _, service = import_generated(tmp_path, monkeypatch, generated)
    engine = create_async_engine('sqlite+aiosqlite:///:memory:')
    try:
        async with engine.begin() as conn:
            await conn.run_sync(base.metadata.create_all)
        async with async_sessionmaker(engine, expire_on_commit=False)() as db:
            for key, batch, code in [(1, 7, 'A'), (2, 0, ''), (3, None, None), (4, None, None)]:
                await service.ItemService.add_item_services(db, vo.ItemModel(itemId=key, batch=batch, code=code))
            for field, value in [('batch', 0), ('code', '')]:
                with pytest.raises(ServiceException) as caught:
                    await service.ItemService.add_item_services(db, vo.ItemModel(itemId=5, **{field: value}))
                assert caught.value.msg_key == f'generated.test.item.fields.{field}.createDuplicate'
            await service.ItemService.edit_item_services(db, vo.ItemModel(itemId=2, itemName='新名称'))
            detail = await service.ItemService.item_detail_services(db, 2)
            assert (detail.batch, detail.code, detail.item_name) == (0, '', '新名称')
    finally:
        await engine.dispose()
