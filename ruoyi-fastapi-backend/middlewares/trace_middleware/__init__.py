"""
中间件包：middlewares.trace_middleware。

公开接口（按定义顺序）:
    add_trace_middleware: 添加trace中间件

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI  # noqa: I001

from .ctx import TraceCtx
from .middle import TraceASGIMiddleware


__all__ = ('TraceASGIMiddleware', 'TraceCtx')

__version__ = '0.1.0'


def add_trace_middleware(app: FastAPI) -> None:
    """
    添加trace中间件

    Args:
        app (FastAPI): FastAPI对象

    Returns:
        None:
    """
    app.add_middleware(TraceASGIMiddleware)
