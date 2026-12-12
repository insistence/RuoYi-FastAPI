"""
系统管理模块：user vo。

公开接口（按定义顺序）:
    TokenData: token解析结果
    UserModel: 用户表对应pydantic模型
        validate_time_zone: 校验账号显示时区偏好
        check_password: 校验密码约束。
        check_admin: 校验管理员操作限制。
        get_user_name: 获取用户账号。
        get_nick_name: 获取用户昵称。
        get_email: 获取用户邮箱。
        get_phonenumber: 获取手机号码。
        validate_fields: 校验当前模型中声明的字段约束。
    UserRowModel: 用户列表行数据模型
    UserRoleModel: 用户和角色关联表对应pydantic模型
    UserPostModel: 用户与岗位关联表对应pydantic模型
    UserInfoModel: User info 数据模型。
    UpdateUserProfileModel: 修改用户个人资料模型
    UserTimezoneModel: 当前用户的显示时区偏好模型
        validate_time_zone: 校验并规范化时区偏好
    CurrentUserModel: Current user 数据模型。
    UserDetailModel: 获取用户详情信息响应模型
    UserProfileModel: 获取个人信息响应模型
    AvatarModel: 上传头像响应模型
    UserQueryModel: 用户管理不分页查询模型
    UserPageQueryModel: 用户管理分页查询模型
    AddUserModel: 新增用户模型
    EditUserModel: 编辑用户模型
    ResetPasswordModel: 重置密码模型
        check_new_password: 校验新密码约束。
    ResetUserModel: 重置用户密码模型
    DeleteUserModel: 删除用户模型
    UserRoleQueryModel: 用户角色关联管理不分页查询模型
    UserRolePageQueryModel: 用户角色关联管理分页查询模型
    SelectedRoleModel: 是否选择角色模型
    UserRoleResponseModel: 用户角色关联管理列表返回模型
    CrudUserRoleModel: 新增、删除用户关联角色及角色关联用户模型

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from pydantic.alias_generators import to_camel
from pydantic_validation_decorator import Network, NotBlank, Size, Xss

from common.mixin import DateRangeQueryMixin
from common.types import ApiUtcDateTime
from exceptions.exception import ModelValidatorException
from module_admin.entity.vo.dept_vo import DeptModel
from module_admin.entity.vo.post_vo import PostModel
from module_admin.entity.vo.role_vo import RoleModel
from utils.time_util import TimezoneUtil


class TokenData(BaseModel):
    """token解析结果"""

    user_id: int | None = Field(default=None, description='用户ID')


class UserModel(BaseModel):
    """用户表对应pydantic模型"""

    model_config = ConfigDict(alias_generator=to_camel, from_attributes=True)

    user_id: int | None = Field(default=None, description='用户ID')
    dept_id: int | None = Field(default=None, description='部门ID')
    user_name: str | None = Field(default=None, description='用户账号')
    nick_name: str | None = Field(default=None, description='用户昵称')
    user_type: str | None = Field(default=None, description='用户类型（00系统用户）')
    email: str | None = Field(default=None, description='用户邮箱')
    phonenumber: str | None = Field(default=None, description='手机号码')
    sex: Literal['0', '1', '2'] | None = Field(default=None, description='用户性别（0男 1女 2未知）')
    avatar: str | None = Field(default=None, description='头像地址')
    time_zone: str = Field(default='auto', max_length=64, description='显示时区（auto跟随设备或IANA名称）')
    password: str | None = Field(default=None, description='密码')
    status: Literal['0', '1'] | None = Field(default=None, description='帐号状态（0正常 1停用）')
    del_flag: Literal['0', '2'] | None = Field(default=None, description='删除标志（0代表存在 2代表删除）')
    login_ip: str | None = Field(default=None, description='最后登录IP')
    login_date: ApiUtcDateTime | None = Field(default=None, description='最后登录时间')
    pwd_update_date: ApiUtcDateTime | None = Field(default=None, description='密码最后更新时间')
    create_by: str | None = Field(default=None, description='创建者')
    create_time: ApiUtcDateTime | None = Field(default=None, description='创建时间')
    update_by: str | None = Field(default=None, description='更新者')
    update_time: ApiUtcDateTime | None = Field(default=None, description='更新时间')
    remark: str | None = Field(default=None, description='备注')
    admin: bool | None = Field(default=False, description='是否为admin')

    @field_validator('time_zone')
    @classmethod
    def validate_time_zone(cls, value: str) -> str:
        """
        校验账号显示时区偏好

        Args:
            value (str): auto或IANA时区名称

        Returns:
            str: 校验后的时区偏好
        """
        return TimezoneUtil.validate_timezone_preference(value)

    @model_validator(mode='after')
    def check_password(self) -> 'UserModel':
        """
        校验密码约束。

        Returns:
            UserModel: 处理结果。

        Raises:
            ModelValidatorException: 未满足当前函数显式校验的约束时抛出。
        """
        pattern = r"""^[^<>"'|\\]+$"""
        if self.password is None or re.match(pattern, self.password):
            return self
        raise ModelValidatorException(message='密码不能包含非法字符：< > " \' \\ |')

    @model_validator(mode='after')
    def check_admin(self) -> 'UserModel':
        """
        校验管理员操作限制。

        Returns:
            UserModel: 处理结果。
        """
        if self.user_id == 1:
            self.admin = True
        else:
            self.admin = False
        return self

    @Xss(field_name='user_name', message='用户账号不能包含脚本字符')
    @NotBlank(field_name='user_name', message='用户账号不能为空')
    @Size(field_name='user_name', min_length=0, max_length=30, message='用户账号长度不能超过30个字符')
    def get_user_name(self) -> str | None:
        """
        获取用户账号。

        Returns:
            str | None: 查询或读取的结果。
        """
        return self.user_name

    @Xss(field_name='nick_name', message='用户昵称不能包含脚本字符')
    @Size(field_name='nick_name', min_length=0, max_length=30, message='用户昵称长度不能超过30个字符')
    def get_nick_name(self) -> str | None:
        """
        获取用户昵称。

        Returns:
            str | None: 查询或读取的结果。
        """
        return self.nick_name

    @Network(field_name='email', field_type='EmailStr', message='邮箱格式不正确')
    @Size(field_name='email', min_length=0, max_length=50, message='邮箱长度不能超过50个字符')
    def get_email(self) -> str | None:
        """
        获取用户邮箱。

        Returns:
            str | None: 查询或读取的结果。
        """
        return self.email

    @Size(field_name='phonenumber', min_length=0, max_length=11, message='手机号码长度不能超过11个字符')
    def get_phonenumber(self) -> str | None:
        """
        获取手机号码。

        Returns:
            str | None: 查询或读取的结果。
        """
        return self.phonenumber

    def validate_fields(self) -> None:
        """
        校验当前模型中声明的字段约束。

        Returns:
            None: 无返回值。
        """
        self.get_user_name()
        self.get_nick_name()
        self.get_email()
        self.get_phonenumber()


class UserRowModel(UserModel):
    """用户列表行数据模型"""

    dept: DeptModel | None = Field(default=None, description='部门信息')


class UserRoleModel(BaseModel):
    """用户和角色关联表对应pydantic模型"""

    model_config = ConfigDict(alias_generator=to_camel, from_attributes=True)

    user_id: int | None = Field(default=None, description='用户ID')
    role_id: int | None = Field(default=None, description='角色ID')


class UserPostModel(BaseModel):
    """用户与岗位关联表对应pydantic模型"""

    model_config = ConfigDict(alias_generator=to_camel, from_attributes=True)

    user_id: int | None = Field(default=None, description='用户ID')
    post_id: int | None = Field(default=None, description='岗位ID')


class UserInfoModel(UserModel):
    """User info 数据模型。"""

    post_ids: str | None | None = Field(default=None, description='岗位ID信息')
    role_ids: str | None | None = Field(default=None, description='角色ID信息')
    dept: DeptModel | None | None = Field(default=None, description='部门信息')
    role: list[RoleModel | None] | None = Field(default=[], description='角色信息')


class UpdateUserProfileModel(BaseModel):
    """修改用户个人资料模型"""

    model_config = ConfigDict(alias_generator=to_camel, extra='forbid')

    nick_name: str | None = Field(default=None, max_length=30, description='用户昵称')
    email: str | None = Field(default=None, max_length=50, description='用户邮箱')
    phonenumber: str | None = Field(default=None, max_length=11, description='手机号码')
    sex: Literal['0', '1', '2'] | None = Field(default=None, description='用户性别（0男 1女 2未知）')


class UserTimezoneModel(BaseModel):
    """当前用户的显示时区偏好模型"""

    model_config = ConfigDict(alias_generator=to_camel, extra='forbid')

    time_zone: str = Field(max_length=64, description='auto跟随设备，或指定IANA时区')

    @field_validator('time_zone')
    @classmethod
    def validate_time_zone(cls, value: str) -> str:
        """
        校验并规范化时区偏好

        Args:
            value (str): auto或IANA时区名称

        Returns:
            str: 校验后的时区偏好
        """
        return TimezoneUtil.validate_timezone_preference(value)


class CurrentUserModel(BaseModel):
    """Current user 数据模型。"""

    model_config = ConfigDict(alias_generator=to_camel)

    permissions: list = Field(description='权限信息')
    roles: list = Field(description='角色信息')
    user: UserInfoModel | None = Field(description='用户信息')
    app_timezone: str = Field(default='UTC', description='业务时区（IANA）')
    pwd_chrtype: str = Field(default='0', description='密码字符范围')
    is_default_modify_pwd: bool = Field(default=False, description='是否初始密码修改提醒')
    is_password_expired: bool = Field(default=False, description='密码是否过期提醒')


class UserDetailModel(BaseModel):
    """获取用户详情信息响应模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    data: UserInfoModel | None | None = Field(default=None, description='用户信息')
    post_ids: list | None = Field(default=None, description='岗位ID信息')
    posts: list[PostModel | None] = Field(description='岗位信息')
    role_ids: list | None = Field(default=None, description='角色ID信息')
    roles: list[RoleModel | None] = Field(description='角色信息')


class UserProfileModel(BaseModel):
    """获取个人信息响应模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    data: UserInfoModel | None = Field(description='用户信息')
    post_group: str | None = Field(description='岗位信息')
    role_group: str | None = Field(description='角色信息')


class AvatarModel(BaseModel):
    """上传头像响应模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    img_url: str = Field(description='头像地址')


class UserQueryModel(DateRangeQueryMixin, UserModel):
    """用户管理不分页查询模型"""

    begin_time: str | None = Field(default=None, description='开始时间')
    end_time: str | None = Field(default=None, description='结束时间')


class UserPageQueryModel(UserQueryModel):
    """用户管理分页查询模型"""

    page_num: int = Field(default=1, description='当前页码')
    page_size: int = Field(default=10, description='每页记录数')


class AddUserModel(UserModel):
    """新增用户模型"""

    role_ids: list | None = Field(default=[], description='角色ID信息')
    post_ids: list | None = Field(default=[], description='岗位ID信息')
    type: str | None = Field(default=None, description='操作类型')


class EditUserModel(AddUserModel):
    """编辑用户模型"""

    role: list | None = Field(default=[], description='角色信息')


class ResetPasswordModel(BaseModel):
    """重置密码模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    old_password: str | None = Field(default=None, description='旧密码')
    new_password: str | None = Field(default=None, description='新密码')

    @model_validator(mode='after')
    def check_new_password(self) -> 'ResetPasswordModel':
        """
        校验新密码约束。

        Returns:
            ResetPasswordModel: 处理结果。

        Raises:
            ModelValidatorException: 未满足当前函数显式校验的约束时抛出。
        """
        pattern = r"""^[^<>"'|\\]+$"""
        if self.new_password is None or re.match(pattern, self.new_password):
            return self
        raise ModelValidatorException(message='密码不能包含非法字符：< > " \' \\ |')


class ResetUserModel(UserModel):
    """重置用户密码模型"""

    old_password: str | None = Field(default=None, description='旧密码')
    sms_code: str | None = Field(default=None, description='验证码')
    session_id: str | None = Field(default=None, description='会话id')


class DeleteUserModel(BaseModel):
    """删除用户模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    user_ids: str = Field(description='需要删除的用户ID')
    update_by: str | None = Field(default=None, description='更新者')
    update_time: ApiUtcDateTime | None = Field(default=None, description='更新时间')


class UserRoleQueryModel(UserModel):
    """用户角色关联管理不分页查询模型"""

    role_id: int | None = Field(default=None, description='角色ID')


class UserRolePageQueryModel(UserRoleQueryModel):
    """用户角色关联管理分页查询模型"""

    page_num: int = Field(default=1, description='当前页码')
    page_size: int = Field(default=10, description='每页记录数')


class SelectedRoleModel(RoleModel):
    """是否选择角色模型"""

    flag: bool | None = Field(default=False, description='选择标识')


class UserRoleResponseModel(BaseModel):
    """用户角色关联管理列表返回模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    roles: list[SelectedRoleModel | None] = Field(default=[], description='角色信息')
    user: UserInfoModel = Field(description='用户信息')


class CrudUserRoleModel(BaseModel):
    """新增、删除用户关联角色及角色关联用户模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    user_id: int | None = Field(default=None, description='用户ID')
    user_ids: str | None = Field(default=None, description='用户ID信息')
    role_id: int | None = Field(default=None, description='角色ID')
    role_ids: str | None = Field(default=None, description='角色ID信息')
