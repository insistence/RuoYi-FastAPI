# fmt: off
"""
SQL 工具类。

对应 Java: com.zgis.module.db.util.SqlUtil。

注意：本文件使用的 CxUnionTables / CxUnionTable 仅用于类型标注（鸭子类型），
运行时通过 duck-typing 调用，故以 TYPE_CHECKING 方式导入，避免循环依赖。

公开接口（按定义顺序）:
    SqlUtil: SQL 工具类。
        get_part_fields_ex: 取部分字段信息（排除部分字段，不考虑别名）。
        get_part_fields1: 取部分字段信息（考虑别名，有别名的需要重新申请对象）。
        get_cols_select_ex: 取部分字段名（排除部分字段，不考虑别名）。
        get_cols_select: 生成字段（SELECT flda a,fldb b FROM 格式）。
        get_cols_select_db: 生成字段，处理空间字段的数据缓存。
        get_geom_col: 取空间数据列。
        filter_orderby: 联合查询 ORDER BY 校验，防 SQL 注入。
        param_in: 构造 IN() 的参数，在两边增加 ''，强制转换成字符串。
        replace: 将 SQL 中指定标识符替换成具体的值。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""


# fmt: on
# 忠实移植 Java SqlUtil，字符串切分比较保留原始魔法值，故豁免对应告警。
# ruff: noqa: PLR2004

from __future__ import annotations  # noqa: I001

import re
from typing import TYPE_CHECKING

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.constant.cx_errors import CxErrors
from module_zgis_data.constant.cx_keys import CxKeys
from module_zgis_data.entity.do.config_do import CxFld
from module_zgis_data.utils.cx_value_util import CxValueUtil


if TYPE_CHECKING:
    from module_zgis_data.utils.cx_union_tables import CxUnionTables


class SqlUtil:
    """SQL 工具类。"""

    @staticmethod
    def get_part_fields_ex(flds: list[CxFld], ex_cols: str) -> list[CxFld]:
        """
        取部分字段信息（排除部分字段，不考虑别名）。

        对应 Java 方法：public static List<CxFld> getPartFieldsEx(List<CxFld> flds, String exCols)。

        Args:
            flds (list[CxFld]): 字段列表
            ex_cols (str): 排除字段（fld1,fld2,fld3）

        Returns:
            list[CxFld]: 字段信息
        """
        if ex_cols is not None and len(ex_cols) > 0:
            fld_num = len(flds)
            part_flds: list[CxFld] = []
            arr_cols = ex_cols.split(CxConsts.DEF_SEP)
            num = len(arr_cols)
            col_map: dict[str, int] = {}

            for i in range(num):
                col_map[arr_cols[i]] = 0

            for i in range(fld_num):
                fld = flds[i]
                if fld.colname not in col_map:
                    part_flds.append(fld)

            return part_flds

        return flds

    @staticmethod
    def get_part_fields1(cols: str, flds: list[CxFld]) -> list[CxFld]:
        """
        取部分字段信息（考虑别名，有别名的需要重新申请对象）。

        对应 Java 方法：public static List<CxFld> getPartFields1(String cols, List<CxFld> flds)。

        Args:
            cols (str): 字段（fld1,fld2 as fld21,fld3）
            flds (list[CxFld]): 字段列表

        Returns:
            list[CxFld]: 字段信息

        Raises:
            Exception: 列不存在时抛出
        """
        if cols is not None and len(cols) > 0:
            arr_cols = cols.split(CxConsts.DEF_SEP)
            num = len(arr_cols)
            part_flds: list[CxFld] = []

            fld_map: dict[str, CxFld] = {}
            for f in flds:
                fld_map[f.colname] = f

            for i in range(num):
                arr_name = arr_cols[i].split(' as ')
                fld = fld_map.get(arr_name[0])
                if fld is None:
                    raise Exception(arr_cols[i] + " column is't exist!")

                # 有别名需要重新申请对象
                if len(arr_name) == 2 and len(arr_name[1]) > 0:
                    fld1 = CxFld()
                    fld.copy(fld1)
                    fld1.alias = arr_name[1]
                else:
                    fld1 = fld

                part_flds.append(fld1)

            return part_flds

        return flds

    @staticmethod
    def get_cols_select_ex(flds: list[CxFld], ex_cols: str) -> str:
        """
        取部分字段名（排除部分字段，不考虑别名）。

        对应 Java 方法：public static String getColsSelectEx(List<CxFld> flds, String exCols)。

        Args:
            flds (list[CxFld]): 列字段
            ex_cols (str): 排除字段（fld1,fld2,fld3）

        Returns:
            str: 字段名（id,***,***,**）
        """
        fld_num = len(flds)
        arr_cols = ex_cols.split(CxConsts.DEF_SEP)
        num = len(arr_cols)
        col_map: dict[str, int] = {}
        ret = CxKeys.ID

        for i in range(num):
            col_map[arr_cols[i]] = 0

        for i in range(fld_num):
            colname = flds[i].colname
            if colname not in col_map:
                ret += CxConsts.DEF_SEP + colname

        return ret

    @staticmethod
    def get_cols_select(flds: list[CxFld]) -> str:
        """
        生成字段（SELECT flda a,fldb b FROM 格式）。

        对应 Java 方法：public static String getColsSelect(List<CxFld> flds)。

        Args:
            flds (list[CxFld]): 字段信息

        Returns:
            str: 查询字段字符串
        """
        ret = CxKeys.ID
        for i in range(len(flds)):
            fld = flds[i]
            ret += CxConsts.DEF_SEP + fld.colname + (' ' + fld.alias if fld.alias is not None else '')

        return ret

    @staticmethod
    def get_cols_select_db(flds: list[CxFld], dbtype: int) -> str:
        """
        生成字段，处理空间字段的数据缓存。

        对应 Java 方法：public static String getColsSelect(List<CxFld> flds, int dbtype)。

        Args:
            flds (list[CxFld]): 字段列表
            dbtype (int): 数据库类型

        Returns:
            str: 查询字段字符串
        """
        ret = 'id'
        for i in range(len(flds)):
            fld = flds[i]
            if fld.colname == CxKeys.GEOM:
                ret += ',' + SqlUtil.get_geom_col('', dbtype) + ' ' + CxKeys.GEOM
            else:
                ret += ',' + fld.colname + (' ' + fld.alias if fld.alias is not None else '')

        return ret

    @staticmethod
    def get_geom_col(alias: str, dbtype: int) -> str | None:
        """
        取空间数据列。

        对应 Java 方法：public static String getGeomCol(String alias, int dbtype)。

        Args:
            alias (str): 表别名
            dbtype (int): 数据库类型

        Returns:
            str | None: 空间数据列 SQL
        """
        col = None
        if dbtype == CxConsts.DB_ORACLE:
            col = 'SDO_UTIL.TO_WKTGEOMETRY(' + alias + 'geom)'
        elif dbtype in (CxConsts.DB_MYSQL, CxConsts.DB_POSTGRESQL):
            col = 'ST_AsText(' + alias + 'geom)'
        elif dbtype == CxConsts.DB_DM:
            col = 'dmgeo.ST_AsText(' + alias + 'geom)'
        elif dbtype == CxConsts.DB_MSSQL:
            col = alias + 'geom.STAsText()'
        return col

    @staticmethod
    def filter_orderby(orderby: str, tables: CxUnionTables) -> bool:
        """
        联合查询 ORDER BY 校验，防 SQL 注入。

        对应 Java 方法：public static boolean filterOrderby(String orderby, CxUnionTables tables)。

        Args:
            orderby (str): order by 字符串
            tables (CxUnionTables): 联合查询表对象集

        Returns:
            bool: True 表示合法
        """
        arr1 = orderby.split(CxConsts.DEF_SEP)

        for i in range(len(arr1)):
            arr2 = arr1[i].split(' ')

            if len(arr2) < 1 or len(arr2) > 2:
                return False
            if len(arr2) == 2 and arr2[1].lower() != 'asc' and arr2[1].lower() != 'desc':
                return False

            arr3 = re.split(r'\.', arr2[0])
            if len(arr3) == 1:
                tab = tables.get('')
                if tab is None:
                    return False
                if arr3[0].lower() == CxKeys.ID.lower():
                    continue
                if not tables.has_field(tab, arr3[0]):
                    return False
            elif len(arr3) == 2:
                tab = tables.get(arr3[0])
                if tab is None:
                    return False
                if arr3[1].lower() == CxKeys.ID.lower():
                    continue
                if not tables.has_field(tab, arr3[1]):
                    return False
            else:
                return False

        return True

    @staticmethod
    def param_in(value: str) -> str:
        """
        构造 IN() 的参数，在两边增加 ''，强制转换成字符串。

        对应 Java 方法：public static String paramIn(String value)。

        Args:
            value (str): 值

        Returns:
            str: 转换后字符串

        Raises:
            Exception: 值含单引号或空格时抛出
        """
        if "'" in value or ' ' in value:
            raise Exception(CxErrors.ERR_PARAM + CxConsts.MINUS + value)
        return "'" + value.replace(CxConsts.DEF_SEP, "','") + "'"

    @staticmethod
    def replace(
        vals: str,
        sql: str,
        symbol: str,
    ) -> str:
        """
        将 SQL 中指定标识符替换成具体的值。

        对应 Java 方法：public static String replace(String vals, String sql, String symbol)。

        Args:
            vals (str): 值（; 分隔）
            sql (str): SQL
            symbol (str): 要替换的标识符（正则）

        Returns:
            str: 替换后的 SQL 字符串
        """
        if not CxValueUtil.is_empty(vals):
            es = vals.split(CxConsts.SIMICOLON)
            for i in range(len(es)):
                sql = re.sub(symbol, lambda _m, v=es[i]: v, sql, count=1)
        else:
            sql = sql.replace(symbol, '')

        return sql
