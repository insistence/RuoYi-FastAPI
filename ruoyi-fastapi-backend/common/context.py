"""
公共组件模块：context。

公开接口（按定义顺序）:
    RequestContext: 请求上下文管理类，用于设置和清理上下文变量
        set_current_exclude_patterns: 设置当前请求的编译后的排除路由模式列表
        get_current_exclude_patterns: 获取当前请求的编译后的排除路由模式列表
        set_current_user: 设置当前用户信息
        get_current_user: 获取当前用户信息
        reset_current_exclude_patterns: 重置当前请求的编译后的排除路由模式列表
        reset_current_user: 重置当前用户信息
        set_current_timezone: 保存中间件已校验的请求时区
        reset_current_timezone: 恢复请求进入前的时区，避免并发请求之间串用
        get_current_timezone: 优先使用页面实际展示的时区，未上报时回退到账号偏好
        clear_all: 清除所有上下文变量

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import re  # noqa: I001
from contextvars import ContextVar, Token
from typing import Literal

from exceptions.exception import LoginException
from module_admin.entity.vo.user_vo import CurrentUserModel


# 定义上下文变量
# 存储当前请求的编译后的排除路由模式列表
current_exclude_patterns: ContextVar[
    list[dict[str, str | list[Literal['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']] | re.Pattern]] | None
] = ContextVar('current_exclude_patterns', default=None)
# 存储当前用户信息
current_user: ContextVar[CurrentUserModel | None] = ContextVar('current_user', default=None)
current_timezone: ContextVar[str | None] = ContextVar('current_timezone', default=None)


class RequestContext:
    """请求上下文管理类，用于设置和清理上下文变量"""

    @staticmethod
    def set_current_exclude_patterns(
        exclude_patterns: list[
            dict[str, str | list[Literal['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']] | re.Pattern]
        ],
    ) -> Token:
        """
        设置当前请求的编译后的排除路由模式列表

        Args:
            exclude_patterns (list[dict[str, str | list[Literal['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD',
                'OPTIONS']] | re.Pattern]]): 编译后的排除路由模式列表

        Returns:
            Token: 上下文变量令牌，用于重置
        """
        return current_exclude_patterns.set(exclude_patterns)

    @staticmethod
    def get_current_exclude_patterns() -> list[
        dict[str, str | list[Literal['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']] | re.Pattern]
    ]:
        """
        获取当前请求的编译后的排除路由模式列表

        Returns:
            list[dict[str, str | list[Literal['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']] |
                re.Pattern]]: 编译后的排除路由模式列表
        """
        _exclude_patterns = current_exclude_patterns.get()
        if _exclude_patterns is None:
            _exclude_patterns = []
        return _exclude_patterns

    @staticmethod
    def set_current_user(user: CurrentUserModel) -> Token:
        """
        设置当前用户信息

        Args:
            user (CurrentUserModel): 用户信息

        Returns:
            Token: 上下文变量令牌，用于重置
        """
        return current_user.set(user)

    @staticmethod
    def get_current_user() -> CurrentUserModel:
        """
        获取当前用户信息

        Returns:
            CurrentUserModel: 用户信息

        Raises:
            LoginException: 未满足当前函数显式校验的约束时抛出。
        """
        _current_user = current_user.get()
        if _current_user is None:
            raise LoginException(data='', message='当前用户信息为空，请检查是否已登录')
        return _current_user

    @staticmethod
    def reset_current_exclude_patterns(token: Token) -> None:
        """
        重置当前请求的编译后的排除路由模式列表

        Args:
            token (Token): 设置编译后的排除路由模式列表时返回的令牌

        Returns:
            None: 无返回值。
        """
        current_exclude_patterns.reset(token)

    @staticmethod
    def reset_current_user(token: Token) -> None:
        """
        重置当前用户信息

        Args:
            token (Token): 设置用户信息时返回的令牌

        Returns:
            None: 无返回值。
        """
        current_user.reset(token)

    @staticmethod
    def set_current_timezone(timezone_name: str | None) -> Token:
        """
        保存中间件已校验的请求时区

        Args:
            timezone_name (str | None): IANA时区名称，未上报时为None

        Returns:
            Token: 用于恢复上下文的令牌
        """
        return current_timezone.set(timezone_name)

    @staticmethod
    def reset_current_timezone(token: Token) -> None:
        """
        恢复请求进入前的时区，避免并发请求之间串用

        Args:
            token (Token): 设置请求时区时返回的令牌

        Returns:
            None: 无返回值。
        """
        current_timezone.reset(token)

    @staticmethod
    def get_current_timezone() -> str | None:
        """
        优先使用页面实际展示的时区，未上报时回退到账号偏好

        Returns:
            str | None: 当前请求的IANA时区名称，未指定时为None
        """
        if current_timezone.get():
            return current_timezone.get()
        user = current_user.get()
        preference = user.user.time_zone if user and user.user else 'auto'
        return preference if preference != 'auto' else None

    @staticmethod
    def clear_all() -> None:
        """
        清除所有上下文变量

        Returns:
            None: 无返回值。
        """
        current_exclude_patterns.set(None)
        current_user.set(None)
        current_timezone.set(None)
