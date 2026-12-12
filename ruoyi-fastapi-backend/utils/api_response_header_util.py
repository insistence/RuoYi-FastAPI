"""
公共工具模块：api response header util。

公开接口（按定义顺序）:
    ApiResponseHeaderUtil: 接口响应头通用工具类
        merge_headers: 将响应头暂存到请求上下文中，供出站中间件统一追加

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Mapping

from fastapi import Request


class ApiResponseHeaderUtil:
    """接口响应头通用工具类"""

    @classmethod
    def merge_headers(
        cls,
        request: Request,
        headers: Mapping[str, str] | None,
    ) -> None:
        """
        将响应头暂存到请求上下文中，供出站中间件统一追加

        Args:
            request (Request): 当前请求对象
            headers (Mapping[str, str] | None): 需要追加的响应头

        Returns:
            None: None
        """
        if not headers:
            return

        api_response_headers = dict(getattr(request.state, 'api_response_headers', {}))
        api_response_headers.update(headers)
        request.state.api_response_headers = api_response_headers
