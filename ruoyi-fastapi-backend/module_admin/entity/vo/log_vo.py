from typing import Literal

from pydantic import ConfigDict, Field

from common.mixin import DateRangeQueryMixin
from common.types import ApiUtcDateTime, BusinessDate
from common.vo import CamelModel


class OperLogModel(CamelModel):
    """操作日志表对应pydantic模型。"""

    model_config = ConfigDict(from_attributes=True)

    oper_id: int | None = Field(default=None, description='日志主键')
    title: str | None = Field(default=None, description='模块标题')
    business_type: Literal[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] | None = (
        Field(
            default=None, description='业务类型（0其它 1新增 2修改 3删除 4授权 5导出 6导入 7强退 8生成代码 9清空数据）'
        )
    )
    method: str | None = Field(default=None, description='方法名称')
    request_method: str | None = Field(default=None, description='请求方式')
    operator_type: Literal[0, 1, 2] | None = Field(default=None, description='操作类别（0其它 1后台用户 2手机端用户）')
    oper_name: str | None = Field(default=None, description='操作人员')
    dept_name: str | None = Field(default=None, description='部门名称')
    oper_url: str | None = Field(default=None, description='请求URL')
    oper_ip: str | None = Field(default=None, description='主机地址')
    oper_location: str | None = Field(default=None, description='操作地点')
    oper_param: str | None = Field(default=None, description='请求参数')
    json_result: str | None = Field(default=None, description='返回参数')
    status: Literal[0, 1, '0', '1'] | None = Field(default=None, description='操作状态（0正常 1异常）')
    error_msg: str | None = Field(default=None, description='错误消息')
    oper_time: ApiUtcDateTime | None = Field(default=None, description='操作时间')
    cost_time: int | None = Field(default=None, description='消耗时间')


class LogininforModel(CamelModel):
    """登录日志表对应pydantic模型。"""

    model_config = ConfigDict(from_attributes=True)

    info_id: int | None = Field(default=None, description='访问ID')
    user_name: str | None = Field(default=None, description='用户账号')
    ipaddr: str | None = Field(default=None, description='登录IP地址')
    login_location: str | None = Field(default=None, description='登录地点')
    browser: str | None = Field(default=None, description='浏览器类型')
    os: str | None = Field(default=None, description='操作系统')
    status: Literal['0', '1'] | None = Field(default=None, description='登录状态（0成功 1失败）')
    msg: str | None = Field(default=None, description='提示消息')
    login_time: ApiUtcDateTime | None = Field(default=None, description='访问时间')


class LoginActivityDay(CamelModel):
    """请求时区内一个自然日的登录次数。"""

    date: BusinessDate = Field(description='请求时区内的日期')
    total: int = Field(default=0, description='当日登录记录数')
    success: int = Field(default=0, description='当日成功登录数')


class LoginClientCount(CamelModel):
    """客户端类别分布，未识别的名称为空，合并项由 other 单独标识。"""

    name: str | None = Field(description='客户端名称，未识别及合并项为空')
    value: int = Field(description='该类别登录记录数')
    other: bool = Field(default=False, description='是否为前四名以外的合并项')


class RecentLogin(CamelModel):
    """分析页最近登录列表的展示字段。"""

    user_name: str | None = Field(description='登录账号')
    login_time: ApiUtcDateTime = Field(description='登录时间')
    status: str | None = Field(description='登录结果（0成功，1失败）')


class LoginAnalyticsModel(CamelModel):
    """登录分析数据，除历史记录总数外均限于所选自然日。"""

    all_time_total: int = Field(description='全部历史登录记录数')
    total: int = Field(description='期间登录记录数')
    success: int = Field(description='期间成功登录数')
    failed: int = Field(description='期间失败登录数')
    active_accounts: int = Field(description='期间成功登录的不同账号数')
    daily: list[LoginActivityDay] = Field(description='按日期升序排列的登录趋势')
    browsers: list[LoginClientCount] = Field(description='期间浏览器使用分布')
    systems: list[LoginClientCount] = Field(description='期间操作系统使用分布')
    recent: list[RecentLogin] = Field(description='期间最近四条登录结果')


class OperLogQueryModel(DateRangeQueryMixin, OperLogModel):
    """操作日志管理不分页查询模型。"""

    order_by_column: str | None = Field(default=None, description='排序的字段名称')
    is_asc: Literal['ascending', 'descending'] | None = Field(
        default=None, description='排序方式（ascending升序 descending降序）'
    )
    begin_time: str | None = Field(default=None, description='开始时间')
    end_time: str | None = Field(default=None, description='结束时间')


class OperLogPageQueryModel(OperLogQueryModel):
    """操作日志管理分页查询模型。"""

    page_num: int = Field(default=1, description='当前页码')
    page_size: int = Field(default=10, description='每页记录数')


class DeleteOperLogModel(CamelModel):
    """删除操作日志模型。"""

    oper_ids: str = Field(description='需要删除的日志主键')


class LoginLogQueryModel(DateRangeQueryMixin, LogininforModel):
    """登录日志管理不分页查询模型。"""

    order_by_column: str | None = Field(default=None, description='排序的字段名称')
    is_asc: Literal['ascending', 'descending'] | None = Field(
        default=None, description='排序方式（ascending升序 descending降序）'
    )
    begin_time: str | None = Field(default=None, description='开始时间')
    end_time: str | None = Field(default=None, description='结束时间')


class LoginLogPageQueryModel(LoginLogQueryModel):
    """登录日志管理分页查询模型。"""

    page_num: int = Field(default=1, description='当前页码')
    page_size: int = Field(default=10, description='每页记录数')


class DeleteLoginLogModel(CamelModel):
    """删除登录日志模型。"""

    info_ids: str = Field(description='需要删除的访问ID')


class UnlockUser(CamelModel):
    """解锁用户模型。"""

    user_name: str = Field(description='用户名称')
