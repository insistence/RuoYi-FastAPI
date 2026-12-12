"""
系统管理模块：server vo。

公开接口（按定义顺序）:
    CpuInfo: Cpu info 对象。
    MemoryInfo: Memory info 对象。
    SysInfo: Sys info 对象。
    PyInfo: Py info 对象。
    SysFiles: Sys files 对象。
    ServerMonitorModel: 服务监控对应pydantic模型

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

from common.types import ApiUtcDateTime


class CpuInfo(BaseModel):
    """Cpu info 对象。"""

    model_config = ConfigDict(alias_generator=to_camel)

    cpu_num: int | None = Field(default=None, description='核心数')
    used: float | None = Field(default=None, description='CPU用户使用率')
    sys: float | None = Field(default=None, description='CPU系统使用率')
    free: float | None = Field(default=None, description='CPU当前空闲率')


class MemoryInfo(BaseModel):
    """Memory info 对象。"""

    model_config = ConfigDict(alias_generator=to_camel)

    total: str | None = Field(default=None, description='内存总量')
    used: str | None = Field(default=None, description='已用内存')
    free: str | None = Field(default=None, description='剩余内存')
    usage: float | None = Field(default=None, description='使用率')


class SysInfo(BaseModel):
    """Sys info 对象。"""

    model_config = ConfigDict(alias_generator=to_camel)

    computer_ip: str | None = Field(default=None, description='服务器IP')
    computer_name: str | None = Field(default=None, description='服务器名称')
    os_arch: str | None = Field(default=None, description='系统架构')
    os_name: str | None = Field(default=None, description='操作系统')
    user_dir: str | None = Field(default=None, description='项目路径')


class PyInfo(MemoryInfo):
    """Py info 对象。"""

    model_config = ConfigDict(alias_generator=to_camel)

    name: str | None = Field(default=None, description='Python名称')
    version: str | None = Field(default=None, description='Python版本')
    start_time: ApiUtcDateTime | None = Field(default=None, description='启动时间')
    run_time: str | None = Field(default=None, description='运行时长')
    home: str | None = Field(default=None, description='安装路径')


class SysFiles(BaseModel):
    """Sys files 对象。"""

    model_config = ConfigDict(alias_generator=to_camel)

    dir_name: str | None = Field(default=None, description='盘符路径')
    sys_type_name: str | None = Field(default=None, description='盘符类型')
    type_name: str | None = Field(default=None, description='文件类型')
    total: str | None = Field(default=None, description='总大小')
    used: str | None = Field(default=None, description='已经使用量')
    free: str | None = Field(default=None, description='剩余大小')
    usage: str | None = Field(default=None, description='资源的使用率')


class ServerMonitorModel(BaseModel):
    """服务监控对应pydantic模型"""

    model_config = ConfigDict(alias_generator=to_camel)

    cpu: CpuInfo | None = Field(description='CPU相关信息')
    py: PyInfo | None = Field(description='Python相关信息')
    mem: MemoryInfo | None = Field(description='內存相关信息')
    sys: SysInfo | None = Field(description='服务器相关信息')
    sys_files: list[SysFiles] | None = Field(description='磁盘相关信息')
