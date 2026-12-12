"""
中间件模块：gzip middleware。

公开接口（按定义顺序）:
    add_gzip_middleware: 添加gzip压缩中间件

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI
from starlette.middleware.gzip import GZipMiddleware


def add_gzip_middleware(app: FastAPI) -> None:
    """
    添加gzip压缩中间件

    Args:
        app (FastAPI): FastAPI对象

    Returns:
        None:
    """
    app.add_middleware(GZipMiddleware, minimum_size=1000, compresslevel=9)
