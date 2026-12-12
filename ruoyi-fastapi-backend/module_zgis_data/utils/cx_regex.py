"""
正则匹配工具类。

对应 Java: com.zgis.module.bas.util.CxRegex（interface）。
正则字符串与 Java 保持逐字节一致（均按正则语义使用）。

公开接口（按定义顺序）:
    CxRegex: 正则匹配工具类。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import re


class CxRegex:
    """正则匹配工具类。"""

    # 用于匹配变量引用，例如：{varName}
    REF_VAR = '\\{([a-zA-Z0-9\\-_]+)\\}'

    # 用于匹配统计表达式，例如：(statName)
    REF_STAT = '\\(([a-zA-Z0-9\\.\\*_]+)\\)'

    # 编译后的正则模式
    REF_VAR_PTN = re.compile(REF_VAR)
    REF_STAT_PTN = re.compile(REF_STAT)
