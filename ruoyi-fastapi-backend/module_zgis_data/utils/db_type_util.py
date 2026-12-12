"""
ZGIS 数据服务模块：db type util。

公开接口（按定义顺序）:
    DbTypeUtil: 数据库类型工具类
        get_db_id: 获取数据库类型标识
        get_db_num: 获取数据库类型的 CxConsts.DB_* 数值

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from config.env import DataBaseConfig
from module_zgis_data.constant.cx_consts import CxConsts


class DbTypeUtil:
    """
    数据库类型工具类

    对应 Java 中 `SvrDataServiceImpl#getDbId()` 与 `JdbcUtils.getDbType()` 的能力，
    用于把当前数据源类型转换为 zgis 使用的数据库标识。
    """

    # 数据源 db_type 与 zgis 数据库标识的映射
    _DB_ID_MAP: dict[str, str] = {
        'mysql': CxConsts.MYSQL,
        'postgresql': CxConsts.POSTGRESQL,
        'oracle': CxConsts.ORACLE,
        'sqlserver': CxConsts.SQLSERVER,
        'dm8': CxConsts.DM8,
    }

    # zgis 数据库标识与 CxConsts.DB_* 数值的映射
    _DB_NUM_MAP: dict[str, int] = {
        CxConsts.ORACLE: CxConsts.DB_ORACLE,
        CxConsts.MYSQL: CxConsts.DB_MYSQL,
        CxConsts.POSTGRESQL: CxConsts.DB_POSTGRESQL,
        CxConsts.SQLSERVER: CxConsts.DB_MSSQL,
        CxConsts.DM8: CxConsts.DB_DM,
    }

    @classmethod
    def get_db_id(cls, source_name: str | None = None) -> str:
        """
        获取数据库类型标识

        对应 Java `SvrDataServiceImpl#getDbId()`。

        Args:
            source_name (str | None): 数据源名称，为空时使用默认数据源

        Returns:
            str: 数据库类型字符串: 'oracle'、'mysql'、'postgresql'、'sqlserver'、'dm8'
        """
        db_type = DataBaseConfig.get_source(source_name).db_type
        return cls._DB_ID_MAP.get(db_type, CxConsts.MYSQL)

    @classmethod
    def get_db_num(cls, source_name: str | None = None) -> int:
        """
        获取数据库类型的 CxConsts.DB_* 数值

        Args:
            source_name (str | None): 数据源名称，为空时使用默认数据源

        Returns:
            int: CxConsts.DB_* 数值
        """
        return cls._DB_NUM_MAP.get(cls.get_db_id(source_name), CxConsts.DB_MYSQL)
