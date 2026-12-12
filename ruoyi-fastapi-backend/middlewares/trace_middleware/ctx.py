"""
中间件模块：ctx。

公开接口（按定义顺序）:
    TraceCtx: Trace ctx 对象。
        set_trace_id: 设置链路标识。
        get_trace_id: 获取链路标识。
        set_request_id: 设置请求标识。
        get_request_id: 获取请求标识。
        set_span_id: 设置跨度标识。
        get_span_id: 获取跨度标识。
        set_request_path: 设置请求路径。
        get_request_path: 获取请求路径。
        set_request_method: 设置请求方法。
        get_request_method: 获取请求方法。
        clear: 清理当前请求的链路上下文。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import contextvars  # noqa: I001
from uuid import uuid4


CTX_TRACE_ID: contextvars.ContextVar[str] = contextvars.ContextVar('trace-id', default='')
CTX_REQUEST_ID: contextvars.ContextVar[str] = contextvars.ContextVar('request-id', default='')
CTX_SPAN_ID: contextvars.ContextVar[str] = contextvars.ContextVar('span-id', default='')
CTX_REQUEST_PATH: contextvars.ContextVar[str] = contextvars.ContextVar('request-path', default='')
CTX_REQUEST_METHOD: contextvars.ContextVar[str] = contextvars.ContextVar('request-method', default='')


class TraceCtx:
    """Trace ctx 对象。"""

    @staticmethod
    def set_trace_id() -> str:
        """
        设置链路标识。

        Returns:
            str: 处理结果。
        """
        _id = uuid4().hex
        CTX_TRACE_ID.set(_id)
        return _id

    @staticmethod
    def get_trace_id() -> str:
        """
        获取链路标识。

        Returns:
            str: 查询或读取的结果。
        """
        return CTX_TRACE_ID.get()

    @staticmethod
    def set_request_id() -> str:
        """
        设置请求标识。

        Returns:
            str: 处理结果。
        """
        _id = uuid4().hex
        CTX_REQUEST_ID.set(_id)
        return _id

    @staticmethod
    def get_request_id() -> str:
        """
        获取请求标识。

        Returns:
            str: 查询或读取的结果。
        """
        return CTX_REQUEST_ID.get()

    @staticmethod
    def set_span_id() -> str:
        """
        设置跨度标识。

        Returns:
            str: 处理结果。
        """
        _id = uuid4().hex
        CTX_SPAN_ID.set(_id)
        return _id

    @staticmethod
    def get_span_id() -> str:
        """
        获取跨度标识。

        Returns:
            str: 查询或读取的结果。
        """
        return CTX_SPAN_ID.get()

    @staticmethod
    def set_request_path(path: str) -> None:
        """
        设置请求路径。

        Args:
            path (str): Path 参数。

        Returns:
            None: 无返回值。
        """
        CTX_REQUEST_PATH.set(path)

    @staticmethod
    def get_request_path() -> str:
        """
        获取请求路径。

        Returns:
            str: 查询或读取的结果。
        """
        return CTX_REQUEST_PATH.get()

    @staticmethod
    def set_request_method(method: str) -> None:
        """
        设置请求方法。

        Args:
            method (str): Method 参数。

        Returns:
            None: 无返回值。
        """
        CTX_REQUEST_METHOD.set(method)

    @staticmethod
    def get_request_method() -> str:
        """
        获取请求方法。

        Returns:
            str: 查询或读取的结果。
        """
        return CTX_REQUEST_METHOD.get()

    @staticmethod
    def clear() -> None:
        """
        清理当前请求的链路上下文。

        Returns:
            None: 无返回值。
        """
        CTX_TRACE_ID.set('')
        CTX_REQUEST_ID.set('')
        CTX_SPAN_ID.set('')
        CTX_REQUEST_PATH.set('')
        CTX_REQUEST_METHOD.set('')
