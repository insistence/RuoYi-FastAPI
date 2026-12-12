"""
系统管理模块：post vo。

公开接口（按定义顺序）:
    PostModel: 岗位信息表对应pydantic模型
        get_post_code: 获取岗位编码。
        get_post_name: 获取岗位名称。
        get_post_sort: 获取显示顺序。
        validate_fields: 校验当前模型中声明的字段约束。
    PostQueryModel: 岗位管理不分页查询模型
    PostPageQueryModel: 岗位管理分页查询模型
    DeletePostModel: 删除岗位模型

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel
from pydantic_validation_decorator import NotBlank, Size

from common.mixin import DateRangeQueryMixin
from common.types import ApiUtcDateTime


class PostModel(BaseModel):
    """岗位信息表对应pydantic模型"""

    model_config = ConfigDict(alias_generator=to_camel, from_attributes=True)

    post_id: int | None = Field(default=None, description='岗位ID')
    post_code: str | None = Field(default=None, description='岗位编码')
    post_name: str | None = Field(default=None, description='岗位名称')
    post_sort: int | None = Field(default=None, description='显示顺序')
    status: Literal['0', '1'] | None = Field(default=None, description='状态（0正常 1停用）')
    create_by: str | None = Field(default=None, description='创建者')
    create_time: ApiUtcDateTime | None = Field(default=None, description='创建时间')
    update_by: str | None = Field(default=None, description='更新者')
    update_time: ApiUtcDateTime | None = Field(default=None, description='更新时间')
    remark: str | None = Field(default=None, description='备注')

    @NotBlank(field_name='post_code', message='岗位编码不能为空')
    @Size(field_name='post_code', min_length=0, max_length=64, message='岗位编码长度不能超过64个字符')
    def get_post_code(self) -> str | None:
        """
        获取岗位编码。

        Returns:
            str | None: 查询或读取的结果。
        """
        return self.post_code

    @NotBlank(field_name='post_name', message='岗位名称不能为空')
    @Size(field_name='post_name', min_length=0, max_length=50, message='岗位名称长度不能超过50个字符')
    def get_post_name(self) -> str | None:
        """
        获取岗位名称。

        Returns:
            str | None: 查询或读取的结果。
        """
        return self.post_name

    @NotBlank(field_name='post_sort', message='显示顺序不能为空')
    def get_post_sort(self) -> int | None:
        """
        获取显示顺序。

        Returns:
            int | None: 查询或读取的结果。
        """
        return self.post_sort

    def validate_fields(self) -> None:
        """
        校验当前模型中声明的字段约束。

        Returns:
            None: 无返回值。
        """
        self.get_post_code()
        self.get_post_name()
        self.get_post_sort()


class PostQueryModel(DateRangeQueryMixin, PostModel):
    """岗位管理不分页查询模型"""

    begin_time: str | None = Field(default=None, description='开始时间')
    end_time: str | None = Field(default=None, description='结束时间')


class PostPageQueryModel(PostQueryModel):
    """岗位管理分页查询模型"""

    page_num: int = Field(default=1, description='当前页码')
    page_size: int = Field(default=10, description='每页记录数')


class DeletePostModel(BaseModel):
    """删除岗位模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    post_ids: str = Field(description='需要删除的岗位ID')
