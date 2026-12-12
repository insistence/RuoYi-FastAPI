"""
Map 工具类。

对应 Java: com.zgis.module.bas.util.CxMapUtil。

说明：本移植仅包含表缓存初始化所需的方法（``get_type`` / ``get_type_val`` /
``to_data_cols_types``）；Java 中的 ``mapToStr`` / ``formatMap`` 暂未移植。

公开接口（按定义顺序）:
    CxMapUtil: Map 工具类。
        get_type: 从字段 Map 获取字段类型常量值。
        get_type_val: 从字段 Map 获取字段类型值字符串。
        to_data_cols_types: 将数据列表转换为「data / cols / types」结构。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from __future__ import annotations

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.constant.cx_keys import CxKeys
from module_zgis_data.utils.cx_value_util import CxValueUtil


class CxMapUtil:
    """Map 工具类。"""

    @staticmethod
    def get_type(fld_map: dict) -> int:
        """
        从字段 Map 获取字段类型常量值。

        对应 Java 方法：public static int getType(Map<String, Object> fldMap)。

        Args:
            fld_map (dict): 字段 Map（含 isnum / disptype）

        Returns:
            int: 类型常量值（CxConsts.DATA_LONG / DATA_DOUBLE / DATA_DATE / DATA_DATETIME / DATA_STRING）
        """
        isnum = fld_map.get('isnum')
        disptype = fld_map.get('disptype')
        isnum = 0 if isnum is None else int(isnum)
        disptype = 0 if disptype is None else int(disptype)

        if isnum == 1:
            return CxConsts.DATA_LONG
        if isnum != 0:
            return CxConsts.DATA_DOUBLE
        if disptype == CxConsts.DISP_DATE:
            return CxConsts.DATA_DATE
        if disptype == CxConsts.DISP_TIMESTAMP:
            return CxConsts.DATA_DATETIME
        return CxConsts.DATA_STRING

    @staticmethod
    def get_type_val(fld_map: dict) -> str:
        """
        从字段 Map 获取字段类型值字符串。

        对应 Java 方法：public static String getTypeVal(Map<String, Object> fldMap)。

        Args:
            fld_map (dict): 字段 Map（含 isnum / disptype）

        Returns:
            str: 类型值字符串：i(整数)、r(浮点)、d(日期)、t(日期时间)、s(字符串)
        """
        type_ = CxMapUtil.get_type(fld_map)

        if type_ == CxConsts.DATA_LONG:
            return 'i'
        if type_ == CxConsts.DATA_DOUBLE:
            return 'r'
        if type_ == CxConsts.DATA_DATE:
            return 'd'
        if type_ == CxConsts.DATA_DATETIME:
            return 't'
        return 's'

    @staticmethod
    def to_data_cols_types(data_list: list[dict], types_map: dict[str, str]) -> dict:
        """
        将数据列表转换为「data / cols / types」结构。

        对应 Java 方法：public static Map<String, Object> toDataColsTypes(List<Map<String, Object>> dataList,
            Map<String,
        String> typesMap)。

        Args:
            data_list (list[dict]): 数据列表，如 ``[{'name': 'test', 'age': 18}]``
            types_map (dict[str, str]): 列类型映射，如 ``{'name': 's', 'age': 'i'}``

        Returns:
            dict: 形如 ``{'data': ['test;18'], 'cols': 'name,age', 'types': 's,i'}`` 的字典
        """
        ret: dict = {}
        if CxValueUtil.is_empty(data_list):
            return ret

        first = data_list[0]
        cols = ','.join(first.keys())
        types = ','.join(
            types_map.get(key)
            if not CxValueUtil.is_empty(types_map.get(key))
            else CxMapUtil._infer_type(first.get(key))
            for key in first
        )

        data = [
            ';'.join('' if CxValueUtil.is_empty(row.get(key)) else str(row.get(key)) for key in row)
            for row in data_list
        ]

        ret[CxKeys.DATA] = data
        ret[CxKeys.COLS] = cols
        ret[CxKeys.TYPES] = types
        return ret

    @staticmethod
    def _infer_type(value: object) -> str:
        """
        在 types_map 缺失时，按值的运行时类型推断类型值（对应 Java toDataColsTypes 的兜底分支）。

        Args:
            value (object): 字段值

        Returns:
            str: 类型值字符串
        """
        if isinstance(value, bool):
            return 's'
        if isinstance(value, int):
            return 'i'
        if isinstance(value, str):
            return 's'
        if isinstance(value, float):
            return 'r'
        return 's'
