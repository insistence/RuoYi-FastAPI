"""
Map 字典 Key 相关常量。

对应 Java: com.zgis.module.bas.constant.CxKeys（interface）。
所有常量的字符串值与 Java 保持逐字节一致。

公开接口（按定义顺序）:
    CxKeys: Map 字典 Key 相关常量。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
class CxKeys:
    """Map 字典 Key 相关常量。"""

    # ----------------------常用-----------------------------------------------------
    TABLES = 'tables'  # 表
    EXCOLS = 'excols'  # 列

    CTT = 'ctt'
    PARAMS = 'params'
    _AUTH = '_auth'
    DBO = 'dbo'
    SQL = 'sql'
    TABLE = 'table'
    COLS = 'cols'
    EXP = 'exp'
    ORDERBY = 'orderby'
    GROUPBY = 'groupby'
    VALUES = 'values'
    VALUES_ = 'values.'
    LIST = 'list'
    SRID = 'srid'
    _USER_ID = '_userId'  # 对应 Java CxKeys._userId
    _USER_NO = '_userNo'  # 对应 Java CxKeys._userNo
    _USER_NAME = '_userName'  # 对应 Java CxKeys._userName
    _ETT = '_ett'
    _EXP = '_exp'
    SYS = 'sys'
    EID = 'eid'
    ATT = 'att'
    RET = 'ret'
    RET_TYPE = 'retType'  # 对应 Java CxKeys.retType
    ERRCODE = 'errcode'
    MSG = 'msg'
    DATA = 'data'
    TOTAL = 'total'
    _MAJOR = '_major'
    _MINOR = '_minor'
    _KEY = '_key'
    _RCDNUM = '_rcdnum'
    RET_ATT = 'retAtt'  # 对应 Java CxKeys.retAtt
    VALS = 'vals'
    ARGS = 'args'
    ARGSTYPE = 'argstype'
    SEPARATOR = 'separator'
    INIT = 'init'
    PAGENO = 'pageno'
    PAGESIZE = 'pagesize'
    GEOM = 'geom'
    R = 'r'
    GEOMETRY = 'geometry'
    COOR = 'coor'
    SAVETO = 'saveto'
    FILE_SYS = 'FileSys'  # 对应 Java CxKeys.FileSys（文件系统根标识）
    DOC_FOLDER = 'Doc'  # 对应 Java CxKeys.Doc（目录分类名，避免与文件后缀 doc 冲突）
    TEMP = 'Temp'
    FILE = 'file'
    FASTDFS = 'fastdfs'
    MINIIO = 'miniio'
    ROOT = 'root'
    DIR = 'dir'
    TYPES = 'types'
    LAZY = 'lazy'
    LAST_MODIFIED = 'lastModified'  # 对应 Java CxKeys.lastModified
    LENGTH = 'length'
    CHILDREN = 'children'
    PREVIEW = 'preview'
    SAVEAS = 'saveas'
    FILELENGTH = 'filelength'
    ENTITYID = 'entityid'
    BUSTYPE = 'bustype'
    MAJOR = 'major'
    MINOR = 'minor'
    ID = 'id'
    USERID = 'userid'
    USERNAME = 'username'
    FILENAME = 'filename'
    TITLE = 'title'
    NO = 'no'
    NAME = 'name'
    TYPE = 'type'
    CODE = 'code'
    MODE = 'mode'
    CELL = 'cell'
    EMAIL = 'email'
    STATE = 'state'
    PASSWORD = 'password'
    FROM = 'from'
    WIDTH = 'width'
    HEIGHT = 'height'
    DATE = 'date'
    TIME = 'time'
    CMD = 'cmd'
    TEMPLATE = 'template'
    MEMO = 'memo'
    COUNT = 'count'
    SUFFIX = 'suffix'
    PREFIX = 'prefix'
    OBJECTID = 'objectid'
    OPERTYPE = 'opertype'
    RET_AT = 'retAt'  # 对应 Java CxKeys.retAt
    TO = 'to'
    CC = 'cc'
    BCC = 'bcc'
    SUBJECT = 'subject'
    CONTENT = 'content'
    PATH = 'path'
    INDEX = 'index'
    MEDIAID = 'mediaid'
    ATTACHMENT = 'attachment'
    PHONE = 'phone'
    AK_ID = 'akId'  # 对应 Java CxKeys.akId
    AK_SEC = 'akSec'  # 对应 Java CxKeys.akSec
    SIGN = 'sign'
    ENDPOINT = 'endpoint'
    REGION = 'region'
    AUTHOR = 'author'
    THUMBNAIL = 'thumbnail'
    UPERSON = 'uperson'
    UDATE = 'udate'
    DSL = 'dsl'
    PDF = 'pdf'
    PPT = 'ppt'
    PPTX = 'pptx'
    DOCX = 'docx'
    DOC = 'doc'  # 文件后缀 doc（对应 Java CxKeys.doc）
    XLSX = 'xlsx'
    XLS = 'xls'
    HTML = 'html'
    PNG = 'png'
    MP4 = 'mp4'
    AVI = 'avi'
    JPEG = 'jpeg'
    CAPTCHAID = 'captchaid'
    CAPTCHATYPE = 'captchatype'
    CAPTCHACODE = 'captchacode'
    KEYS = 'keys'
    USERIP = 'userip'
    AUTHORIZATION = 'Authorization'
    ORG = 'org'
    ORGID = 'orgid'
    USER = 'user'
    ACCOUNT = 'account'
    EN_KEY = 'zbcxEncrypt'  # 对应 Java CxKeys.enKey
    SYS_ = '{_sys}'  # 对应 Java CxKeys.sys_
    CAPTCHAENTITY = 'imageCaptchaTrack'  # 对应 Java CxKeys.captchaentity
