from pathlib import Path

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from tests.module_generator.test_generated_time_contract import column, import_generated, make_table, render_table


def render_aliased_table(category: str) -> dict[str, str]:
    """
    渲染主键、显示字段、审计列与关联键使用接口别名的样表。

    :param category: 树表或主子表模板类别
    :return: 已渲染的模板内容
    """
    table = make_table('mysql', category, 'element-plus')
    assert table.columns and table.pk_column
    aliases = {
        'item_id': 'externalId',
        'item_name': 'displayURL',
        'birthday': 'releaseDate',
        'create_time': 'createdAt',
        'update_time': 'modifiedAt',
        'create_by': 'authorName',
        'parent_id': 'ancestorId',
    }
    if category == 'sub':
        table.columns.extend([column(name, 'timestamp(3)', 'datetime') for name in ('create_time', 'update_time')])
        assert table.sub_table and table.sub_table.columns and table.sub_table.pk_column
        table.sub_table.pk_column.python_field = 'lineId'
        for field in table.sub_table.columns:
            if field.column_name == 'detail_id':
                field.python_field = 'lineId'
            elif field.column_name == 'parent_item_id':
                field.python_field = 'ownerId'
    table.columns.append(column('create_by', 'varchar(64)', 'str'))
    table.pk_column.python_field = 'externalId'
    for field in table.columns:
        if field.column_name in aliases:
            field.python_field = aliases[field.column_name]
    return render_table(table, 'mysql')


@pytest.mark.parametrize('category', ['tree', 'sub'])
@pytest.mark.asyncio
async def test_generated_crud_preserves_physical_columns_and_public_field_names(
    category: str, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """使用自定义字段生成模块，并通过建表、筛选和增删改查验证 SQL 列名及接口别名。"""
    generated = render_aliased_table(category)
    assert '.author_name = current_user.user.user_name' in generated['python/controller.py.jinja2']
    base, _orm, vo, _dao, service = import_generated(tmp_path, monkeypatch, generated)
    engine = create_async_engine('sqlite+aiosqlite:///:memory:')
    sessions = async_sessionmaker(engine, expire_on_commit=False)
    stale_time = '2000-01-01T00:00:00.000Z'
    try:
        async with engine.begin() as connection:
            await connection.run_sync(base.metadata.create_all)
        payload: dict[str, object] = {
            'externalId': 1,
            'displayURL': 'before',
            'releaseDate': '2026-10-01',
            'createdAt': stale_time,
        }
        if category == 'sub':
            payload['timedetailList'] = [{'lineId': 2}]
        else:
            payload['ancestorId'] = 0
        async with sessions() as db:
            await service.ItemService.add_item_services(db, vo.ItemModel.model_validate(payload))
            record = await db.execute(text('SELECT item_id, item_name, create_time FROM generated_time_item'))
            physical_id, name, created = record.one()
            assert physical_id == 1 and name == 'before' and not str(created).startswith('2000')
        async with sessions() as db:
            query = vo.ItemPageQueryModel(beginReleaseDate='2026-10-01', endReleaseDate='2026-10-01')
            page = await service.ItemService.get_item_list_services(db, query, True)
            assert page.total == 1
            row = page.rows[0]
            assert row['displayURL'] == 'before' and row['externalId'] == 1
            assert 'displayUrl' not in row and 'itemName' not in row
            if category == 'sub':
                assert row['timedetailList'][0]['ownerId'] == 1
            else:
                assert row['ancestorId'] == 0
            changes: dict[str, object] = {'externalId': 1, 'displayURL': 'updated', 'modifiedAt': stale_time}
            if category == 'sub':
                changes['timedetailList'] = [{'lineId': 3}]
            await service.ItemService.edit_item_services(db, vo.ItemModel.model_validate(changes))
        async with sessions() as db:
            detail = await service.ItemService.item_detail_services(db, 1)
            public = detail.model_dump(mode='json', by_alias=True)
            assert public['displayURL'] == 'updated'
            assert public['createdAt'].endswith('Z') and public['modifiedAt'] != stale_time
            if category == 'sub':
                assert [line['lineId'] for line in public['timedetailList']] == [3]
                assert await db.scalar(text('SELECT parent_item_id FROM generated_time_detail')) == 1
            await service.ItemService.delete_item_services(db, vo.DeleteItemModel(externalIds='1'))
            assert await service.ItemService.get_item_list_services(db, vo.ItemPageQueryModel()) == []
    finally:
        await engine.dispose()
