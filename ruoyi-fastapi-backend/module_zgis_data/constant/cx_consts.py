"""
通用常量。

对应 Java: com.zgis.module.bas.constant.CxConsts（interface）。

公开接口（按定义顺序）:
    CxConsts: 通用常量。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
class CxConsts:
    """通用常量。"""

    GEOM = 0
    DB_ORACLE = 1
    DB_MYSQL = 2
    DB_POSTGRESQL = 3
    DB_MSSQL = 4
    DB_GBASE = 5
    DB_DM = 6
    ORACLE = 'oracle'
    MYSQL = 'mysql'
    POSTGRESQL = 'postgresql'
    SQLSERVER = 'sqlserver'
    DM8 = 'dm8'
    DB_HOST = 'host'
    DB_PORT = 'port'
    DB_NAME = 'dbname'
    DB_SCHEMA = 'schema'
    DB_USERNAME = 'username'
    DB_PWD = 'pwd'
    DISP_EDIT = 1
    DISP_LIST = 2
    DISP_DATE = 3
    DISP_RICHTEXT = 4
    DISP_TIMESTAMP = 5
    DISP_DROPDOWN = 6
    DISP_VALBUTTON = 7
    DISP_SELDEPPOS = 8
    DISP_SELDYNA = 9
    DISP_URL = 10
    DATA_LONG = 1
    DATA_DOUBLE = 2
    DATA_STRING = 3
    DATA_DATE = 4
    DATA_DATETIME = 5
    DATA_GEO = 11
    OP_ADD = 1
    OP_DEL = 2
    OP_UPD = 3
    OP_QRY = 4
    OP_STAT = 5
    DM_ADD_1 = 1
    DM_DEL_1 = 2
    DM_UPD_1 = 4
    DM_QRY_1 = 8
    DM_ADD_N = 256
    DM_DEL_N = 512
    DM_UPD_N = 1024
    DM_QRY_N = 2048
    DM_STAT = 2048
    DM_QRY_1_N = 2056
    OP_N = 'N'
    OP_1 = '1'
    DOC_FILE = 0
    DOC_FASTDFS = 1
    DOC_MINIIO = 2
    AUTH_FUNC = 1
    AUTH_ETTSVR = 7
    MAJOR_SYSTAB = 99
    TAB_USER = 13
    TAB_SYSUSER = 14
    TAB_USERROLE = 16
    TAB_SYSROLEOBJ = 18
    TAB_DOCRECYB = 44
    TAB_MEDIA = 45
    TAB_TRAIN = 57
    MM_DOCRECYB = '99_44'
    MM_MEDIA = '99_45'
    DEF_CHARSET = 'UTF-8'
    GBK = 'GBK'
    DEF_IMGFMT = 'png'
    ADMIN = 'admin'
    V1 = '1'
    V0 = '0'
    MILLISECOND_DAY = 86400000
    NULL_VAL = 'null'  # 对应 Java CxConsts.$null
    COLS_ALL = '*'  # 对应 Java CxConsts.colsAll
    DEF_SEP = ','  # 对应 Java CxConsts.defSep
    CON_SEP = ':@:'  # 对应 Java CxConsts.conSep
    DOT = '.'
    MINUS = '-'
    COLON = ':'
    SIMICOLON = ';'
    BACKSLASH = '/'
    LEFTBRACE = '{'
    RIGHTBRACE = '}'
    DOLLAR = '$'
    QUESTIONMARK = '?'
    SMS_ALI = 1
    SMS_TENCENT = 2
    SMS_BCE = 3
    ES = 1
    SOLR = 2
    PWD = 1
    CODE = 2
    OTHER = 3
    IMAGE_TEXT = 'IMAGE_TEXT'
    SLIDER = 'SLIDER'
    ROTATE = 'ROTATE'
    CONCAT = 'CONCAT'
    WORD_IMAGE_CLICK = 'WORD_IMAGE_CLICK'
    CORE_POOL_SIZE = 5
    MAX_POOL_SIZE = 10
    KEEP_LIVE_TIME = 60
    FF_PDF = 1
    FF_HTML = 2
    FF_IMG = 3
    PDF = 'pdf'
    PPT = 'ppt'
    PPTX = 'pptx'
    DOCX = 'docx'
    DOC = 'doc'
    XLSX = 'xlsx'
    XLS = 'xls'
    HTML = 'html'
    PNG = 'png'
    MP4 = 'mp4'
    AVI = 'avi'
    WRYH = '微软雅黑'

    # 数据库表名
    NAME_CX_ENTITY = 'cx_entity'
    NAME_CX_FLD = 'cx_fld'
    NAME_CX_FLDVALUE = 'cx_fldvalue'
    NAME_CX_SYSCFG = 'cx_syscfg'
    NAME_CX_SQLEXP = 'cx_sqlexp'
    NAME_CX_USERSQL = 'cx_usersql'
    NAME_CX_SQLPRO = 'cx_sqlpro'

    # 系统号
    SYS_WEB = 11
    SYS_APP = 21
