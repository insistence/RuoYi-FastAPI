"""
值校验工具类。

对应 Java: com.zgis.module.bas.util.CxValueUtil。

公开接口（按定义顺序）:
    CxValueUtil: 值校验工具类。
        is_empty: 判断一个对象是否为空（能够校验：字符串、list、dict、tuple、set 等）。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
class CxValueUtil:
    """值校验工具类。"""

    @staticmethod
    def is_empty(obj: object) -> bool:
        """
        判断一个对象是否为空（能够校验：字符串、list、dict、tuple、set 等）。

        对应 Java 方法：public static boolean isEmpty(Object obj)。
        Java 中 List/Collection/Map/Object[]/CharSequence 的判定顺序在此保留：
        - str      → trim 后为空
        - list     → 长度 == 0（对应 Java List）
        - dict     → 长度 == 0（对应 Java Map）
        - tuple    → 递归判断（对应 Java Object[]）
        - set      → 长度 == 0（对应 Java Collection）

        Args:
            obj (object): 要检验的对象

        Returns:
            bool: True 表示为空
        """
        if obj is None:
            return True

        if isinstance(obj, str):
            return obj.strip() == ''

        if isinstance(obj, list):
            return len(obj) == 0

        if isinstance(obj, dict):
            return len(obj) == 0

        if isinstance(obj, tuple):
            if len(obj) == 0:
                return True
            return all(CxValueUtil.is_empty(item) for item in obj)

        if isinstance(obj, (set, frozenset)):
            return len(obj) == 0

        return False
