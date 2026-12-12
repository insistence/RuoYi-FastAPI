"""
公共工具模块：pwd util。

公开接口（按定义顺序）:
    PwdUtil: 密码工具类
        verify_password: 工具方法：校验当前输入的密码与数据库存储的密码是否一致
        get_password_hash: 工具方法：对当前输入的密码进行加密

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import bcrypt


class PwdUtil:
    """密码工具类"""

    @classmethod
    def verify_password(
        cls,
        plain_password: str,
        hashed_password: str,
    ) -> bool:
        """
        工具方法：校验当前输入的密码与数据库存储的密码是否一致

        Args:
            plain_password (str): 当前输入的密码
            hashed_password (str): 数据库存储的密码

        Returns:
            bool: 校验结果
        """
        return (
            bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8')) if hashed_password else None
        )

    @classmethod
    def get_password_hash(cls, input_password: str) -> str:
        """
        工具方法：对当前输入的密码进行加密

        Args:
            input_password (str): 输入的密码

        Returns:
            str: 加密成功的密码
        """
        return bcrypt.hashpw(input_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
