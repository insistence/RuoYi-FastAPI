from collections.abc import AsyncIterator
from datetime import UTC, datetime

import httpx
import pytest
import pytest_asyncio
from fastapi import FastAPI, status
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from common.aspect.db_session import get_db_session_provider
from exceptions.handle import handle_exception
from module_admin.controller.log_controller import log_controller
from module_admin.entity.do.log_do import SysLogininfor
from module_admin.entity.vo.user_vo import CurrentUserModel, UserInfoModel
from module_admin.service.log_service import LoginLogService
from module_admin.service.login_service import LoginService
from utils.time_util import TimezoneUtil

_FORTNIGHT = 14


@pytest_asyncio.fixture
async def db() -> AsyncIterator[AsyncSession]:
    """
    使用独立的登录日志表测试完整统计查询。

    :yield: 内存数据库的异步会话
    """
    engine = create_async_engine('sqlite+aiosqlite:///:memory:')
    try:
        async with engine.begin() as connection:
            await connection.run_sync(SysLogininfor.get_table().create)
        async with AsyncSession(engine) as session:
            yield session
    finally:
        await engine.dispose()


@pytest.mark.asyncio
async def test_analytics_counts_full_local_calendar_days(db: AsyncSession, monkeypatch: pytest.MonkeyPatch) -> None:
    """夏令时切换周按本地午夜分桶，完整统计超过一页的日志并限制返回的明细。"""
    monkeypatch.setattr(TimezoneUtil, 'get_request_timezone', lambda: 'America/New_York')
    monkeypatch.setattr(TimezoneUtil, 'utc_now', lambda: datetime(2025, 3, 12, 12, tzinfo=UTC))
    # 包含起始边界、跨越夏令时的 23 小时自然日以及排他的结束边界。
    records = [
        ('2025-03-06T04:59:59Z', 'old', '0', 'B'),
        ('2025-03-06T05:00:00Z', 'alice', '1', 'B'),
        *[('2025-03-09T05:00:00Z', ' alice ', '0', 'A')] * 110,
        ('2025-03-10T03:59:59Z', 'alice', '0', ' C '),
        ('2025-03-10T04:00:00Z', 'bob', '0', 'D'),
        ('2025-03-10T04:00:00Z', 'bob', '1', 'E'),
        ('2025-03-11T06:00:00Z', ' ', '0', ''),
        ('2025-03-13T04:00:00Z', 'tomorrow', '0', 'F'),
    ]
    for i, (timestamp, account, login_status, browser) in enumerate(records, start=1):
        db.add(
            SysLogininfor(
                info_id=i,
                login_time=datetime.fromisoformat(timestamp),
                user_name=account,
                status=login_status,
                browser=browser,
                os=' ',
            )
        )
    await db.flush()
    report = await LoginLogService.get_login_analytics(db, 7)
    assert report.all_time_total == len(records)
    assert (report.total, report.success, report.failed, report.active_accounts) == (115, 113, 2, 2)
    assert [day.total for day in report.daily] == [1, 0, 0, 111, 2, 1, 0]
    assert [day.success for day in report.daily] == [0, 0, 0, 111, 1, 1, 0]
    assert [(item.name, item.value, item.other) for item in report.browsers] == [
        ('A', 110, False),
        (None, 1, False),
        ('B', 1, False),
        ('C', 1, False),
        (None, 2, True),
    ]
    assert [(item.name, item.value) for item in report.systems] == [(None, 115)]
    assert [(row.user_name, row.status) for row in report.recent] == [
        (' ', '0'),
        ('bob', '1'),
        ('bob', '0'),
        ('alice', '0'),
    ]
    longer = await LoginLogService.get_login_analytics(db, _FORTNIGHT)
    assert longer.total == report.total + 1
    assert len(longer.daily) == _FORTNIGHT


@pytest.mark.asyncio
@pytest.mark.parametrize(
    ('permissions', 'expected_code'),
    [
        (['monitor:logininfor:list'], status.HTTP_200_OK),
        (['*:*:*'], status.HTTP_200_OK),
        (['monitor:operlog:list'], status.HTTP_403_FORBIDDEN),
    ],
)
async def test_analytics_api_requires_login_log_access(
    db: AsyncSession, permissions: list[str], expected_code: int
) -> None:
    """验证专用接口权限及空库响应，并拒绝未支持的时间范围。"""
    app = FastAPI()
    app.include_router(log_controller)
    handle_exception(app)
    app.dependency_overrides[LoginService.get_current_user] = lambda: CurrentUserModel(
        roles=[], user=UserInfoModel(user_id=2, user_name='reader'), permissions=permissions
    )
    app.dependency_overrides[get_db_session_provider(None)] = lambda: db
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url='http://test') as client:
        response = (await client.get('/monitor/logininfor/analytics')).json()
        assert response['code'] == expected_code
        if expected_code == status.HTTP_200_OK:
            data = response['data']
            assert all(data[key] == 0 for key in ('allTimeTotal', 'total', 'success', 'failed', 'activeAccounts'))
            assert data['browsers'] == data['systems'] == data['recent'] == []
            assert len(data['daily']) == _FORTNIGHT and all(
                day['total'] == day['success'] == 0 for day in data['daily']
            )
            invalid = await client.get('/monitor/logininfor/analytics', params={'days': 8})
            assert invalid.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT
        else:
            assert not response.get('data')
