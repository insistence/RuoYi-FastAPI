import re

from fastapi import FastAPI, Request
from starlette._utils import get_route_path
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from utils.client_ip_util import ClientIPUtil
from utils.log_util import logger
from utils.response_util import ResponseUtil

_GET_ONLY_PREFIXES = (
    '/system/user',
    '/system/role',
    '/system/menu',
    '/system/dept',
    '/system/post',
    '/system/dict',
    '/system/config',
    '/system/notice',
    '/system/file',
    '/system/plugin',
    '/system/oauth',
    '/monitor/operlog',
    '/monitor/logininfor',
    '/monitor/online',
    '/monitor/job',
    '/monitor/jobLog',
    '/monitor/cache',
    '/monitor/oauth/audit',
    '/tool/gen',
    '/ai/model',
    '/ai/chat',
)
_BLOCKED_PREFIXES = (
    '/common',
    '/register',
    '/system/file/download',
    '/monitor/logininfor/unlock',
    '/tool/gen/createTable',
    '/tool/gen/genCode',
    '/tool/gen/synchDb',
)
_INTERACTION_PASSWORD_PATH = re.compile(r'/auth/interaction/[^/]+/change-password/?')


class DemoModeMiddleware(BaseHTTPMiddleware):
    """演示模式中间件。"""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        """
        演示模式下拦截指定请求。

        :param request: 当前 HTTP 请求
        :param call_next: 调用下一层请求处理器的异步回调
        :return: 演示限制提示或下游响应
        """
        path = get_route_path(request.scope)
        method = request.method
        prefixes = _BLOCKED_PREFIXES if method == 'GET' else _BLOCKED_PREFIXES + _GET_ONLY_PREFIXES

        blocked_path = any(path == prefix or path.startswith(f'{prefix}/') for prefix in prefixes)
        plugin_write = path.startswith('/apps/') and method not in {'GET', 'HEAD', 'OPTIONS'}
        password_change = method == 'POST' and _INTERACTION_PASSWORD_PATH.fullmatch(path) is not None
        if blocked_path or plugin_write or password_change:
            logger.warning(
                '请求IP:{}||请求API:{}||请求方法:{}||请求结果:演示模式，不允许操作！',
                ClientIPUtil.get_client_ip(request),
                path,
                method,
            )
            return ResponseUtil.failure(msg_key='common.demoReadOnly')
        return await call_next(request)


def add_demo_mode_middleware(app: FastAPI) -> None:
    """
    添加演示模式中间件。

    :param app: FastAPI对象
    """
    app.add_middleware(DemoModeMiddleware)
