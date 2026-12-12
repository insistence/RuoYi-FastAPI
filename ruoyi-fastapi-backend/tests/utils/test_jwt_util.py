"""
自动化测试：jwt util。

公开接口（按定义顺序）:
    test_decode_converts_pyjwt_errors_to_auth_exception: Verify decode converts pyjwt errors to auth exception.
    test_encode_converts_pyjwt_errors_to_auth_exception: Verify encode converts pyjwt errors to auth exception.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from unittest.mock import patch

import pytest
from jwt.exceptions import DecodeError, InvalidAlgorithmError, InvalidKeyError

from exceptions.exception import AuthException
from utils.jwt_util import JwtUtil


@pytest.mark.parametrize('jwt_error', [DecodeError(), InvalidAlgorithmError(), InvalidKeyError()])
def test_decode_converts_pyjwt_errors_to_auth_exception(jwt_error: Exception) -> None:
    """
    Verify decode converts pyjwt errors to auth exception.

    Args:
        jwt_error (Exception): Jwt error 参数。

    Returns:
        None: 无返回值。
    """
    with (
        patch('utils.jwt_util.jwt.decode', side_effect=jwt_error),
        pytest.raises(AuthException) as exc_info,
    ):
        JwtUtil.decode('invalid-token')

    assert exc_info.value.message == '用户token已失效，请重新登录'


@pytest.mark.parametrize('jwt_error', [InvalidAlgorithmError(), InvalidKeyError()])
def test_encode_converts_pyjwt_errors_to_auth_exception(jwt_error: Exception) -> None:
    """
    Verify encode converts pyjwt errors to auth exception.

    Args:
        jwt_error (Exception): Jwt error 参数。

    Returns:
        None: 无返回值。
    """
    with (
        patch('utils.jwt_util.jwt.encode', side_effect=jwt_error),
        pytest.raises(AuthException) as exc_info,
    ):
        JwtUtil.encode({'user_id': '1'})

    assert exc_info.value.message == '用户token生成失败'
