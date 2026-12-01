import inspect
import json
import runpy
from http import HTTPStatus
from pathlib import Path
from unittest.mock import AsyncMock, MagicMock
from urllib.parse import urlencode

import httpx
import pytest
from fastapi import FastAPI
from pydantic import ValidationError
from sqlalchemy.dialects import mysql, postgresql
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from common.aspect.db_session import get_db_session_provider
from config import database
from tests.module_generator.test_generated_time_contract import column, import_generated, make_table, render_table


@pytest.mark.asyncio
async def test_generated_list_and_export_decode_structured_filters(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """生成的列表及导出接口保留 JSON 类型、重复数组参数和假值筛选条件。"""
    table = make_table('mysql', 'crud', 'element-plus')
    assert table.columns
    table.columns = [
        *table.columns[:2],
        column('extras', 'json', 'dict'),
        column('labels', 'json', 'list'),
        column('enabled', 'tinyint', 'bool'),
        column('quantity', 'int', 'int'),
    ]
    generated = render_table(table, 'mysql')
    default_base = database.Base
    _, orm, vo, _, service = import_generated(tmp_path, monkeypatch, generated)
    monkeypatch.setattr(database, 'Base', default_base)
    controller_path = tmp_path / 'item_controller.py'
    controller_path.write_text(generated['python/controller.py.jinja2'], encoding='utf-8')
    controller = runpy.run_path(str(controller_path))
    app = FastAPI()
    app.add_api_route(
        '/list',
        inspect.unwrap(controller['get_test_item_list']),
        methods=['GET'],
        summary='查询测试记录',
        description='验证查询字符串中的筛选条件。',
    )
    app.add_api_route(
        '/export',
        inspect.unwrap(controller['export_test_item_list']),
        methods=['POST'],
        summary='导出测试记录',
        description='验证导出表单使用相同的筛选条件。',
    )
    export = AsyncMock(return_value=b'workbook')
    monkeypatch.setattr(service.ItemService, 'export_item_list_services', export)
    labels = [1, False, None, {'lang': '中文'}]
    extras = {'tags': ['nested', 4]}
    literal = ['[1,2]']
    assert vo.ItemPageQueryModel(labels=literal).labels == literal
    with pytest.raises(ValidationError):
        vo.ItemModel(extras=json.dumps(extras))
    engine = create_async_engine('sqlite+aiosqlite:///:memory:')
    try:
        async with engine.begin() as connection:
            await connection.run_sync(orm.TimeItem.__table__.create)
        async with async_sessionmaker(engine, expire_on_commit=False)() as db:
            app.dependency_overrides[get_db_session_provider(None)] = lambda: db
            for index, (metadata, values, enabled, quantity) in enumerate(
                [(extras, labels, False, 0), ({}, ['one', 'two'], True, 1), ({}, [], True, 0), ({}, literal, False, 1)],
                start=1,
            ):
                await service.ItemService.add_item_services(
                    db, vo.ItemModel(item_id=index, extras=metadata, labels=values, enabled=enabled, quantity=quantity)
                )
            async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url='http://test') as client:
                for fields, ids in [
                    ({'extras': json.dumps(extras), 'labels': json.dumps(labels)}, [1]),
                    ({'labels': ['one', 'two']}, [2]),
                    ({'extras': '{}', 'labels': '[]'}, [3]),
                    ({'labels': json.dumps(literal)}, [4]),
                    ({'enabled': 'false', 'quantity': '0'}, [1]),
                ]:
                    encoded = urlencode(fields, doseq=True)
                    listing = await client.get('/list?' + encoded)
                    assert listing.status_code == HTTPStatus.OK, listing.text
                    assert [row['itemId'] for row in listing.json()['rows']] == ids
                    download = await client.post(
                        '/export', content=encoded, headers={'Content-Type': 'application/x-www-form-urlencoded'}
                    )
                    assert download.status_code == HTTPStatus.OK and download.content == b'workbook'
                    assert [row['itemId'] for row in export.await_args_list[-1].args[0]] == ids
                invalid = await client.get('/list', params={'extras': '{invalid'})
                assert invalid.status_code == HTTPStatus.UNPROCESSABLE_ENTITY
    finally:
        await engine.dispose()


@pytest.mark.asyncio
@pytest.mark.parametrize('db_type', ['postgresql', 'mysql'])
async def test_generated_json_comparisons_use_database_operators(
    db_type: str, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    """按方言编译实际列表和计数 SQL，验证 json、jsonb 的比较及无筛选分页。"""
    table = make_table(db_type, 'crud', 'element-plus')
    assert table.columns
    table.columns = [
        *table.columns[:2],
        column('metadata_eq', 'json', 'dict'),
        column('metadata_ne', 'json', 'dict', query_type='NE'),
        column('native_value', 'jsonb' if db_type == 'postgresql' else 'json', 'dict'),
    ]
    _, _, vo, dao, _ = import_generated(tmp_path, monkeypatch, render_table(table, db_type))
    db = AsyncMock(spec=AsyncSession)
    count = MagicMock()
    count.scalar_one.return_value = 0
    db.execute.side_effect = [count, [], count, []]
    await dao.ItemDao.get_item_list(db, vo.ItemPageQueryModel(), True)
    await dao.ItemDao.get_item_list(db, vo.ItemPageQueryModel(metadataEq={}, metadataNe={}, nativeValue={}), True)
    dialect = postgresql.dialect() if db_type == 'postgresql' else mysql.dialect()
    queries = [str(call.args[0].compile(dialect=dialect)) for call in db.execute.await_args_list]
    unfiltered_count, _, filtered_count, filtered_rows = queries
    assert all('DISTINCT' not in query for query in queries)
    assert 'count(' in unfiltered_count and 'count(' in filtered_count
    for query in (filtered_count, filtered_rows):
        if db_type == 'postgresql':
            assert 'CAST(generated_time_item.metadata_eq AS JSONB) = ' in query
            assert 'CAST(generated_time_item.metadata_ne AS JSONB) != ' in query
        else:
            assert 'CAST(' not in query
            assert 'generated_time_item.metadata_eq = ' in query
            assert 'generated_time_item.metadata_ne != ' in query
        assert 'generated_time_item.native_value = ' in query
