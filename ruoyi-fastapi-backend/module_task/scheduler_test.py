"""
任务调度模块：scheduler test。

公开接口（按定义顺序）:
    job: 定时任务执行同步函数示例
    async_job: 定时任务执行异步函数示例

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from utils.time_util import TimezoneUtil


def job(*args, **kwargs) -> None:
    """
    定时任务执行同步函数示例

    Args:
        *args: 传入的位置参数。
        **kwargs: 传入的关键字参数。

    Returns:
        None: 无返回值。
    """
    print(args)
    print(kwargs)
    print(f'{TimezoneUtil.format_rfc3339(TimezoneUtil.utc_now())}同步函数执行了')


async def async_job(*args, **kwargs) -> None:
    """
    定时任务执行异步函数示例

    Args:
        *args: 传入的位置参数。
        **kwargs: 传入的关键字参数。

    Returns:
        None: 无返回值。
    """
    print(args)
    print(kwargs)
    print(f'{TimezoneUtil.format_rfc3339(TimezoneUtil.utc_now())}异步函数执行了')
