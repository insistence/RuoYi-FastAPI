"""
字符串/符号相关常量。

对应 Java: com.zgis.module.bas.constant.CxSymbol（interface）。
所有常量的字符串值与 Java 保持逐字节一致。

公开接口（按定义顺序）:
    CxSymbol: 字符串/符号相关常量。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
class CxSymbol:
    """字符串/符号相关常量。"""

    EMPTY = ''
    COLON = ':'  # 冒号 ':'
    SPACE = ' '  # 空格
    BRACKETS = '{}'  # 左右括号 '{}'
    DOOLAR = '\\$'  # 美元符号（对应 Java CxSymbol.doolar）
    COMMA = ','  # 逗号
    COMMA_ZH = '，'  # 中文逗号 '，'
    SEMICOLON = ';'  # 分号 ';'
    UNDERLINE = '_'  # 下划线 '_'
    INDERLINE = '-'  # 中划线 '-'（对应 Java CxSymbol.inderline）
    LINE_FEED = '\n'  # 换行
    SLASH = '/'  # 正斜杠 '/'
    EQUEL = '='  # 等于号 '='（对应 Java CxSymbol.equel）
    AT = '@'  # @ 号
    AT_COLON = '@:'  # @:号
    COLON_AT_COLON = ':@:'  # :@:号
    QUESTION = '?'  # ? 号
    SINGLE_QUOTATION_MARK = "'"  # 单引号
    BRACK_LEFT = '【'  # 左括号 '【'
    BRACK_RIGHT = '】'  # 右括号 '】'
    AND_SIGN = '&'  # and 符号 '&'（对应 Java CxSymbol.and$）
    STR_Y_BRACKETS = '#{'  # #{ 号
    STR_BRACKETS_LEFT = '{'  # 左括号 '{'
    STR_BRACKETS_RIGHT = '}'  # 右括号 '}'
    ARGS_SEP = ':@:'  # :@: 号
    START = '*'
    AND = 'and'
