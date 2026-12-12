"""
公共工具模块：message util。

公开接口（按定义顺序）:
    message_service: 处理消息服务请求。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from utils.log_util import logger


def message_service(sms_code: str) -> None:
    """
    处理消息服务请求。

    Args:
        sms_code (str): Sms code 参数。

    Returns:
        None: 无返回值。
    """
    logger.info(f'短信验证码为{sms_code}')
