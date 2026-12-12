# fmt: off
"""
配置数据对象（DO）。

对应 Java:
- com.zgis.module.bas.bean.CxEntity
- com.zgis.module.bas.bean.CxFld
- com.zgis.module.bas.bean.CxSqlExp
- com.zgis.module.bas.bean.CxSqlPro
- com.zgis.module.bas.bean.CxPro

本层为纯数据对象，不依赖 FastAPI / SQLAlchemy。

公开接口（按定义顺序）:
    CxEntity: 系统级别的表管理类。
    CxFld: 系统级别的字段管理类。
        get_type: 获取字段类型。
        copy: 将当前字段的 colname/alias/namec/disporder/disptype 拷贝到 ref。
    CxSqlExp: SQL 表达式管理类。
    CxSqlPro: SQL 存储过程管理类。
    CxPro: 存储过程参数管理类。
        set_clazz: 根据 jdbc 类型设置对应的 Python 类型（对应 Java 的 Class 字段）。
        get_parameter_mode: 根据 mode 字段推断参数模式。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""


# fmt: on
# 忠实移植 Java Bean，disptype 分支比较保留原始魔法值，故豁免对应告警。
# ruff: noqa: PLR2004

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from enum import Enum

from module_zgis_data.constant.cx_consts import CxConsts


@dataclass
class CxEntity:
    """
    系统级别的表管理类。

    对应 Java: com.zgis.module.bas.bean.CxEntity（@TableName("cx_entity")）。
    """

    id: int | None = None
    name: str | None = None
    namee: str | None = None
    namec: str | None = None
    major: int | None = None
    minor: int | None = None
    type: int | None = None
    domains: int | None = None
    tabgrp: str | None = None
    tabatt: str | None = None
    glmaj: int | None = None
    glmin: int | None = None
    log: int | None = None
    loc: str | None = None
    domain: str | None = None


@dataclass
class CxFld:
    """
    系统级别的字段管理类。

    对应 Java: com.zgis.module.bas.bean.CxFld（@TableName("cx_fld")）。
    """

    id: int | None = None
    sys: str | None = None
    tabname: str | None = None
    colname: str | None = None
    namee: str | None = None
    namec: str | None = None
    isnum: int | None = None
    disporder: int | None = None
    disptype: int | None = None
    newedit: int | None = None
    editable: int | None = None
    nullable: int | None = None
    disprows: int | None = None
    minval: str | None = None
    maxval: str | None = None
    defval: str | None = None
    groupe: str | None = None
    groupc: str | None = None
    ismcard: int | None = None
    # 别名（非数据库字段）
    alias: str | None = None

    def get_type(self) -> int:
        """
        获取字段类型。

        对应 Java 方法：public int getType()。

        Returns:
            int: 字段类型（CXConsts.DATA_*）
        """
        if self.isnum == 1:
            return CxConsts.DATA_LONG
        if self.isnum != 0:
            return CxConsts.DATA_DOUBLE
        if self.disptype == 3:
            return CxConsts.DATA_DATE
        if self.disptype == 5:
            return CxConsts.DATA_DATETIME
        return CxConsts.DATA_STRING

    def copy(self, ref: CxFld) -> None:
        """
        将当前字段的 colname/alias/namec/disporder/disptype 拷贝到 ref。

        对应 Java 方法：public void copy(CxFld ref)。

        Args:
            ref (CxFld): 目标字段对象

        Returns:
            None: None
        """
        ref.colname = self.colname
        ref.alias = self.alias
        ref.namec = self.namec
        ref.disporder = self.disporder
        ref.disptype = self.disptype


@dataclass
class CxSqlExp:
    """
    SQL 表达式管理类。

    对应 Java: com.zgis.module.bas.bean.CxSqlExp（@TableName("cx_sqlexp")）。
    """

    id: int | None = None
    name: str | None = None
    tab: str | None = None
    tables: str | None = None
    exp: str | None = None
    types: str | None = None
    vals: str | None = None
    cols: str | None = None
    sep: str | None = None
    memo: str | None = None
    conn: str | None = None


@dataclass
class CxSqlPro:
    """
    SQL 存储过程管理类。

    对应 Java: com.zgis.module.bas.bean.CxSqlPro（@TableName("cx_sqlpro")）。
    """

    id: int | None = None
    name: str | None = None
    pro: str | None = None
    tab: str | None = None
    types: str | None = None
    vals: str | None = None
    cols: str | None = None
    sep: str | None = None
    oper: str | None = None
    conn: str | None = None


class CxPro:
    """
    存储过程参数管理类。

    对应 Java: com.zgis.module.bas.bean.CxPro。
    """

    class ParameterMode(Enum):
        """参数模式枚举。对应 Java 内部枚举 CxPro.ParameterMode。"""

        IN = 'IN'
        OUT = 'OUT'
        REF_CURSOR = 'REF_CURSOR'

    def __init__(self) -> None:
        """
        初始化，默认参数模式为 IN。

        Returns:
            None: None
        """
        self.parameter_mode: CxPro.ParameterMode = CxPro.ParameterMode.IN
        self.mode: str = 'IN'
        self.jdbc_type: str = 'VARCHAR'
        self.value: object | None = None
        self.clazz: type = str

    def set_clazz(self, jdbc_type: str) -> None:
        """
        根据 jdbc 类型设置对应的 Python 类型（对应 Java 的 Class 字段）。

        对应 Java 方法：public void setClazz(String jdbcType)。

        Args:
            jdbc_type (str): jdbc 类型字符串

        Returns:
            None: None
        """
        if jdbc_type in {'VARCHAR', 'CHAR'}:
            self.clazz = str
        elif jdbc_type == 'INTEGER':
            self.clazz = int
        elif jdbc_type in {'DOUBLE', 'FLOAT'}:
            self.clazz = float
        elif jdbc_type == 'DATE':
            self.clazz = date
        elif jdbc_type == 'TIMESTAMP':
            self.clazz = datetime
        elif jdbc_type == 'BLOB':
            self.clazz = bytes
        elif jdbc_type == 'CLOB':
            self.clazz = str
        elif jdbc_type == 'BOOLEAN':
            self.clazz = bool
        elif jdbc_type in {'DECIMAL', 'NUMERIC'}:
            self.clazz = Decimal
        elif jdbc_type in {'BIGINT', 'TINYINT'}:
            self.clazz = int
        else:
            self.clazz = str

    def get_parameter_mode(self) -> CxPro.ParameterMode:
        """
        根据 mode 字段推断参数模式。

        对应 Java 方法：public ParameterMode getParameterMode()。
        忠实保留 Java 原实现（末尾 else 只与最后一个 if 配对）。

        Returns:
            CxPro.ParameterMode: 参数模式
        """
        if self.mode == 'IN':
            self.parameter_mode = CxPro.ParameterMode.IN
        if self.mode == 'OUT':
            self.parameter_mode = CxPro.ParameterMode.OUT
        if self.mode == 'REF_CURSOR':
            self.parameter_mode = CxPro.ParameterMode.REF_CURSOR
        else:
            self.parameter_mode = CxPro.ParameterMode.IN
        return self.parameter_mode
