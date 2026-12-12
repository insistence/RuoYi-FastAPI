"""
公共工具模块：response util。

公开接口（按定义顺序）:
    ResponseUtil: 响应工具类
        success: 成功响应方法
        failure: 失败响应方法
        unauthorized: 未认证响应方法
        forbidden: 未授权响应方法
        error: 错误响应方法
        too_many_requests: 接口限流响应方法
        streaming: 流式响应方法

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Mapping
from datetime import datetime
from typing import Any

from fastapi import status
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse, Response, StreamingResponse
from pydantic import BaseModel
from starlette.background import BackgroundTask

from common.constant import HttpStatusConstant
from utils.time_util import TimezoneUtil


class ResponseUtil:
    """响应工具类"""

    @staticmethod
    def _json_content(result: dict[str, Any]) -> Any:
        """
        将响应中的时刻序列化为毫秒精度UTC字符串

        Args:
            result (dict[str, Any]): 待返回的响应内容

        Returns:
            Any: 可供JSON响应使用的数据
        """
        return jsonable_encoder(result, custom_encoder={datetime: TimezoneUtil.format_rfc3339})

    @classmethod
    def success(
        cls,
        msg: str = '操作成功',
        data: Any | None = None,
        rows: Any | None = None,
        dict_content: dict | None = None,
        model_content: BaseModel | None = None,
        headers: Mapping[str, str] | None = None,
        media_type: str | None = None,
        background: BackgroundTask | None = None,
    ) -> Response:
        """
        成功响应方法

        Args:
            msg (str): 可选，自定义成功响应信息
            data (Any | None): 可选，成功响应结果中属性为data的值
            rows (Any | None): 可选，成功响应结果中属性为rows的值
            dict_content (dict | None): 可选，dict类型，成功响应结果中自定义属性的值
            model_content (BaseModel | None): 可选，BaseModel类型，成功响应结果中自定义属性的值
            headers (Mapping[str, str] | None): 可选，响应头信息
            media_type (str | None): 可选，响应结果媒体类型
            background (BackgroundTask | None): 可选，响应返回后执行的后台任务

        Returns:
            Response: 成功响应结果
        """
        result = {'code': HttpStatusConstant.SUCCESS, 'msg': msg}

        if data is not None:
            result['data'] = data
        if rows is not None:
            result['rows'] = rows
        if dict_content is not None:
            result.update(dict_content)
        if model_content is not None:
            result.update(model_content.model_dump(by_alias=True))

        result.update({'success': True, 'time': TimezoneUtil.utc_now()})

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=cls._json_content(result),
            headers=headers,
            media_type=media_type,
            background=background,
        )

    @classmethod
    def failure(
        cls,
        msg: str = '操作失败',
        data: Any | None = None,
        rows: Any | None = None,
        dict_content: dict | None = None,
        model_content: BaseModel | None = None,
        headers: Mapping[str, str] | None = None,
        media_type: str | None = None,
        background: BackgroundTask | None = None,
    ) -> Response:
        """
        失败响应方法

        Args:
            msg (str): 可选，自定义失败响应信息
            data (Any | None): 可选，失败响应结果中属性为data的值
            rows (Any | None): 可选，失败响应结果中属性为rows的值
            dict_content (dict | None): 可选，dict类型，失败响应结果中自定义属性的值
            model_content (BaseModel | None): 可选，BaseModel类型，失败响应结果中自定义属性的值
            headers (Mapping[str, str] | None): 可选，响应头信息
            media_type (str | None): 可选，响应结果媒体类型
            background (BackgroundTask | None): 可选，响应返回后执行的后台任务

        Returns:
            Response: 失败响应结果
        """
        result = {'code': HttpStatusConstant.WARN, 'msg': msg}

        if data is not None:
            result['data'] = data
        if rows is not None:
            result['rows'] = rows
        if dict_content is not None:
            result.update(dict_content)
        if model_content is not None:
            result.update(model_content.model_dump(by_alias=True))

        result.update({'success': False, 'time': TimezoneUtil.utc_now()})

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=cls._json_content(result),
            headers=headers,
            media_type=media_type,
            background=background,
        )

    @classmethod
    def unauthorized(
        cls,
        msg: str = '登录信息已过期，访问系统资源失败',
        data: Any | None = None,
        rows: Any | None = None,
        dict_content: dict | None = None,
        model_content: BaseModel | None = None,
        headers: Mapping[str, str] | None = None,
        media_type: str | None = None,
        background: BackgroundTask | None = None,
    ) -> Response:
        """
        未认证响应方法

        Args:
            msg (str): 可选，自定义未认证响应信息
            data (Any | None): 可选，未认证响应结果中属性为data的值
            rows (Any | None): 可选，未认证响应结果中属性为rows的值
            dict_content (dict | None): 可选，dict类型，未认证响应结果中自定义属性的值
            model_content (BaseModel | None): 可选，BaseModel类型，未认证响应结果中自定义属性的值
            headers (Mapping[str, str] | None): 可选，响应头信息
            media_type (str | None): 可选，响应结果媒体类型
            background (BackgroundTask | None): 可选，响应返回后执行的后台任务

        Returns:
            Response: 未认证响应结果
        """
        result = {'code': HttpStatusConstant.UNAUTHORIZED, 'msg': msg}

        if data is not None:
            result['data'] = data
        if rows is not None:
            result['rows'] = rows
        if dict_content is not None:
            result.update(dict_content)
        if model_content is not None:
            result.update(model_content.model_dump(by_alias=True))

        result.update({'success': False, 'time': TimezoneUtil.utc_now()})

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=cls._json_content(result),
            headers=headers,
            media_type=media_type,
            background=background,
        )

    @classmethod
    def forbidden(
        cls,
        msg: str = '该用户无此接口权限',
        data: Any | None = None,
        rows: Any | None = None,
        dict_content: dict | None = None,
        model_content: BaseModel | None = None,
        headers: Mapping[str, str] | None = None,
        media_type: str | None = None,
        background: BackgroundTask | None = None,
    ) -> Response:
        """
        未授权响应方法

        Args:
            msg (str): 可选，自定义未授权响应信息
            data (Any | None): 可选，未授权响应结果中属性为data的值
            rows (Any | None): 可选，未授权响应结果中属性为rows的值
            dict_content (dict | None): 可选，dict类型，未授权响应结果中自定义属性的值
            model_content (BaseModel | None): 可选，BaseModel类型，未授权响应结果中自定义属性的值
            headers (Mapping[str, str] | None): 可选，响应头信息
            media_type (str | None): 可选，响应结果媒体类型
            background (BackgroundTask | None): 可选，响应返回后执行的后台任务

        Returns:
            Response: 未授权响应结果
        """
        result = {'code': HttpStatusConstant.FORBIDDEN, 'msg': msg}

        if data is not None:
            result['data'] = data
        if rows is not None:
            result['rows'] = rows
        if dict_content is not None:
            result.update(dict_content)
        if model_content is not None:
            result.update(model_content.model_dump(by_alias=True))

        result.update({'success': False, 'time': TimezoneUtil.utc_now()})

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=cls._json_content(result),
            headers=headers,
            media_type=media_type,
            background=background,
        )

    @classmethod
    def error(
        cls,
        msg: str = '接口异常',
        data: Any | None = None,
        rows: Any | None = None,
        dict_content: dict | None = None,
        model_content: BaseModel | None = None,
        headers: Mapping[str, str] | None = None,
        media_type: str | None = None,
        background: BackgroundTask | None = None,
    ) -> Response:
        """
        错误响应方法

        Args:
            msg (str): 可选，自定义错误响应信息
            data (Any | None): 可选，错误响应结果中属性为data的值
            rows (Any | None): 可选，错误响应结果中属性为rows的值
            dict_content (dict | None): 可选，dict类型，错误响应结果中自定义属性的值
            model_content (BaseModel | None): 可选，BaseModel类型，错误响应结果中自定义属性的值
            headers (Mapping[str, str] | None): 可选，响应头信息
            media_type (str | None): 可选，响应结果媒体类型
            background (BackgroundTask | None): 可选，响应返回后执行的后台任务

        Returns:
            Response: 错误响应结果
        """
        result = {'code': HttpStatusConstant.ERROR, 'msg': msg}

        if data is not None:
            result['data'] = data
        if rows is not None:
            result['rows'] = rows
        if dict_content is not None:
            result.update(dict_content)
        if model_content is not None:
            result.update(model_content.model_dump(by_alias=True))

        result.update({'success': False, 'time': TimezoneUtil.utc_now()})

        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content=cls._json_content(result),
            headers=headers,
            media_type=media_type,
            background=background,
        )

    @classmethod
    def too_many_requests(
        cls,
        msg: str = '请求过于频繁，请稍后再试',
        data: Any | None = None,
        rows: Any | None = None,
        dict_content: dict | None = None,
        model_content: BaseModel | None = None,
        headers: Mapping[str, str] | None = None,
        media_type: str | None = None,
        background: BackgroundTask | None = None,
    ) -> Response:
        """
        接口限流响应方法

        Args:
            msg (str): 可选，自定义限流响应信息
            data (Any | None): 可选，限流响应结果中属性为data的值
            rows (Any | None): 可选，限流响应结果中属性为rows的值
            dict_content (dict | None): 可选，dict类型，限流响应结果中自定义属性的值
            model_content (BaseModel | None): 可选，BaseModel类型，限流响应结果中自定义属性的值
            headers (Mapping[str, str] | None): 可选，响应头信息
            media_type (str | None): 可选，响应结果媒体类型
            background (BackgroundTask | None): 可选，响应返回后执行的后台任务

        Returns:
            Response: 限流响应结果
        """
        result = {'code': HttpStatusConstant.TOO_MANY_REQUESTS, 'msg': msg}

        if data is not None:
            result['data'] = data
        if rows is not None:
            result['rows'] = rows
        if dict_content is not None:
            result.update(dict_content)
        if model_content is not None:
            result.update(model_content.model_dump(by_alias=True))

        result.update({'success': False, 'time': TimezoneUtil.utc_now()})

        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content=cls._json_content(result),
            headers=headers,
            media_type=media_type,
            background=background,
        )

    @classmethod
    def streaming(
        cls,
        *,
        data: Any = None,
        headers: Mapping[str, str] | None = None,
        media_type: str | None = None,
        background: BackgroundTask | None = None,
        status_code: int = status.HTTP_200_OK,
    ) -> Response:
        """
        流式响应方法

        Args:
            data (Any): 流式传输的内容
            headers (Mapping[str, str] | None): 可选，响应头信息
            media_type (str | None): 可选，响应结果媒体类型
            background (BackgroundTask | None): 可选，响应返回后执行的后台任务
            status_code (int): 响应状态码

        Returns:
            Response: 流式响应结果
        """
        return StreamingResponse(
            status_code=status_code,
            content=data,
            headers=headers,
            media_type=media_type,
            background=background,
        )
