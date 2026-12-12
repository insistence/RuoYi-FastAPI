"""
中间件模块：api response header middleware。

公开接口（按定义顺序）:
    ApiResponseHeaderMiddleware: 接口响应头追加中间件
        dispatch: 在响应返回前统一追加接口响应头
    add_api_response_header_middleware: 添加接口响应头追加中间件

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI, Request
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response


class ApiResponseHeaderMiddleware(BaseHTTPMiddleware):
    """接口响应头追加中间件"""

    async def dispatch(
        self,
        request: Request,
        call_next: RequestResponseEndpoint,
    ) -> Response:
        """
        在响应返回前统一追加接口响应头

        Args:
            request (Request): 当前 HTTP 请求。
            call_next (RequestResponseEndpoint): Call next 参数。

        Returns:
            Response: HTTP 响应。
        """
        response = await call_next(request)
        api_response_headers = getattr(request.state, 'api_response_headers', None)
        if api_response_headers:
            response.headers.update(api_response_headers)
        return response


def add_api_response_header_middleware(app: FastAPI) -> None:
    """
    添加接口响应头追加中间件

    Args:
        app (FastAPI): FastAPI对象

    Returns:
        None: 无返回值。
    """
    app.add_middleware(ApiResponseHeaderMiddleware)
