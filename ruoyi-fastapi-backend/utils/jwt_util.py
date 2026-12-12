"""
公共工具模块：jwt util。

公开接口（按定义顺序）:
    JwtUtil: JWT编解码工具类。
        encode: 生成JWT并将PyJWT异常转换为认证异常。
        decode: 解析JWT并将PyJWT异常转换为认证异常。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Any

import jwt
from jwt.exceptions import PyJWTError

from config.env import JwtConfig
from exceptions.exception import AuthException
from utils.log_util import logger


class JwtUtil:
    """JWT编解码工具类。"""

    @classmethod
    def encode(cls, payload: dict[str, Any]) -> str:
        """
        生成JWT并将PyJWT异常转换为认证异常。

        Args:
            payload (dict[str, Any]): JWT载荷

        Returns:
            str: 编码后的JWT

        Raises:
            AuthException: 未满足当前函数显式校验的约束时抛出。
        """
        try:
            return jwt.encode(payload, JwtConfig.jwt_secret_key, algorithm=JwtConfig.jwt_algorithm)
        except PyJWTError as exc:
            logger.warning(f'JWT生成失败：{type(exc).__name__}')
            raise AuthException(data='', message='用户token生成失败') from exc

    @classmethod
    def decode(
        cls,
        token: str | bytes,
        options: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        """
        解析JWT并将PyJWT异常转换为认证异常。

        Args:
            token (str | bytes): 待解析的JWT
            options (dict[str, Any] | None): PyJWT解析选项

        Returns:
            dict[str, Any]: JWT载荷

        Raises:
            AuthException: 未满足当前函数显式校验的约束时抛出。
        """
        try:
            return jwt.decode(
                token,
                JwtConfig.jwt_secret_key,
                algorithms=[JwtConfig.jwt_algorithm],
                options=options,
            )
        except PyJWTError as exc:
            logger.warning(f'JWT校验失败：{type(exc).__name__}')
            raise AuthException(data='', message='用户token已失效，请重新登录') from exc
