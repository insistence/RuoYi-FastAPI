"""
公共组件模块：pydantic annotation。

公开接口（按定义顺序）:
    as_query: pydantic模型查询参数装饰器，将pydantic模型用于接收查询参数
    as_form: pydantic模型表单参数装饰器，将pydantic模型用于接收表单参数

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import inspect  # noqa: I001
from typing import TYPE_CHECKING, TypeVar

from fastapi import Form, Query
from pydantic import BaseModel


if TYPE_CHECKING:
    from pydantic.fields import FieldInfo

BaseModelVar = TypeVar('BaseModelVar', bound=BaseModel)


def as_query(cls: type[BaseModelVar]) -> type[BaseModelVar]:
    """
    pydantic模型查询参数装饰器，将pydantic模型用于接收查询参数

    Returns:
        type[BaseModelVar]: 处理结果。
    """
    new_parameters = []

    for model_field in cls.model_fields.values():
        model_field: FieldInfo

        if not model_field.is_required():
            new_parameters.append(
                inspect.Parameter(
                    model_field.alias,
                    inspect.Parameter.POSITIONAL_ONLY,
                    default=Query(default=model_field.default, description=model_field.description),
                    annotation=model_field.annotation,
                )
            )
        else:
            new_parameters.append(
                inspect.Parameter(
                    model_field.alias,
                    inspect.Parameter.POSITIONAL_ONLY,
                    default=Query(..., description=model_field.description),
                    annotation=model_field.annotation,
                )
            )

    async def as_query_func(**data) -> type[BaseModelVar]:
        """
        构造查询参数依赖函数。

        Args:
            **data: Data 参数。

        Returns:
            type[BaseModelVar]: 处理结果。
        """
        return cls(**data)

    sig = inspect.signature(as_query_func)
    sig = sig.replace(parameters=new_parameters)
    as_query_func.__signature__ = sig
    cls.as_query = as_query_func
    return cls


def as_form(cls: type[BaseModelVar]) -> type[BaseModelVar]:
    """
    pydantic模型表单参数装饰器，将pydantic模型用于接收表单参数

    Returns:
        type[BaseModelVar]: 处理结果。
    """
    new_parameters = []

    for model_field in cls.model_fields.values():
        model_field: FieldInfo

        if not model_field.is_required():
            new_parameters.append(
                inspect.Parameter(
                    model_field.alias,
                    inspect.Parameter.POSITIONAL_ONLY,
                    default=Form(default=model_field.default, description=model_field.description),
                    annotation=model_field.annotation,
                )
            )
        else:
            new_parameters.append(
                inspect.Parameter(
                    model_field.alias,
                    inspect.Parameter.POSITIONAL_ONLY,
                    default=Form(..., description=model_field.description),
                    annotation=model_field.annotation,
                )
            )

    async def as_form_func(**data) -> type[BaseModelVar]:
        """
        构造表单参数依赖函数。

        Args:
            **data: Data 参数。

        Returns:
            type[BaseModelVar]: 处理结果。
        """
        return cls(**data)

    sig = inspect.signature(as_form_func)
    sig = sig.replace(parameters=new_parameters)
    as_form_func.__signature__ = sig
    cls.as_form = as_form_func
    return cls
