"""
自动化测试：job controller。

公开接口（按定义顺序）:
    test_preview_endpoint_validates_fields_and_distinguishes_no_future_dates: Verify preview endpoint validates fields
        and distinguishes no future dates.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI, status
from fastapi.testclient import TestClient

from module_admin.controller.job_controller import preview_system_job


def test_preview_endpoint_validates_fields_and_distinguishes_no_future_dates() -> None:
    """
    Verify preview endpoint validates fields and distinguishes no future dates.

    Returns:
        None: 无返回值。
    """
    app = FastAPI()
    app.post('/preview')(preview_system_job)
    client = TestClient(app)
    base = {'cronExpression': '0 0 0 1 1 ? 2020', 'timeZone': 'UTC', 'startTime': '2026-01-01T00:00:00Z'}
    response = client.post('/preview', json=base)
    assert response.status_code == status.HTTP_200_OK
    assert response.json()['data'] == {'timeZone': 'UTC', 'startTime': '2026-01-01T00:00:00.000Z', 'nextRunTimes': []}
    for change in (
        {'timeZone': 'Bogus/Zone'},
        {'cronExpression': '0 0 99 * * ?'},
        {'count': 21},
        {'startTime': '2026-01-01'},
    ):
        assert client.post('/preview', json={**base, **change}).status_code == status.HTTP_422_UNPROCESSABLE_CONTENT
