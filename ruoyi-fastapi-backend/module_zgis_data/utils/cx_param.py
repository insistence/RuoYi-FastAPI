# fmt: off
"""
参数处理工具类。

对应 Java: com.zgis.module.db.util.CxParam。

说明：
- Java 中的 JsonNode params 在 Python 中等价于 dict（请求体）。
- Java 存在大量同名重载（paramsObj、getStr、getInt、getId），Python 无重载，
  故为每个重载分配了不同的 snake_case 名称，并在 docstring 中标注原始 Java 签名。
- 空间相关方法（get_spatial_query / get_geom_*_params）依赖 CxGeom bean，
  该 bean 属于后续波次，故以惰性导入方式引用。

公开接口（按定义顺序）:
    CxParam: 参数处理工具类。
        get_str: 取请求参数里面某个参数的值。
        get_str_def: 取请求参数里面某个参数的值（带默认值）。
        get_string: 从参数里面读取 String。
        get_int: 从参数里面读取 Int。
        get_int_map: 从参数里面读取 Int。
        get_id_map: 从参数里面读取 Id（Map 版）。
        get_id: 从参数里面读取 Id（JsonNode 版）。
        get_table: 从实体获取表名。
        get_spatial_query: 获取空间查询语句。
        get_geom_params: 获取 WKT 坐标串。
        get_geom_sql_params: 获取 WKT 的 SQL 坐标串。
        get_geom_array_params: 获取 WKT 坐标串集合。
        get_geom_sql_array_params: 获取 WKT 坐标串 SQL 集合。
        get_obj_type: 参数类型转换。
        params_obj_map_int: 参数转数据库绑定对象（int 类型码）。
        params_obj_map_str: 参数转数据库绑定对象（字符串类型码）。
        params_obj_pro_list: 参数转数据库绑定对象（CxPro 列表）。
        params_obj_flds_json: 参数转数据库绑定对象（按字段列表 + JsonNode）。
        params_obj_flds_map: 参数转数据库绑定对象（按字段列表 + Map<String, String>）。
        params_obj_flds_cols_json: 参数转数据库绑定对象（根据 cols 绑定一条数据）。
        params_obj_list_flds_cols_json: 参数转数据库绑定对象（根据 cols 绑定多条数据）。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""


# fmt: on
# 忠实移植 Java CxParam，分支数与列表构造均与原始实现一致，故豁免对应告警。
# ruff: noqa: PLR0912, PERF401

from __future__ import annotations

import json
from decimal import Decimal

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.constant.cx_keys import CxKeys
from module_zgis_data.entity.do.config_do import CxFld, CxPro


def _new_geom(
    db_id: str,
    srid: int,
    coor: str,
) -> object:
    """
    惰性构造 CxGeom 对象（bean 由后续波次提供）。

    Args:
        db_id (str): 数据库类型
        srid (int): 投影代号
        coor (str): 坐标串

    Returns:
        object: CxGeom 实例
    """
    from module_zgis_data.entity.do.cx_geom import CxGeom  # noqa: PLC0415

    return CxGeom(db_id, srid, coor)


class CxParam:
    """参数处理工具类。"""

    @staticmethod
    def _as_text(value: object) -> str:
        """
        模拟 Jackson JsonNode.asText()。

        Args:
            value (object): 取值

        Returns:
            str: 文本值
        """
        if value is None:
            return 'null'
        if isinstance(value, str):
            return value
        if isinstance(value, bool):
            return 'true' if value else 'false'
        if isinstance(value, (int, float)):
            return str(value)
        return ''

    @staticmethod
    def _as_int(value: object) -> int:
        """
        模拟 Jackson JsonNode.asInt()（非数字返回 0）。

        Args:
            value (object): 取值

        Returns:
            int: 整数值
        """
        if isinstance(value, bool):
            return 1 if value else 0
        if isinstance(value, int):
            return value
        if isinstance(value, float):
            return int(value)
        if isinstance(value, str):
            try:
                return int(value)
            except ValueError:
                return 0
        return 0

    @staticmethod
    def _to_json_str(value: object) -> str:
        """
        模拟 Jackson JsonNode.toString()。

        Args:
            value (object): 取值

        Returns:
            str: JSON 字符串
        """
        return json.dumps(value, ensure_ascii=False)

    @staticmethod
    def _conv_by_disptype(value: str, disptype: int) -> object | None:
        """
        按 disptype 将字符串值转换为绑定对象（对应 Java paramsObj 内的 switch）。

        Args:
            value (str): 字符串值（非空）
            disptype (int): 显示类型

        Returns:
            object | None: 绑定对象
        """
        if disptype == CxConsts.DATA_LONG:
            return int(value)
        if disptype == CxConsts.DATA_DOUBLE:
            return float(value)
        if disptype == CxConsts.DATA_STRING:
            return value
        if disptype in (CxConsts.DATA_DATE, CxConsts.DATA_DATETIME):
            return None
        return None

    @staticmethod
    def get_str(params: dict, key: str) -> str | None:
        """
        取请求参数里面某个参数的值。

        对应 Java 方法：public static String getStr(JsonNode params, String key)。

        Args:
            params (dict): 所有请求参数
            key (str): Key

        Returns:
            str | None: 参数值
        """
        if key not in params:
            return None
        value = CxParam._as_text(params.get(key))
        if value.lower() == CxConsts.NULL_VAL:
            return None
        return value

    @staticmethod
    def get_str_def(
        params: dict,
        key: str,
        def_val: str,
    ) -> str | None:
        """
        取请求参数里面某个参数的值（带默认值）。

        对应 Java 方法：public static String getStr(JsonNode params, String key, String defVal)。

        Args:
            params (dict): 所有请求参数
            key (str): Key
            def_val (str): 默认值

        Returns:
            str | None: 参数值
        """
        if key not in params:
            return def_val
        value = CxParam._as_text(params.get(key))
        if value.lower() == CxConsts.NULL_VAL:
            return def_val
        return value

    @staticmethod
    def get_string(
        params: dict,
        key: str,
        defval: str,
    ) -> str:
        """
        从参数里面读取 String。

        对应 Java 方法：public static String getString(Map<String, Object> params, String key, String defval)。

        Args:
            params (dict): 所有请求参数
            key (str): key
            defval (str): 默认值

        Returns:
            str: 字符串值
        """
        value = params.get(key)
        if value is not None:
            return f'{value}'
        return defval

    @staticmethod
    def get_int(
        params: dict,
        key: str,
        def_val: int,
    ) -> int:
        """
        从参数里面读取 Int。

        对应 Java 方法：public static int getInt(JsonNode params, String key, int defVal)。

        Args:
            params (dict): 所有请求参数
            key (str): Key
            def_val (int): 默认值

        Returns:
            int: int
        """
        if key not in params:
            return def_val
        value = CxParam._as_text(params.get(key))
        if value.lower() == CxConsts.NULL_VAL:
            return def_val
        if len(value) == 0:
            return def_val
        return int(value)

    @staticmethod
    def get_int_map(
        params: dict,
        key: str,
        default: int,
    ) -> int:
        """
        从参数里面读取 Int。

        对应 Java 方法：public static int getInt(Map<String, Object> params, String key, int defval)。

        Args:
            params (dict): 所有请求参数
            key (str): Key
            default (int): 默认值

        Returns:
            int: int 值
        """
        value = params.get(key)
        if isinstance(value, int) and not isinstance(value, bool):
            return int(f'{value}')
        if isinstance(value, Decimal):
            return int(value)
        return default

    @staticmethod
    def get_id_map(values: dict) -> int:
        """
        从参数里面读取 Id（Map 版）。

        对应 Java 方法：public static int getId(Map<String, Object> values)。

        Args:
            values (dict): 所有请求参数

        Returns:
            int: Id
        """
        return int(CxParam._as_text(values[CxKeys.ID])) if CxKeys.ID in values else 0

    @staticmethod
    def get_id(params: dict) -> int:
        """
        从参数里面读取 Id（JsonNode 版）。

        对应 Java 方法：public static int getId(JsonNode params)。

        Args:
            params (dict): 所有请求参数

        Returns:
            int: Id
        """
        return CxParam._as_int(params[CxKeys.ID]) if CxKeys.ID in params else 0

    @staticmethod
    def get_table(entity: object) -> str | None:
        """
        从实体获取表名。

        对应 Java 方法：public static String getTable(CxEntity entity)。

        Args:
            entity (object): 实体对象（鸭子类型，需有 name 属性）

        Returns:
            str | None: 表名
        """
        return entity.name  # type: ignore[attr-defined]

    @staticmethod
    def get_spatial_query(
        db_id: str,
        srid: int,
        params: dict,
    ) -> str | None:
        """
        获取空间查询语句。

        对应 Java 方法：public static String getSpatialQuery(String dbId, int srid, JsonNode params)。

        Args:
            db_id (str): 数据库类型
            srid (int): 投影代号
            params (dict): 请求参数

        Returns:
            str | None: 空间查询语句
        """
        coor = CxParam._to_json_str(params.get(CxKeys.GEOM)) if CxKeys.GEOM in params else None
        r = CxParam._as_text(params.get(CxKeys.R)) if CxKeys.R in params else None

        if coor is not None and len(coor) > 0:
            g = _new_geom(db_id, srid, coor)

            if r is not None and r != CxConsts.V0 and len(r) > 0:
                return g.get_buffer_query(g.get_buffer_geom(float(r)), float(r))  # type: ignore[attr-defined]
            return g.get_range_query(g.get_geom())  # type: ignore[attr-defined]
        return None

    @staticmethod
    def get_geom_params(
        params: dict,
        db_id: str,
        srid: int,
    ) -> None:
        """
        获取 WKT 坐标串。

        对应 Java 方法：public static void getGeomParams(JsonNode params, String dbId, int srid)。

        Args:
            params (dict): 请求参数
            db_id (str): 数据库类型
            srid (int): 投影代号

        Returns:
            None: None
        """
        coor = CxParam._to_json_str(params.get(CxKeys.GEOM)) if CxKeys.GEOM in params else None

        if coor is not None and len(coor) > 0:
            g = _new_geom(db_id, srid, coor)
            params[CxKeys.GEOM] = g.get_wkt()  # type: ignore[attr-defined]

    @staticmethod
    def get_geom_sql_params(
        params: dict,
        db_id: str,
        srid: int,
    ) -> None:
        """
        获取 WKT 的 SQL 坐标串。

        对应 Java 方法：public static void getGeomSqlParams(JsonNode params, String dbId, int srid)。

        Args:
            params (dict): 请求参数
            db_id (str): 数据库类型
            srid (int): 投影代号

        Returns:
            None: None
        """
        coor = CxParam._to_json_str(params.get(CxKeys.GEOM)) if CxKeys.GEOM in params else None

        if coor is not None and len(coor) > 0:
            g = _new_geom(db_id, srid, coor)
            params[CxKeys.GEOM] = g.get_geom()  # type: ignore[attr-defined]

    @staticmethod
    def get_geom_array_params(
        params: dict,
        db_id: str,
        srid: int,
    ) -> None:
        """
        获取 WKT 坐标串集合。

        对应 Java 方法：public static void getGeomArrayParams(JsonNode params, String dbId, int srid)。

        Args:
            params (dict): 请求参数
            db_id (str): 数据库类型
            srid (int): 投影代号

        Returns:
            None: None
        """
        ja = params.get(CxKeys.GEOM) if CxKeys.GEOM in params else None

        if ja is not None:
            il = len(ja)
            wkts = ''
            for i in range(il):
                coor = CxParam._to_json_str(ja[i])

                if coor is not None and len(coor) > 0:
                    g = _new_geom(db_id, srid, coor)
                    if i == 0:
                        wkts = g.get_wkt()  # type: ignore[attr-defined]
                    else:
                        wkts += ',' + g.get_wkt()  # type: ignore[attr-defined]

            params[CxKeys.GEOM] = wkts

    @staticmethod
    def get_geom_sql_array_params(
        params: dict,
        db_id: str,
        srid: int,
    ) -> None:
        """
        获取 WKT 坐标串 SQL 集合。

        对应 Java 方法：public static void getGeomSqlArrayParams(JsonNode params, String dbId, int srid)。

        Args:
            params (dict): 请求参数
            db_id (str): 数据库类型
            srid (int): 投影代号

        Returns:
            None: None
        """
        ja = params.get(CxKeys.GEOM) if CxKeys.GEOM in params else None

        if ja is not None:
            il = len(ja)
            wkts = ''
            for i in range(il):
                coor = CxParam._to_json_str(ja[i])

                if coor is not None and len(coor) > 0:
                    g = _new_geom(db_id, srid, coor)
                    if i == 0:
                        wkts = g.get_geom()  # type: ignore[attr-defined]
                    else:
                        wkts += ',' + g.get_geom()  # type: ignore[attr-defined]

            params[CxKeys.GEOM] = wkts

    @staticmethod
    def get_obj_type(type_: str) -> int:
        """
        参数类型转换。

        对应 Java 方法：public static int getObjType(String type)。

        Args:
            type_ (str): 参数类型

        Returns:
            int: int
        """
        if type_ in ('i', 'long'):
            return CxConsts.DATA_LONG
        if type_ in ('r', 'double'):
            return CxConsts.DATA_DOUBLE
        if type_ in ('s', 'string'):
            return CxConsts.DATA_STRING
        if type_ in ('d', 'date'):
            return CxConsts.DATA_DATE
        if type_ in ('t', 'datetime'):
            return CxConsts.DATA_DATETIME
        return 0

    @staticmethod
    def params_obj_map_int(
        objects: dict,
        key: str,
        type_: int,
        value: str,
    ) -> None:
        """
        参数转数据库绑定对象（int 类型码）。

        对应 Java 方法：public static void paramsObj(Map<String, Object> objects, String key, int type, String value)。

        Args:
            objects (dict): 存放对象
            key (str): key 值
            type_ (int): 参数类型
            value (str): 值

        Returns:
            None: None
        """
        obj = None
        if value is not None and len(value) != 0:
            if type_ == CxConsts.DATA_LONG:
                obj = int(value)
            elif type_ == CxConsts.DATA_DOUBLE:
                obj = float(value)
            elif type_ == CxConsts.DATA_STRING:
                obj = value
        objects[key] = obj

    @staticmethod
    def params_obj_map_str(
        objects: dict,
        key: str,
        type_: str,
        value: str,
    ) -> None:
        """
        参数转数据库绑定对象（字符串类型码）。

        对应 Java 方法：public static void paramsObj(Map<String, Object> objects, String key, String type, String
            value)。

        Args:
            objects (dict): 存放对象
            key (str): key 值
            type_ (str): 参数类型
            value (str): 值

        Returns:
            None: None
        """
        obj = None
        if value is not None and len(value) != 0:
            if type_ in ('i', 'long'):
                obj = int(value)
            elif type_ in ('r', 'double'):
                obj = float(value)
            elif type_ in ('s', 'string'):
                obj = value
        objects[key] = obj

    @staticmethod
    def params_obj_pro_list(
        objects: list[CxPro],
        para_num: int,
        types: list[str],
        values: list[str],
    ) -> None:
        """
        参数转数据库绑定对象（CxPro 列表）。

        对应 Java 方法：public static void paramsObj(List<CxPro> objects, int paraNum, String[] types, String[]
            values)。

        Args:
            objects (list[CxPro]): 存放对象
            para_num (int): 参数个数
            types (list[str]): 参数类型数组
            values (list[str]): 值数组

        Returns:
            None: None
        """
        for i in range(para_num):
            obj = CxPro()
            value = values[i]
            if value is not None and len(value) != 0:
                t = types[i]
                if t in ('i', 'long'):
                    obj.jdbc_type = 'INTEGER'
                    obj.value = int(value)
                elif t in ('r', 'double'):
                    obj.jdbc_type = 'DOUBLE'
                    obj.value = float(value)
                elif t in ('s', 'string'):
                    obj.jdbc_type = 'VARCHAR'
                    obj.value = value
                elif t in ('d', 'date'):
                    obj.jdbc_type = 'DATE'
                elif t in ('t', 'datetime'):
                    obj.jdbc_type = 'TIMESTAMP'
            objects.append(obj)

    @staticmethod
    def params_obj_flds_json(
        objects: dict,
        flds: list[CxFld],
        params: dict,
    ) -> None:
        """
        参数转数据库绑定对象（按字段列表 + JsonNode）。

        对应 Java 方法：public static void paramsObj(Map<String, Object> objects, List<CxFld> flds, JsonNode params)。
        忠实保留 Java 的 switch (3) 怪癖（恒为 DATA_STRING，即直接取值）。

        Args:
            objects (dict): 存放对象
            flds (list[CxFld]): 字段列表
            params (dict): 请求参数

        Returns:
            None: None
        """
        for i in range(len(flds)):
            fld = flds[i]
            if fld.colname not in params:
                continue
            value = CxParam._as_text(params.get(fld.colname))
            obj = None
            if value is not None and len(value) != 0:
                # 对应 Java switch(3)：恒命中 DATA_STRING，obj = value
                obj = value
            objects[fld.colname] = obj

    @staticmethod
    def params_obj_flds_map(
        objects: dict,
        flds: list[CxFld],
        params: dict[str, str],
    ) -> None:
        """
        参数转数据库绑定对象（按字段列表 + Map<String, String>）。

        对应 Java 方法：public static void paramsObj(Map<String, Object> objects, List<CxFld> flds, Map<String, String>
        params)。

        Args:
            objects (dict): 存放对象
            flds (list[CxFld]): 字段列表
            params (dict[str, str]): 请求参数

        Returns:
            None: None
        """
        for i in range(len(flds)):
            fld = flds[i]
            if fld.colname not in params:
                continue
            value = params.get(fld.colname)
            obj = None
            if value is not None and len(value) != 0:
                obj = CxParam._conv_by_disptype(value, fld.disptype)  # type: ignore[arg-type]
            objects[fld.colname] = obj

    @staticmethod
    def params_obj_flds_cols_json(
        objects: dict,
        flds: list[CxFld],
        cols: str,
        params: dict,
    ) -> None:
        """
        参数转数据库绑定对象（根据 cols 绑定一条数据）。

        对应 Java 方法：public static void paramsObj(Map<String, Object> objects, List<CxFld> flds, String cols,
            JsonNode
        params)。

        Args:
            objects (dict): 存放对象
            flds (list[CxFld]): 字段列表
            cols (str): 字段列表（,号分隔）
            params (dict): 请求参数

        Returns:
            None: None

        Raises:
            Exception: 未满足当前函数显式校验的约束时抛出。
        """
        if cols is not None and len(cols) > 0:
            arr_cols = cols.split(CxConsts.DEF_SEP)
            num = len(arr_cols)
            for i in range(num):
                fld = None
                for f in flds:
                    if f.colname == arr_cols[i]:
                        fld = f
                        break
                if fld is None:
                    raise Exception(arr_cols[i] + " column is't exist!")
                if fld.colname not in params:
                    continue
                value = CxParam._as_text(params.get(fld.colname))
                obj = None
                if value is not None and len(value) != 0:
                    obj = CxParam._conv_by_disptype(value, fld.disptype)  # type: ignore[arg-type]
                objects[fld.colname] = obj
        else:
            num = len(flds)
            for i in range(num):
                fld = flds[i]
                if fld.colname not in params:
                    continue
                value = CxParam._as_text(params.get(fld.colname))
                obj = None
                if value is not None and len(value) != 0:
                    obj = CxParam._conv_by_disptype(value, fld.disptype)  # type: ignore[arg-type]
                objects[fld.colname] = obj

    @staticmethod
    def params_obj_list_flds_cols_json(
        objects: list[dict],
        flds: list[CxFld],
        cols: str,
        params: dict,
    ) -> None:
        """
        参数转数据库绑定对象（根据 cols 绑定多条数据）。

        对应 Java 方法：public static void paramsObj(List<Map<String, Object>> objects, List<CxFld> flds, String cols,
        JsonNode params)。

        Args:
            objects (list[dict]): 存放对象
            flds (list[CxFld]): 字段列表
            cols (str): 字段列表（,号分隔）
            params (dict): 请求参数

        Returns:
            None: None

        Raises:
            Exception: 未满足当前函数显式校验的约束时抛出。
        """
        sep = CxParam.get_str(params, CxKeys.SEPARATOR)
        rcd_num = CxParam.get_int(params, CxKeys._RCDNUM, 0)

        # 先把对象都分配好
        for _i in range(rcd_num):
            objects.append({})

        if sep is None or len(sep) == 0:
            sep = CxConsts.DEF_SEP

        if cols is not None and len(cols) > 0:
            arr_cols = cols.split(CxConsts.DEF_SEP)
            num = len(arr_cols)
            for i in range(num):
                fld = None
                for f in flds:
                    if f.colname == arr_cols[i]:
                        fld = f
                        break
                if fld is None:
                    raise Exception(arr_cols[i] + " column is't exist!")
                if fld.colname not in params:
                    continue
                value = CxParam._as_text(params.get(fld.colname))
                arr_val = value.split(sep)
                for j in range(rcd_num):
                    map_ = objects[j]
                    value = arr_val[j]
                    if value is not None and (len(value) == 0 or value.lower() == CxConsts.NULL_VAL):
                        value = None
                    obj = None
                    if value is not None and len(value) != 0:
                        obj = CxParam._conv_by_disptype(value, fld.disptype)  # type: ignore[arg-type]
                    map_[fld.colname] = obj
        else:
            num = len(flds)
            for i in range(num):
                fld = flds[i]
                if fld.colname not in params:
                    continue
                value = CxParam._as_text(params.get(fld.colname))
                arr_val = value.split(sep)
                for j in range(rcd_num):
                    map_ = objects[j]
                    value = arr_val[j]
                    if value is not None and (len(value) == 0 or value.lower() == CxConsts.NULL_VAL):
                        value = None
                    obj = None
                    if value is not None and len(value) != 0:
                        obj = CxParam._conv_by_disptype(value, fld.disptype)  # type: ignore[arg-type]
                    map_[fld.colname] = obj
