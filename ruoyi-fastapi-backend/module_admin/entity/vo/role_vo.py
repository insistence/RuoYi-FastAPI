from typing import Literal

from pydantic import ConfigDict, Field, field_validator, model_validator
from pydantic_validation_decorator import NotBlank, Size

from common.mixin import DateRangeQueryMixin
from common.types import ApiUtcDateTime
from common.vo import CamelModel
from i18n.message import I18nMessage
from module_admin.entity.vo.menu_vo import MenuTreeModel


class RoleModel(CamelModel):
    """角色表对应pydantic模型。"""

    model_config = ConfigDict(from_attributes=True)

    role_id: int | None = Field(default=None, description='角色ID')
    role_name: str | None = Field(default=None, description='角色名称')
    role_key: str | None = Field(default=None, description='角色权限字符串')
    role_sort: int | None = Field(default=None, description='显示顺序')
    data_scope: Literal['1', '2', '3', '4', '5'] | None = Field(
        default=None,
        description='数据范围（1：全部数据权限 2：自定数据权限 3：本部门数据权限 4：本部门及以下数据权限 5：仅本人数据权限）',
    )
    menu_check_strictly: int | bool | None = Field(default=None, description='菜单树选择项是否关联显示')
    dept_check_strictly: int | bool | None = Field(default=None, description='部门树选择项是否关联显示')
    status: Literal['0', '1'] | None = Field(default=None, description='角色状态（0正常 1停用）')
    del_flag: Literal['0', '2'] | None = Field(default=None, description='删除标志（0代表存在 2代表删除）')
    create_by: str | None = Field(default=None, description='创建者')
    create_time: ApiUtcDateTime | None = Field(default=None, description='创建时间')
    update_by: str | None = Field(default=None, description='更新者')
    update_time: ApiUtcDateTime | None = Field(default=None, description='更新时间')
    remark: str | None = Field(default=None, description='备注')
    admin: bool | None = Field(default=False, description='是否为admin')

    @field_validator('menu_check_strictly', 'dept_check_strictly')
    @classmethod
    def check_filed_mapping(cls, v: int | bool) -> int | bool:
        """
        将角色标志值转换为模型接受的表示。

        :param v: 待校验的字段映射
        :return: 待校验的字段映射
        """
        if v == 1:
            v = True
        elif v == 0:
            v = False
        elif v is True:
            v = 1
        elif v is False:
            v = 0
        return v

    @model_validator(mode='after')
    def check_admin(self) -> 'RoleModel':
        """
        根据角色编号标记管理员角色。

        :return: 当前实例
        """
        if self.role_id == 1:
            self.admin = True
        else:
            self.admin = False
        return self

    @NotBlank(field_name='role_name', message=I18nMessage('角色名称不能为空', msg_key='validation.roleNameRequired'))
    @Size(
        field_name='role_name',
        min_length=0,
        max_length=30,
        message=I18nMessage('角色名称长度不能超过30个字符', msg_key='validation.roleNameLength'),
    )
    def get_role_name(self) -> str | None:
        """
        校验并返回角色名称。

        :return: 角色名称
        """
        return self.role_name

    @NotBlank(field_name='role_key', message=I18nMessage('权限字符不能为空', msg_key='validation.roleKeyRequired'))
    @Size(
        field_name='role_key',
        min_length=0,
        max_length=100,
        message=I18nMessage('权限字符长度不能超过100个字符', msg_key='validation.roleKeyLength'),
    )
    def get_role_key(self) -> str | None:
        """
        校验并返回角色权限字符串。

        :return: 角色权限字符串
        """
        return self.role_key

    @NotBlank(field_name='role_sort', message=I18nMessage('显示顺序不能为空', msg_key='validation.orderRequired'))
    def get_role_sort(self) -> int | None:
        """
        校验并返回显示顺序。

        :return: 显示顺序
        """
        return self.role_sort

    @Size(field_name='remark', min_length=0, max_length=500, message='备注长度不能超过500个字符')
    def get_remark(self) -> str | None:
        return self.remark

    def validate_fields(self) -> None:
        """校验角色名称、角色权限字符串、显示顺序。"""
        self.get_role_name()
        self.get_role_key()
        self.get_role_sort()
        self.get_remark()


class RoleMenuModel(CamelModel):
    """角色和菜单关联表对应pydantic模型。"""

    model_config = ConfigDict(from_attributes=True)

    role_id: int | None = Field(default=None, description='角色ID')
    menu_id: int | None = Field(default=None, description='菜单ID')


class RoleDeptModel(CamelModel):
    """角色和部门关联表对应pydantic模型。"""

    model_config = ConfigDict(from_attributes=True)

    role_id: int | None = Field(default=None, description='角色ID')
    dept_id: int | None = Field(default=None, description='部门ID')


class RoleQueryModel(DateRangeQueryMixin, RoleModel):
    """角色管理不分页查询模型。"""

    begin_time: str | None = Field(default=None, description='开始时间')
    end_time: str | None = Field(default=None, description='结束时间')


class RolePageQueryModel(RoleQueryModel):
    """角色管理分页查询模型。"""

    page_num: int = Field(default=1, description='当前页码')
    page_size: int = Field(default=10, description='每页记录数')


class RoleMenuQueryModel(CamelModel):
    """角色菜单查询模型。"""

    menus: list[MenuTreeModel] = Field(default=[], description='菜单信息')
    checked_keys: list[int] = Field(default=[], description='已选择的菜单ID信息')


class RoleDeptQueryModel(CamelModel):
    """角色部门查询模型。"""

    depts: list[dict[str, object]] = Field(default=[], description='部门信息')
    checked_keys: list[int] = Field(default=[], description='已选择的部门ID信息')


class AddRoleModel(RoleModel):
    """新增角色模型。"""

    dept_ids: list[int] = Field(default=[], description='部门ID信息')
    menu_ids: list[int] = Field(default=[], description='菜单ID信息')
    type: str | None = Field(default=None, description='操作类型')


class DeleteRoleModel(CamelModel):
    """删除角色模型。"""

    role_ids: str = Field(description='需要删除的角色ID')
    update_by: str | None = Field(default=None, description='更新者')
    update_time: ApiUtcDateTime | None = Field(default=None, description='更新时间')
