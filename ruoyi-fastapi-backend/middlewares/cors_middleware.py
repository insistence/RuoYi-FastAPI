"""
中间件模块：cors middleware。

公开接口（按定义顺序）:
    add_cors_middleware: 添加跨域中间件

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


def add_cors_middleware(app: FastAPI) -> None:
    """
    添加跨域中间件

    Args:
        app (FastAPI): FastAPI对象

    Returns:
        None: 无返回值。
    """
    expose_headers = [
        'x-body-encrypted',
        'x-key-id',
        'x-encrypt-alg',
        'download-filename',
        'content-disposition',
        'accept-ranges',
        'content-range',
        'content-length',
    ]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=['*'],
        allow_credentials=True,
        allow_methods=['*'],
        allow_headers=['*'],
        expose_headers=expose_headers,
    )
