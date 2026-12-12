# fmt: off
"""
联合查询表对象集。

对应 Java:
- com.zgis.module.db.bean.CxUnionTable
- com.zgis.module.db.util.CxUnionTables

说明：
- 本类依赖 CxEntity bean 与 ICxEntity / ICxFld 接口，Python 侧以鸭子类型接收
  （DAO 层后续提供 entity_manager / fld_manager）。
- CxUnionTable 在 Java 中位于 db.bean，未在本次目录结构中单列，故定义于此文件。

公开接口（按定义顺序）:
    CxUnionTable: 联合查询表对象。
    CxUnionTables: 联合查询表对象集。
        get: 根据联合查询的表别名取联合表的信息。
        parse_tables: 解析联合查询的表名信息（表名模式）。
        parse_cols: 解析联合查询的列信息。
        get_tabnames: 取联合查询的表名（支持单表）。
        get_colnames: 取查询返回的列信息。
        get_colnames_flds: 取查询返回的列信息（按字段列表）。
        get_geom_col: 取空间数据列。
        get_colnames_geom: 取查询返回的列信息（带空间模板）。
        stat_cols: 联合统计列信息。
        get_col_type: 取某字段的类型（支持单表的列、带别名的列 p.no）。
        has_field: 检查表中是否存在指定字段。
        generate_aliases: 给定义的字段生成别名。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""


# fmt: on
# 忠实移植 Java CxUnionTables，字符串切分比较保留原始魔法值，故豁免对应告警。
# ruff: noqa: PLR2004

from __future__ import annotations  # noqa: I001

import re
from dataclasses import dataclass
from typing import TYPE_CHECKING

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.constant.cx_errors import CxErrors
from module_zgis_data.constant.cx_keys import CxKeys
from module_zgis_data.utils.cx_regex import CxRegex
from module_zgis_data.utils.cx_value_util import CxValueUtil
from module_zgis_data.utils.sql_util import SqlUtil


if TYPE_CHECKING:
    from module_zgis_data.entity.do.config_do import CxEntity, CxFld


@dataclass
class CxUnionTable:
    """
    联合查询表对象。

    对应 Java: com.zgis.module.db.bean.CxUnionTable。
    """

    alias: str | None = None
    tabname: str | None = None
    entity: CxEntity | None = None
    flds: list[CxFld] | None = None


class CxUnionTables:
    """
    联合查询表对象集。

    对应 Java: com.zgis.module.db.util.CxUnionTables。
    """

    def __init__(
        self,
        main_entity: CxEntity,
        entity_manager: object,
        fld_manager: object,
    ) -> None:
        """
        初始化。

        对应 Java 构造器：public CxUnionTables(CxEntity mainEntity, ICxEntity entityManager, ICxFld fldManager)。

        Args:
            main_entity (CxEntity): 主实体
            entity_manager (object): 实体管理对象（鸭子类型，需 query_entity）
            fld_manager (object): 字段管理对象（鸭子类型，需 query_fld_list）

        Returns:
            None: None
        """
        self.main_entity = main_entity
        self.entity_manager = entity_manager
        self.fld_manager = fld_manager

        self.list_tabs: list[CxUnionTable] | None = None
        self.map_tabs: dict[str, CxUnionTable] | None = None
        # 存储每个表的字段列表
        self.table_fld_map: dict[str, list[CxFld]] = {}

    def get(self, alias: str) -> CxUnionTable | None:
        """
        根据联合查询的表别名取联合表的信息。

        对应 Java 方法：public CxUnionTable get(String alias)。

        Args:
            alias (str): 别名

        Returns:
            CxUnionTable | None: 联合查询表对象
        """
        return self.map_tabs.get(alias)  # type: ignore[union-attr]

    def parse_tables(self, str_tables: str) -> None:
        """
        解析联合查询的表名信息（表名模式）。

        对应 Java 方法：public void parseTables(String strTables)。

        Args:
            str_tables (str): 表名信息（支持单表）

        Returns:
            None: None

        Raises:
            Exception: 未满足当前函数显式校验的约束时抛出。
        """
        # a;b:table2;c:table3
        arr_tab = str_tables.split(CxConsts.SIMICOLON)
        num = len(arr_tab)

        self.list_tabs = []
        self.map_tabs = {}

        for i in range(num):
            obj = CxUnionTable()
            arr_str1 = arr_tab[i].split(CxConsts.COLON)
            num0 = len(arr_str1)
            # 主表
            if i == 0:
                obj.alias = arr_str1[0]
                obj.tabname = self.main_entity.name
                obj.entity = self.main_entity
                flds = self.fld_manager.query_fld_list(self.main_entity.name)  # type: ignore[attr-defined]
                self.table_fld_map[obj.alias] = flds
            # 子表
            elif num0 == 2:
                entity = self.entity_manager.query_entity(arr_str1[1])  # type: ignore[attr-defined]

                if CxValueUtil.is_empty(entity):
                    raise Exception(CxErrors.ERR_TABLE + CxConsts.MINUS + arr_str1[1])

                flds = self.fld_manager.query_fld_list(entity.name)  # type: ignore[attr-defined]
                obj.alias = arr_str1[0]
                obj.tabname = entity.name
                obj.entity = entity
                self.table_fld_map[obj.alias] = flds
            else:
                raise Exception(CxErrors.ERR_TABLE + CxConsts.MINUS + arr_tab[i])

            self.list_tabs.append(obj)
            self.map_tabs[obj.alias] = obj  # type: ignore[index]

    def parse_cols(self, str_cols: str) -> None:
        """
        解析联合查询的列信息。

        对应 Java 方法：public void parseCols(String strCols)。

        Args:
            str_cols (str): 列信息如：a:*;b:flda,fldb

        Returns:
            None: None

        Raises:
            Exception: 未满足当前函数显式校验的约束时抛出。
        """
        # *                     单表查询取全部列
        arr_colinf = str_cols.split(CxConsts.SIMICOLON)
        num = len(arr_colinf)

        for i in range(num):
            arr_str1 = arr_colinf[i].split(CxConsts.COLON)

            if len(arr_str1) == 1:
                # 根据别名找到匹配的表
                obj = self.map_tabs.get('')  # type: ignore[union-attr]
                if obj is None:
                    raise Exception(CxErrors.ERR_TABLE + CxConsts.MINUS + arr_colinf[i])

                all_flds = self.table_fld_map.get(obj.alias)  # type: ignore[arg-type]
                if len(arr_str1[0]) == 0 or arr_str1[0] == CxConsts.COLS_ALL:
                    obj.flds = all_flds
                else:
                    obj.flds = SqlUtil.get_part_fields1(arr_str1[0], all_flds)  # type: ignore[arg-type]
            elif len(arr_str1) == 2:
                # 根据别名找到匹配的表
                obj = self.map_tabs.get(arr_str1[0])  # type: ignore[union-attr]
                if obj is None:
                    raise Exception(CxErrors.ERR_TABLE + CxConsts.MINUS + arr_colinf[i])

                all_flds = self.table_fld_map.get(obj.alias)  # type: ignore[arg-type]
                if len(arr_str1[1]) == 0 or arr_str1[1] == CxConsts.COLS_ALL:
                    obj.flds = all_flds
                else:
                    obj.flds = SqlUtil.get_part_fields1(arr_str1[1], all_flds)  # type: ignore[arg-type]

    def get_tabnames(self) -> str:
        """
        取联合查询的表名（支持单表）。

        对应 Java 方法：public String getTabnames()。

        Returns:
            str: 表名串
        """
        ret = ''
        num = len(self.list_tabs)  # type: ignore[arg-type]

        for i in range(num):
            obj = self.list_tabs[i]  # type: ignore[index]
            no_alias = obj.alias == ''
            ret += (  # type: ignore[operator]
                (('') if len(ret) == 0 else (',')) + obj.tabname + (('') if no_alias else (' ') + obj.alias)
            )

        return ret

    def get_colnames(
        self,
        db_id: str,
        b_geo_col: bool,
    ) -> str:
        """
        取查询返回的列信息。

        对应 Java 方法：public String getColnames(String databaseId, boolean bGeoCol)。

        Args:
            db_id (str): 数据库 ID
            b_geo_col (bool): 是否返回空间字段

        Returns:
            str: 列信息
        """
        ret = ''
        num = len(self.list_tabs)  # type: ignore[arg-type]

        for i in range(num):
            obj = self.list_tabs[i]  # type: ignore[index]
            no_alias = obj.alias == ''

            if i == 0:
                ret = ('' if no_alias else obj.alias + CxConsts.DOT) + CxKeys.ID  # type: ignore[operator]

            if obj.flds is None:
                continue

            for j in range(len(obj.flds)):
                fld = obj.flds[j]
                if fld.colname == CxKeys.GEOM:
                    if b_geo_col:
                        ret += (
                            ','
                            + self.get_geom_col('' if no_alias else obj.alias + CxConsts.DOT, db_id)
                            + ' '
                            + CxKeys.GEOM
                        )  # type: ignore[operator]
                else:
                    alias_pre = '' if no_alias else obj.alias + CxConsts.DOT  # type: ignore[operator]
                    ret += ',' + alias_pre + fld.colname + (' ' + fld.alias if fld.alias is not None else '')

        # 如果联合查询的表大于 2 个，有相同字段则生成别名
        if num >= 2:
            ret = self.generate_aliases(ret)
        return ret

    def get_colnames_flds(
        self,
        flds: list[CxFld],
        db_id: str,
        b_geo: bool,
    ) -> str:
        """
        取查询返回的列信息（按字段列表）。

        对应 Java 方法：public String getColnames(List<CxFld> flds, String databaseId, boolean bGeoCol)。

        Args:
            flds (list[CxFld]): 字段列表
            db_id (str): 数据库 ID
            b_geo (bool): 是否返回空间字段

        Returns:
            str: 列信息
        """
        ret = ''

        for i in range(len(flds)):
            if i == 0:
                ret = CxKeys.ID

            fld = flds[i]
            if fld.colname == CxKeys.GEOM:
                if b_geo:
                    ret += ',' + self.get_geom_col('', db_id) + ' ' + CxKeys.GEOM  # type: ignore[operator]
            else:
                ret += ',' + fld.colname + (' ' + fld.alias if fld.alias is not None else '')

        return ret

    def get_geom_col(
        self,
        alias: str,
        db_id: str,
    ) -> str | None:
        """
        取空间数据列。

        对应 Java 方法：public String getGeomCol(String alias, String databaseId)。

        Args:
            alias (str): 表别名
            db_id (str): 数据库 ID

        Returns:
            str | None: 列信息
        """
        col = None
        if db_id == CxConsts.ORACLE:
            col = 'DZ_WKT_MAIN.SDO2WKT(' + alias + 'geom)'
        elif db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL):
            col = 'ST_AsText(' + alias + 'geom)'
        elif db_id == CxConsts.DM8:
            col = 'dmgeo.ST_AsText(' + alias + 'geom)'
        elif db_id == CxConsts.SQLSERVER:
            col = alias + 'geom.STAsText()'
        return col

    def get_colnames_geom(
        self,
        b_geo_col: bool,
        geom_tmpl: str,
    ) -> str:
        """
        取查询返回的列信息（带空间模板）。

        对应 Java 方法：public String getColnames(boolean bGeoCol, String geomTmpl)。

        Args:
            b_geo_col (bool): 是否返回空间字段
            geom_tmpl (str): 空间数据模板

        Returns:
            str: 列信息
        """
        ret = ''
        num = len(self.list_tabs)  # type: ignore[arg-type]

        for i in range(num):
            obj = self.list_tabs[i]  # type: ignore[index]
            no_alias = obj.alias == ''

            if i == 0:
                ret = ('' if no_alias else obj.alias + CxConsts.DOT) + CxKeys.ID  # type: ignore[operator]

            if obj.flds is None:
                continue

            for j in range(len(obj.flds)):
                fld = obj.flds[j]
                ret += ',' + ('' if no_alias else obj.alias + CxConsts.DOT) + fld.colname  # type: ignore[operator]

        if b_geo_col:
            obj = self.list_tabs[0]  # type: ignore[index]
            flds = self.table_fld_map.get(obj.alias)  # type: ignore[arg-type]
            if flds is not None and len(flds) > 0:
                ret += ',' + re.sub(r'\{alias\}', lambda _m, a=obj.alias: a, geom_tmpl)  # type: ignore[arg-type]

        return ret

    def stat_cols(
        self,
        cols: str,
        sep: str,
    ) -> str:
        """
        联合统计列信息。

        对应 Java 方法：public String statCols(String cols, String sep)。

        Args:
            cols (str): 列描述（如: count(*) as total,max(a) as max）
            sep (str): 分隔符

        Returns:
            str: 列信息（如: COUNT(*) total,max(a) max）

        Raises:
            Exception: 未满足当前函数显式校验的约束时抛出。
        """
        ret = ''
        arr_cols = cols.split(sep)
        found = 0

        for i in range(len(arr_cols)):
            arr_col1 = arr_cols[i].split(' as ')
            col = arr_col1[0]
            alias = arr_col1[1] if len(arr_col1) == 2 else None
            found = 0

            if (' ' in col) or ('=' in col):
                raise Exception(CxErrors.ERR_COL + CxConsts.MINUS + col)

            # 验证格式: count(*), count(fld), count(a.fld)
            match = CxRegex.REF_STAT_PTN.search(col)
            if match:
                str_ = match.group()
                colname = str_[1 : len(str_) - 1]

                if colname == CxConsts.COLS_ALL:
                    found = 1
                else:
                    # 判断是不是存在 a.fld 格式
                    arr_col2 = re.split(r'\.', colname)

                    if len(arr_col2) == 2:
                        tab = self.get(arr_col2[0])
                        str_ = arr_col2[1]
                    else:
                        tab = self.get('')
                        str_ = colname

                    flds = self.table_fld_map.get(tab.alias)  # type: ignore[union-attr,arg-type]
                    for j in range(len(flds)):  # type: ignore[arg-type]
                        fld = flds[j]  # type: ignore[index]
                        if fld.colname == str_:
                            found = 1
                            break
            else:
                raise Exception(CxErrors.ERR_COL + CxConsts.MINUS + col)

            if found == 0:
                raise Exception(CxErrors.ERR_COL + CxConsts.MINUS + col)

            ret += col + (' ' + alias if alias is not None and len(alias) > 0 else '')

        return ret

    def get_col_type(self, colname: str) -> int:
        """
        取某字段的类型（支持单表的列、带别名的列 p.no）。

        对应 Java 方法：public int getColType(String colname)。

        Args:
            colname (str): 列名

        Returns:
            int: 字段类型

        Raises:
            Exception: 未满足当前函数显式校验的约束时抛出。
        """
        name = colname

        arr_col = re.split(r'\.', name)
        if len(arr_col) == 2:
            table = self.map_tabs.get(arr_col[0])  # type: ignore[union-attr]
            name = arr_col[1]
        else:
            table = self.map_tabs.get('')  # type: ignore[union-attr]

        flds = self.table_fld_map.get(table.alias)  # type: ignore[union-attr,arg-type]
        fld = None
        if flds is not None:
            for f in flds:
                if f.colname == name:
                    fld = f
                    break

        if fld is None:
            if name.lower() == CxKeys.ID.lower():
                return CxConsts.DATA_LONG
            raise Exception(CxErrors.ERR_COL + CxConsts.MINUS + colname)

        return fld.get_type()

    def has_field(
        self,
        table: CxUnionTable,
        field_name: str,
    ) -> bool:
        """
        检查表中是否存在指定字段。

        对应 Java 方法：public boolean hasField(CxUnionTable table, String fieldName)。

        Args:
            table (CxUnionTable): 表对象
            field_name (str): 字段名

        Returns:
            bool: 是否存在
        """
        flds = self.table_fld_map.get(table.alias)  # type: ignore[arg-type]
        if flds is None:
            return False

        return any(fld.colname == field_name for fld in flds)

    def generate_aliases(self, col: str) -> str:
        """
        给定义的字段生成别名。

        对应 Java 方法：public String generateAliases(String col)。

        Args:
            col (str): 如 aa.id,aa.bz,bb.id,bb.bz

        Returns:
            str: 带别名的列串
        """
        # 正则表达式匹配字段名，包括表别名和字段名
        pattern = re.compile(r'\b([a-zA-Z0-9_]+)\.(\w+)\b')

        # 用于存储字段名及其别名
        field_count: dict[str, int] = {}

        def _repl(match: re.Match) -> str:
            table_name = match.group(1)
            field_name = match.group(2)

            unique_field_name = field_name

            count = field_count.get(unique_field_name, 0)
            field_count[unique_field_name] = count + 1

            if count > 0:
                alias = field_name + '_' + table_name
                return table_name + '.' + field_name + ' AS ' + alias
            return table_name + '.' + field_name

        return pattern.sub(_repl, col)
