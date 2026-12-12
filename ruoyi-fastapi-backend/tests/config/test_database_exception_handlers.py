"""
自动化测试：database exception handlers。

公开接口（按定义顺序）:
    test_data_source_exceptions_use_service_exception_handler: Verify data source exceptions use service exception
        handler.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import json

import pytest
from fastapi import FastAPI, status

from common.constant import HttpStatusConstant
from exceptions.exception import (
    DataSourceInitializationException,
    DataSourceNotFoundException,
    DataSourceUnavailableException,
    ServiceException,
)
from exceptions.handle import handle_exception


@pytest.mark.asyncio
@pytest.mark.parametrize(
    'exception',
    [
        DataSourceUnavailableException('reporting'),
        DataSourceInitializationException('reporting'),
        DataSourceNotFoundException('reporting'),
    ],
)
async def test_data_source_exceptions_use_service_exception_handler(exception: Exception) -> None:
    """
    Verify data source exceptions use service exception handler.

    Args:
        exception (Exception): Exception 参数。

    Returns:
        None: 无返回值。
    """
    app = FastAPI()
    handle_exception(app)

    handler = app.exception_handlers[ServiceException]
    response = await handler(None, exception)
    payload = json.loads(response.body)

    assert response.status_code == status.HTTP_200_OK
    assert payload['code'] == HttpStatusConstant.ERROR
    assert payload['success'] is False
    assert 'reporting' in payload['msg']
    assert '://' not in payload['msg']
