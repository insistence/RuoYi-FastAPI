"""
错误提示常量（国际化占位符）。

对应 Java: com.zgis.module.bas.constant.CxErrors（interface）。
所有常量的字符串值与 Java 保持逐字节一致。

公开接口（按定义顺序）:
    CxErrors: 错误提示常量。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
class CxErrors:
    """错误提示常量。"""

    ERR_EXPIRED = '{errExpired}'
    ERR_NO_TOKEN = '{errNoToken}'
    NO_PERMISION = '{noPermision}'  # 对应 Java CxErrors.noPermision（保留原拼写）
    ERR_LICENSE = '{errlicense}'  # 对应 Java CxErrors.errlicense
    NO_DATA = '{noData}'
    ERR_TIME_OUT = '{errTimeOut}'
    NO_DEF_PWD = '{noDefPwd}'
    ERR_USER_PSW = '{errUserPsw}'
    NO_USER = '{noUser}'
    ERR_SAME_PSW = '{errSamePsw}'
    FAIL_CLIENT_TIME = '{failClientTime}'
    ERR_LOGIN_COUNT = '{errLoginCount}'
    ERR_ENTITY = '{errEntity}'
    ERR_TABLE = '{errTable}'
    ERR_COL = '{errCol}'
    ERR_FLD = '{errFld}'
    ERR_MAJOR = '{errMajor}'
    ERR_MINOR = '{errMinor}'
    ERR_MAJ_MIN = '{errMajMin}'
    ERR_PARAM = '{errParam}'
    ERR_KEY = '{errKey}'
    ERR_VAL_TYPE = '{errValType}'
    ERR_FORMAT = '{errFormat}'
    ERR_NO_EMAIL = '{errNoEmail}'
    ERR_MAIL = '{errMail}'
    ERR_UPD_VRY = '{errUpdVry}'
    ERR_VERIFY_CODE = '{errVerifyCode}'
    ERR_NO_FROM_EMAIL = '{errNoFromEmail}'
    ERR_NO_TO_EMAIL = '{errNoToEmail}'
    ERR_NO_EMAIL_CONTENT = '{errNoEmailContent}'
    NO_ROOT = '{noRoot}'
    NO_TEMP = '{noTemp}'
    NO_DIR = '{noDir}'
    NO_FILENAME = '{noFilename}'
    NO_TITLE = '{noTitle}'
    NO_PREVIEW = '{noPreview}'
    NOT_SUPPORTED_TYPE = '{notSupportedType}'
    DIR_EXIST = '{dirExist}'
    FILE_EXIST = '{fileExist}'
    FILE_NOT_EXIST = '{fileNotExist}'
    FAIL_RENAME = '{failRename}'
    INVALID_FILE = '{invalidFile}'
    INVALID_DIR = '{invalidDir}'
    ERR_NO_ENTITY = '{errNoEntity}'
    ERR_NO_FLD = '{errNoFld}'
    ERR_NO_ID = '{errNoId}'
    INDEX_NOT_EXIST = '{indexNotExist}'
    INDEX_EXIST = '{indexExist}'
    FAIL_CAPTHCA = '{failCapthca}'
    CAPTCHA_NO_AUTH = '{captchaNoAuth}'
    ERR_TYPE = '{errType}'
