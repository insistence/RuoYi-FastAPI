"""
子应用模块：handle。

公开接口（按定义顺序）:
    handle_sub_applications: 全局处理子应用挂载

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from fastapi import FastAPI

from sub_applications.staticfiles import mount_staticfiles


def handle_sub_applications(app: FastAPI) -> None:
    """
    全局处理子应用挂载

    Args:
        app (FastAPI): App 参数。

    Returns:
        None: 无返回值。
    """
    # 挂载静态文件
    mount_staticfiles(app)
