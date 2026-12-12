"""
中间件模块：middle。

公开接口（按定义顺序）:
    TraceASGIMiddleware: fastapi-example:
        my_receive: My receive.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from functools import wraps

from starlette.types import ASGIApp, Message, Receive, Scope, Send

from .ctx import TraceCtx
from .span import Span, get_current_span


class TraceASGIMiddleware:
    """
    fastapi-example:
        app = FastAPI()
        app.add_middleware(TraceASGIMiddleware)
    """

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    @staticmethod
    async def my_receive(receive: Receive, span: Span) -> Receive:
        """
        My receive.

        Args:
            receive (Receive): Receive 参数。
            span (Span): Span 参数。

        Returns:
            Receive: 处理结果。
        """
        await span.request_before()

        @wraps(receive)
        async def my_receive() -> Message:
            """
            My receive.

            Returns:
                Message: 处理结果。
            """
            message = await receive()
            await span.request_after(message)
            return message

        return my_receive

    async def __call__(
        self,
        scope: Scope,
        receive: Receive,
        send: Send,
    ) -> None:
        if scope['type'] != 'http':
            await self.app(scope, receive, send)
            return

        async with get_current_span(scope) as span:
            handle_outgoing_receive = await self.my_receive(receive, span)

            async def handle_outgoing_request(message: 'Message') -> None:
                """
                Handle outgoing request.

                Args:
                    message (Message): Message 参数。

                Returns:
                    None: 无返回值。
                """
                await span.response(message)
                await send(message)

            try:
                await self.app(scope, handle_outgoing_receive, handle_outgoing_request)
            finally:
                TraceCtx.clear()
