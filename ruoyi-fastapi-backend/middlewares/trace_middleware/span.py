"""
中间件模块：span。

公开接口（按定义顺序）:
    Span: 整个http生命周期：
        request_before: request_before: 处理header信息等, 如记录请求体信息
        request_after:         request_after: 处理请求bytes， 如记录请求参数
        response: if message['type'] == "http.response.start":   -----> request-before
    get_current_span: 获取当前链路追踪跨度。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from starlette.types import Message, Scope

from .ctx import TraceCtx


class Span:
    """
    整个http生命周期：
        request(before) --> request(after) --> response(before) --> response(after)
    """

    def __init__(self, scope: Scope) -> None:
        self.scope = scope

    async def request_before(self) -> None:
        """
        request_before: 处理header信息等, 如记录请求体信息

        Returns:
            None: 无返回值。
        """
        TraceCtx.set_trace_id()
        TraceCtx.set_request_id()
        TraceCtx.set_span_id()
        TraceCtx.set_request_path(self.scope.get('path', ''))
        TraceCtx.set_request_method(self.scope.get('method', ''))

    async def request_after(self, message: Message) -> Message:
        """
        request_after: 处理请求bytes， 如记录请求参数

                example:
                    message: {'type': 'http.request', 'body': b'{
            "name": "èèè"
        }', 'more_body': False}


        Args:
            message (Message): Message 参数。

        Returns:
            Message: 处理结果。
        """
        return message

    async def response(self, message: Message) -> Message:
        """
        if message['type'] == "http.response.start":   -----> request-before
            pass
        if message['type'] == "http.response.body":    -----> request-after
            message.get('body', b'')
            pass

        Args:
            message (Message): Message 参数。

        Returns:
            Message: 处理结果。
        """
        if message['type'] == 'http.response.start':
            message['headers'].append((b'request-id', TraceCtx.get_request_id().encode()))
            message['headers'].append((b'trace-id', TraceCtx.get_trace_id().encode()))
            message['headers'].append((b'span-id', TraceCtx.get_span_id().encode()))
        return message


@asynccontextmanager
async def get_current_span(scope: Scope) -> AsyncGenerator[Span, None]:
    """
    获取当前链路追踪跨度。

    Args:
        scope (Scope): Scope 参数。

    Yields:
        AsyncGenerator[Span, None]: 迭代产生的结果。
    """
    yield Span(scope)
