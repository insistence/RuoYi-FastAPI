# fmt: off
"""
通用数据服务实现（增、删、改、查、统计、存储过程、批量）。

对应 Java: com.zgis.module.data.service.SvrDataServiceImpl。

说明：
- Java 的 ``JsonNode params`` 在 Python 中即请求体解析出的 ``dict``。
- 服务方法返回普通 ``dict``（CxRet 结构），不使用 ResponseUtil。
- Java ``throw new Exception(...)`` 分支统一改为抛 ``ServiceException(message=...)``。
- 项目数据源会话不会自动提交，故所有写操作在服务层 ``commit``，异常 ``rollback`` 后重抛。

公开接口（按定义顺序）:
    SvrDataService: 本地通用服务。
        query_id: 根据 ID 查询。
        query_id0: 根据 ID0 查询。
        query_all: 查询所有数据。
        query: 查询（单表/联合/内置SQL/条件/分页/部分列）。
        query_sql: 查询 SQL（模板 SQL）。
        query_seq: 查询序列。
        stat: 统计（单表/多表/内置SQL/条件/统计函数）。
        insert_no_id: 添加一条数据（无 ID）。
        insert_with_id: 添加一条数据（有 ID）。
        inserts_no_id: 添加多条数据（无 ID）。
        del_: 删除一条数据（根据 ID）。
        dels: 删除多条数据（根据 ID）。
        update: 修改一条数据（根据 ID）。
        updates: 修改多条数据（根据 ID）。
        call_proc: 调用存储过程。
        batch: 批量操作。
        init: 初始化（取各配置表的缓存数据）。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""


# fmt: on
# 该方法族为 Java SvrDataServiceImpl 的忠实移植，分支数与魔法值均与原始实现一致，故豁免对应告警。
# ruff: noqa: PLR0912, PLR0915, PLR2004

from __future__ import annotations  # noqa: I001

import re
from typing import TYPE_CHECKING

from exceptions.exception import ServiceException
from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.constant.cx_errors import CxErrors
from module_zgis_data.constant.cx_keys import CxKeys
from module_zgis_data.constant.cx_symbol import CxSymbol
from module_zgis_data.dao.common_mapper_x_dao import CommonMapperXDao
from module_zgis_data.dao.cx_config_dao import RedisCxEntityDao, RedisCxFldDao, RedisCxSqlExpDao
from module_zgis_data.manager.cx_svr_batch import CxSvrBatch
from module_zgis_data.service.table_cache_service import TableCacheService
from module_zgis_data.utils.cx_date import CxDate
from module_zgis_data.utils.cx_param import CxParam
from module_zgis_data.utils.cx_regex import CxRegex
from module_zgis_data.utils.cx_ret import CxRet
from module_zgis_data.utils.cx_union_tables import CxUnionTables
from module_zgis_data.utils.cx_value_util import CxValueUtil
from module_zgis_data.utils.db_type_util import DbTypeUtil
from module_zgis_data.utils.sql_util import SqlUtil


if TYPE_CHECKING:
    from redis import asyncio as aioredis
    from sqlalchemy.ext.asyncio import AsyncSession

    from module_zgis_data.entity.do.config_do import CxEntity, CxFld, CxPro


def _java_split(s: str, sep: str) -> list[str]:
    """
    等价于 Java 的 ``String.split(sep)``（丢弃尾部连续空串）。

    Java 在无任何匹配时返回 ``[s]``（即 ``''.split(',')`` 返回 ``['']``），
    有匹配时丢弃尾部连续空串（即 ``','.split(',')`` 返回 ``[]``）。

    Args:
        s (str): 待切分字符串
        sep (str): 分隔符

    Returns:
        list[str]: 切分结果列表
    """
    if sep not in s:
        return [s]
    arr = s.split(sep)
    end = len(arr)
    while end > 0 and arr[end - 1] == '':
        end -= 1
    return arr[:end]


def _replace_char(exp: str, dest: str) -> str:
    """
    将 exp 中第一个 ``?`` 替换为 dest（找不到则原样返回）。

    对应 Java 方法：public static String replaceChar(String exp, String dest)。

    Args:
        exp (str): 表达式
        dest (str): 替换内容

    Returns:
        str: 替换后的表达式
    """
    pos = exp.find('?')
    if pos >= 0:
        return exp[:pos] + dest + exp[pos + 1 :]
    return exp


class _TabManagerFacade:
    """
    为 ``CxUnionTables`` 提供已预取实体/字段数据的同步外观。

    ``CxUnionTables.parse_tables`` 内部同步调用 ``query_entity(name)`` 与
    ``query_fld_list(name)``，而本项目的 DAO 为异步且需 db/redis，故先异步预取，
    再以本外观提供同步访问。
    """

    def __init__(self) -> None:
        """
        初始化空的实体/字段缓存。

        Returns:
            None: None
        """
        self.entities: dict[str, CxEntity] = {}
        self.flds: dict[str, list[CxFld]] = {}

    def query_entity(self, name: str) -> CxEntity | None:
        """
        按实体名获取实体。

        Args:
            name (str): 实体名

        Returns:
            CxEntity | None: 实体对象或 None
        """
        return self.entities.get(name)

    def query_fld_list(self, tabname: str) -> list[CxFld]:
        """
        按表名获取字段列表。

        Args:
            tabname (str): 表名

        Returns:
            list[CxFld]: 字段列表
        """
        return self.flds.get(tabname, [])


class SvrDataService:
    """
    本地通用服务。

    对应 Java: com.zgis.module.data.service.SvrDataServiceImpl。
    """

    @classmethod
    async def query_id(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        根据 ID 查询。

        对应 Java 方法：public ObjectNode queryId(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 查询结果

        Raises:
            ServiceException: 无数据时抛出
        """
        entity = await cls._get_entity(db, params, redis)
        cols = CxParam.get_str(params, CxKeys.COLS)
        id_ = CxParam.get_str(params, CxKeys.ID)
        data = await CommonMapperXDao.query_by_id(
            db, entity.name, CxSymbol.START if CxValueUtil.is_empty(cols) else cols, int(id_)
        )
        if data is None:
            raise ServiceException(message=CxErrors.NO_DATA)
        jo: dict = {}
        CxRet.set_success_map(jo, data, True)
        return jo

    @classmethod
    async def query_id0(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        根据 ID0 查询。

        对应 Java 方法：public ObjectNode queryId0(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 查询结果
        """
        entity = await cls._get_entity(db, params, redis)
        cols = CxParam.get_str(params, CxKeys.COLS)
        id_ = CxParam.get_str(params, CxKeys.ID)
        orderby = CxParam.get_str(params, CxKeys.ORDERBY)
        rs = await CommonMapperXDao.query_by_id0(
            db, entity.name, CxSymbol.START if CxValueUtil.is_empty(cols) else cols, int(id_), orderby
        )
        jo: dict = {}
        CxRet.set_success_list(jo, rs, False)
        return jo

    @classmethod
    async def query_all(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        查询所有数据。

        对应 Java 方法：public ObjectNode queryAll(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 查询结果
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        cols = CxParam.get_str(params, CxKeys.COLS)
        excols = CxParam.get_str(params, CxKeys.EXCOLS)
        orderby = CxParam.get_str(params, CxKeys.ORDERBY)

        if CxValueUtil.is_empty(cols):
            if not CxValueUtil.is_empty(excols):
                cols = SqlUtil.get_cols_select_ex(flds, excols)[3:]
            else:
                cols = CxConsts.COLS_ALL

        rs = await CommonMapperXDao.query_all(db, entity.name, cols, '' if CxValueUtil.is_empty(orderby) else orderby)
        jo: dict = {}
        CxRet.set_success_list(jo, rs, False)
        return jo

    @classmethod
    async def query(
        cls,
        db: AsyncSession,
        params: dict,
        qry_num: str = '1',
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        查询（单表/联合/内置SQL/条件/分页/部分列）。

        对应 Java 方法：public ObjectNode query(JsonNode params, char qryNum)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            qry_num (str): 数据操作权限（Java 中未实际使用）
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 查询结果

        Raises:
            ServiceException: 配置/参数非法时抛出
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        tables = CxParam.get_str(params, CxKeys.TABLES)
        cols: str | None = None
        excols = CxParam.get_str(params, CxKeys.EXCOLS)
        exp: str | None = None
        sep: str | None = None

        str_types_c: str | None = None
        str_vals_c: str | None = None
        arr_type_c: list[str] | None = None
        arr_val_c: list[str | None] | None = None
        para_num_c = 0

        arr_val_p: list[str | None] | None = None

        key = CxParam.get_str(params, CxKeys._KEY)
        str_cols_p = CxParam.get_str(params, CxKeys.COLS)
        str_vals_p = CxParam.get_str(params, CxKeys.VALS)
        str_args = CxParam.get_str(params, CxKeys.ARGS)
        orderby = CxParam.get_str(params, CxKeys.ORDERBY)
        str_init = CxParam.get_str(params, CxKeys.INIT)

        db_id = cls._get_db_id()
        sql_spatial = CxParam.get_spatial_query(db_id, 0, params)
        geomerty = CxParam.get_int(params, CxKeys.GEOMETRY, 0)

        values: dict = {}
        jo: dict = {}
        rs: list[dict] | None = None
        b_geo_col = geomerty == 1

        if key is not None and key != '':
            sql_exp = await RedisCxSqlExpDao.query_cx_sql_exp(db, key, redis)
            if CxValueUtil.is_empty(sql_exp):
                raise ServiceException(message='在cx_sqlexp中未找key字段')
            tables = sql_exp.tables
            exp = sql_exp.exp
            cols = sql_exp.cols
            str_types_c = sql_exp.types
            str_vals_c = sql_exp.vals
            sep = sql_exp.sep
            if sql_exp.tab is not None and sql_exp.tab != '' and sql_exp.tab.lower() != entity.name.lower():
                raise ServiceException(message=CxErrors.ERR_TABLE + CxConsts.MINUS + sql_exp.tab)

        if tables is None:
            tables = ''
        if exp is None:
            exp = ''
        if CxValueUtil.is_empty(sep):
            sep = CxConsts.DEF_SEP

        if str_cols_p is not None and str_cols_p != '':
            cols = str_cols_p
        if cols is None or cols == '':
            cols = SqlUtil.get_cols_select_ex(flds, excols)[3:] if excols is not None and excols != '' else ''

        if str_vals_p is not None and str_vals_p != '':
            arr_val_p = _java_split(str_vals_p, sep)
            for i in range(len(arr_val_p)):
                if arr_val_p[i] is not None and arr_val_p[i].lower() == CxConsts.NULL_VAL:
                    arr_val_p[i] = None

        if str_types_c is not None and str_types_c != '':
            arr_type_c = _java_split(str_types_c, CxConsts.DEF_SEP)
            para_num_c = len(arr_type_c)
            arr_val_c = _java_split(str_vals_c, sep)
            if para_num_c != len(arr_val_c):
                raise ServiceException(message=CxErrors.ERR_VAL_TYPE + CxConsts.MINUS + str_types_c + ' ' + str_vals_c)
            for i in range(para_num_c):
                str_ = arr_val_c[i]
                if str_ is None:
                    continue
                num = len(str_)
                if num >= 3 and str_[0] == '{' and str_[num - 1] == '}':
                    str_ = str_[1 : num - 1]
                    ch = str_[0]
                    if '0' <= ch <= '9':
                        j = int(str_) - 1
                        if arr_val_p is None or j >= len(arr_val_p) or j < 0:
                            raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str_)
                        arr_val_c[i] = arr_val_p[j]
                    else:
                        arr_val_c[i] = CxParam.get_str(params, str_)

        if exp is not None and exp != '':
            exp0 = exp
            for match in CxRegex.REF_VAR_PTN.finditer(exp0):
                str_ = match.group()
                num = len(str_)
                str_ = str_[1 : num - 1]
                exp = re.sub(
                    r'\{' + str_ + r'\}',
                    lambda _m, v=SqlUtil.param_in(CxParam.get_str(params, str_)): v,
                    exp,
                )

        for i in range(para_num_c):
            exp = _replace_char(exp, '#{values.' + str(i) + '}')
            CxParam.params_obj_map_int(values, str(i), arr_type_c[i], arr_val_c[i])
        para_num = para_num_c

        union_tabls = await cls._build_union_tables(db, redis, entity, tables)
        union_tabls.parse_tables(tables)
        union_tabls.parse_cols(cols)
        sql_tables = union_tabls.get_tabnames()
        sql_cols = union_tabls.get_colnames(db_id, b_geo_col)

        if str_args is not None and str_args != '':
            sqlt1 = ''
            arr_args = _java_split(str_args, CxConsts.SIMICOLON)
            for i in range(len(arr_args)):
                arr_arg = _java_split(arr_args[i], CxConsts.CON_SEP)
                sqlt2 = ''
                type_s = union_tabls.get_col_type(arr_arg[0])

                oper = int(arr_arg[1])
                if oper == 1:
                    arr_arg[1] = '='
                elif oper == 2:
                    arr_arg[1] = '!='
                elif oper == 3:
                    arr_arg[1] = '>'
                elif oper == 4:
                    arr_arg[1] = '>='
                elif oper == 5:
                    arr_arg[1] = '<'
                elif oper == 6:
                    arr_arg[1] = '<='
                elif oper == 7:
                    arr_arg[1] = ' LIKE '
                elif oper == 8:
                    arr_arg[1] = ' IS NULL'
                elif oper == 9:
                    arr_arg[1] = ' IS NOT NULL'
                elif oper == 10:
                    arr_arg[1] = ' IN'
                else:
                    raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str(oper))

                conc = int(arr_arg[3])
                if conc == 1:
                    arr_arg[3] = ' AND '
                elif conc == 2:
                    arr_arg[3] = ' OR '
                else:
                    arr_arg[3] = ''

                if oper in (1, 2, 3, 4, 5, 6, 7):
                    sqlt2 = arr_arg[0] + arr_arg[1] + '#{values.' + str(para_num) + '}'
                    arg_val = None if arr_arg[2].lower() == CxConsts.NULL_VAL else arr_arg[2]
                    CxParam.params_obj_map_int(values, str(para_num), type_s, arg_val)
                    para_num += 1
                elif oper in (8, 9):
                    sqlt2 = arr_arg[0] + arr_arg[1]
                elif oper == 10:
                    sqlt2 = arr_arg[0] + arr_arg[1] + '(' + SqlUtil.param_in(arr_arg[2]) + ')'

                if i == 0 and exp == '':
                    sqlt1 += sqlt2
                else:
                    if conc not in {1, 2}:
                        raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str(conc))
                    sqlt1 += arr_arg[3] + sqlt2

            exp += sqlt1

        if sql_spatial is not None:
            if exp is not None and exp != '':
                exp += ' AND ' + sql_spatial
            else:
                exp += sql_spatial

        if orderby is not None and orderby != '' and not SqlUtil.filter_orderby(orderby, union_tabls):
            raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + orderby)

        order_sql = ' ORDER BY ' + orderby if orderby is not None and len(orderby) > 0 else ''
        exp_val = sql_tables + order_sql if exp == '' else sql_tables + ' WHERE ' + exp + order_sql
        sql = 'SELECT ' + sql_cols + ' FROM ' + exp_val

        if str_init is not None:
            init = int(str_init)
            page_no = int(CxParam.get_str(params, CxKeys.PAGENO))
            page_size = int(CxParam.get_str(params, CxKeys.PAGESIZE))
            count_sql = 'SELECT COUNT(*) as count FROM ' + exp_val
            count_result = await CommonMapperXDao.query(db, count_sql, values)
            num = int(count_result[0]['count'])
            offset = (page_no - 1) * page_size
            page_sql = sql + ' LIMIT ' + str(page_size) + ' OFFSET ' + str(offset)
            rs = await CommonMapperXDao.query(db, page_sql, values)
            if init == 0:
                jo[CxKeys.TOTAL] = num
                b_obj = True
        else:
            b_obj = False
            rs = await CommonMapperXDao.query(db, sql, values)

        CxRet.set_success_list(jo, rs, b_obj)
        return jo

    @classmethod
    async def query_sql(
        cls,
        db: AsyncSession,
        params: dict,
        qry_num: str = '1',
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        查询 SQL（模板 SQL）。

        对应 Java 方法：public Object querySql(JsonNode params, char qryNum)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            qry_num (str): 数据操作权限（Java 中未实际使用）
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 查询结果

        Raises:
            ServiceException: 配置/参数非法时抛出
        """
        entity = await cls._get_entity(db, params, redis)
        tables = CxParam.get_str(params, CxKeys.TABLES)
        cols = CxParam.get_str(params, CxKeys.COLS)
        exp: str | None = None
        sep: str | None = None

        str_types_c: str | None = None
        str_vals_c: str | None = None
        arr_type_c: list[str] | None = None
        arr_val_c: list[str | None] | None = None
        para_num_c = 0

        arr_val_p: list[str | None] | None = None

        key = CxParam.get_str(params, CxKeys._KEY)
        str_vals_p = CxParam.get_str(params, CxKeys.VALS)
        str_args = CxParam.get_str(params, CxKeys.ARGS)
        str_args_type = CxParam.get_str(params, CxKeys.ARGSTYPE)

        orderby = CxParam.get_str(params, CxKeys.ORDERBY)
        groupby = CxParam.get_str(params, CxKeys.GROUPBY)
        str_init = CxParam.get_str(params, CxKeys.INIT)

        db_id = cls._get_db_id()
        sql_spatial = CxParam.get_spatial_query(db_id, 0, params)
        sqlstr = ''

        values: dict = {}
        jo: dict = {}
        rs: list[dict] | None = None
        b_obj = False

        if key is not None and key != '':
            sql_exp = await RedisCxSqlExpDao.query_cx_sql_exp(db, key, redis)
            if sql_exp is None:
                raise ServiceException(message=CxErrors.ERR_KEY + CxConsts.MINUS + key)
            sqlstr = sql_exp.exp
            str_types_c = sql_exp.types
            str_vals_c = sql_exp.vals
            sep = sql_exp.sep
            if sql_exp.tab is not None and sql_exp.tab != '' and sql_exp.tab.lower() != entity.name.lower():
                raise ServiceException(message=CxErrors.ERR_TABLE + CxConsts.MINUS + sql_exp.tab)

        if exp is None:
            exp = ''
        if sep is None or sep == '':
            sep = CxConsts.DEF_SEP

        if str_vals_p is not None and str_vals_p != '':
            arr_val_p = _java_split(str_vals_p, sep)
            for i in range(len(arr_val_p)):
                if arr_val_p[i] is not None and arr_val_p[i].lower() == CxConsts.NULL_VAL:
                    arr_val_p[i] = None

        if str_types_c is not None and str_types_c != '':
            arr_type_c = _java_split(str_types_c, CxConsts.DEF_SEP)
            para_num_c = len(arr_type_c)
            arr_val_c = _java_split(str_vals_c, sep)
            if para_num_c != len(arr_val_c):
                raise ServiceException(message=CxErrors.ERR_VAL_TYPE + CxConsts.MINUS + str_types_c + ' ' + str_vals_c)
            for i in range(para_num_c):
                str_ = arr_val_c[i]
                if str_ is None:
                    continue
                num = len(str_)
                if num >= 3 and str_[0] == '{' and str_[num - 1] == '}':
                    str_ = str_[1 : num - 1]
                    ch = str_[0]
                    if '0' <= ch <= '9':
                        j = int(str_) - 1
                        if arr_val_p is None or j >= len(arr_val_p) or j < 0:
                            raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str_)
                        arr_val_c[i] = arr_val_p[j]
                    else:
                        arr_val_c[i] = CxParam.get_str(params, str_)

        if exp is not None and exp != '':
            exp0 = exp
            for match in CxRegex.REF_VAR_PTN.finditer(exp0):
                str_ = match.group()
                num = len(str_)
                str_ = str_[1 : num - 1]
                exp = re.sub(
                    r'\{' + str_ + r'\}',
                    lambda _m, v=SqlUtil.param_in(CxParam.get_str(params, str_)): v,
                    exp,
                )

        for i in range(para_num_c):
            sqlstr = _replace_char(sqlstr, '#{values.' + str(i) + '}')
            CxParam.params_obj_map_int(values, str(i), arr_type_c[i], arr_val_c[i])
        para_num = para_num_c

        if str_args is not None and str_args != '':
            sqlt1 = ''
            arr_args = _java_split(str_args, CxConsts.SIMICOLON)
            arr_args_type = _java_split(str_args_type, CxConsts.DEF_SEP)
            for i in range(len(arr_args)):
                arr_arg = _java_split(arr_args[i], CxConsts.CON_SEP)
                sqlt2 = ''
                type_s = CxParam.get_obj_type(arr_args_type[i])

                oper = int(arr_arg[1])
                if oper == 1:
                    arr_arg[1] = '='
                elif oper == 2:
                    arr_arg[1] = '!='
                elif oper == 3:
                    arr_arg[1] = '>'
                elif oper == 4:
                    arr_arg[1] = '>='
                elif oper == 5:
                    arr_arg[1] = '<'
                elif oper == 6:
                    arr_arg[1] = '<='
                elif oper == 7:
                    arr_arg[1] = ' LIKE '
                elif oper == 8:
                    arr_arg[1] = ' IS NULL'
                elif oper == 9:
                    arr_arg[1] = ' IS NOT NULL'
                elif oper == 10:
                    arr_arg[1] = ' IN'
                else:
                    raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str(oper))

                conc = int(arr_arg[3])
                if conc == 1:
                    arr_arg[3] = ' AND '
                elif conc == 2:
                    arr_arg[3] = ' OR '
                else:
                    arr_arg[3] = ''

                if oper in (1, 2, 3, 4, 5, 6, 7):
                    sqlt2 = arr_arg[0] + arr_arg[1] + '#{values.' + str(para_num) + '}'
                    arg_val = None if arr_arg[2].lower() == CxConsts.NULL_VAL else arr_arg[2]
                    CxParam.params_obj_map_int(values, str(para_num), type_s, arg_val)
                    para_num += 1
                elif oper in (8, 9):
                    sqlt2 = arr_arg[0] + arr_arg[1]
                elif oper == 10:
                    sqlt2 = arr_arg[0] + arr_arg[1] + '(' + SqlUtil.param_in(arr_arg[2]) + ')'

                if i == 0 and exp == '':
                    sqlt1 += sqlt2
                else:
                    if conc not in {1, 2}:
                        raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str(conc))
                    sqlt1 += arr_arg[3] + sqlt2

            exp += sqlt1

        if sql_spatial is not None:
            if exp is not None and exp != '':
                exp += ' AND ' + sql_spatial
            else:
                exp += sql_spatial

        sql = sqlstr
        sql = SqlUtil.replace(tables, sql, '@tab')
        sql = SqlUtil.replace(cols, sql, '@col')
        sql = SqlUtil.replace(exp, sql, '@exp')
        sql = (
            sql
            + (' ORDER BY ' + orderby if orderby is not None and len(orderby) > 0 else '')
            + (' GROUP BY ' + groupby if groupby is not None and len(groupby) > 0 else '')
        )

        if str_init is not None:
            init = int(str_init)
            page_no = int(CxParam.get_str(params, CxKeys.PAGENO))
            page_size = int(CxParam.get_str(params, CxKeys.PAGESIZE))
            count_sql = 'SELECT COUNT(*) as count FROM (' + sql + ') as temp_count'
            count_result = await CommonMapperXDao.query(db, count_sql, values)
            num = int(count_result[0]['count'])
            offset = (page_no - 1) * page_size
            page_sql = sql + ' LIMIT ' + str(page_size) + ' OFFSET ' + str(offset)
            rs = await CommonMapperXDao.query(db, page_sql, values)
            if init == 0:
                jo[CxKeys.TOTAL] = num
                b_obj = True
        else:
            rs = await CommonMapperXDao.query(db, sql, values)

        CxRet.set_success_list(jo, rs, b_obj)
        return jo

    @classmethod
    async def query_seq(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        查询序列。

        对应 Java 方法：public ObjectNode querySeq(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 查询结果
        """
        entity = await cls._get_entity(db, params, redis)
        jo: dict = {}
        rs = (await CommonMapperXDao.query_seq(db, entity.name)).get('id')
        CxRet.set_success_key_value(jo, CxKeys.ID, rs)
        return jo

    @classmethod
    async def stat(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        统计（单表/多表/内置SQL/条件/统计函数）。

        对应 Java 方法：public ObjectNode stat(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 统计结果

        Raises:
            ServiceException: 配置/参数非法时抛出
        """
        entity = await cls._get_entity(db, params, redis)
        await cls._get_fld_list(db, entity.name, redis)
        tables = CxParam.get_str(params, CxKeys.TABLES)
        cols: str | None = None
        exp: str | None = None
        sep: str | None = None

        str_types_c: str | None = None
        str_vals_c: str | None = None
        arr_type_c: list[str] | None = None
        arr_val_c: list[str | None] | None = None
        para_num_c = 0

        arr_val_p: list[str | None] | None = None
        para_num = 0

        key = CxParam.get_str(params, CxKeys._KEY)
        str_cols_p = CxParam.get_str(params, CxKeys.COLS)
        str_vals_p = CxParam.get_str(params, CxKeys.VALS)
        str_args = CxParam.get_str(params, CxKeys.ARGS)

        values: dict = {}
        jo: dict = {}

        if key is not None and key != '':
            sql_exp = await RedisCxSqlExpDao.query_cx_sql_exp(db, key, redis)
            if sql_exp is None:
                raise ServiceException(message=CxErrors.ERR_KEY + CxConsts.MINUS + key)
            tables = sql_exp.tables
            exp = sql_exp.exp
            cols = sql_exp.cols
            str_types_c = sql_exp.types
            str_vals_c = sql_exp.vals
            sep = sql_exp.sep
            if sql_exp.tab is not None and sql_exp.tab != '' and sql_exp.tab.lower() != entity.name.lower():
                raise ServiceException(message=CxErrors.ERR_TABLE + CxConsts.MINUS + sql_exp.tab)

        if tables is None:
            tables = ''
        if cols is None:
            cols = ''
        if exp is None:
            exp = ''
        if sep is None or sep == '':
            sep = CxConsts.DEF_SEP

        if str_cols_p is not None and str_cols_p != '':
            cols = str_cols_p

        if str_vals_p is not None and str_vals_p != '':
            arr_val_p = _java_split(str_vals_p, sep)
            para_num = len(arr_val_p)
            for i in range(para_num):
                if arr_val_p[i] is not None and arr_val_p[i].lower() == CxConsts.NULL_VAL:
                    arr_val_p[i] = None

        if str_types_c is not None and str_types_c != '':
            arr_type_c = _java_split(str_types_c, CxConsts.DEF_SEP)
            para_num_c = len(arr_type_c)
            arr_val_c = _java_split(str_vals_c, sep)
            if para_num_c != len(arr_val_c):
                raise ServiceException(message=CxErrors.ERR_VAL_TYPE + CxConsts.MINUS + str_types_c + ' ' + str_vals_c)
            for i in range(para_num_c):
                str_ = arr_val_c[i]
                if str_ is None:
                    continue
                num = len(str_)
                if num >= 3 and str_[0] == '{' and str_[num - 1] == '}':
                    str_ = str_[1 : num - 1]
                    ch = str_[0]
                    if '0' <= ch <= '9':
                        j = int(str_) - 1
                        if arr_val_p is None or j >= len(arr_val_p) or j < 0:
                            raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str_)
                        arr_val_c[i] = arr_val_p[j]
                    else:
                        arr_val_c[i] = CxParam.get_str(params, str_)

        if exp is not None and exp != '':
            exp0 = exp
            for match in CxRegex.REF_VAR_PTN.finditer(exp0):
                str_ = match.group()
                num = len(str_)
                str_ = str_[1 : num - 1]
                exp = re.sub(
                    r'\{' + str_ + r'\}',
                    lambda _m, v=SqlUtil.param_in(CxParam.get_str(params, str_)): v,
                    exp,
                )

        for i in range(para_num_c):
            exp = _replace_char(exp, '#{values.' + str(i) + '}')
            CxParam.params_obj_map_int(values, str(i), arr_type_c[i], arr_val_c[i])
        para_num = para_num_c

        union_tabls = await cls._build_union_tables(db, redis, entity, tables)
        union_tabls.parse_tables(tables)
        sql_tables = union_tabls.get_tabnames()
        sql_cols = union_tabls.stat_cols(cols, sep)

        if str_args is not None and str_args != '':
            sqlt1 = ''
            arr_args = _java_split(str_args, CxConsts.SIMICOLON)
            for i in range(len(arr_args)):
                arr_arg = _java_split(arr_args[i], CxConsts.CON_SEP)
                sqlt2 = ''
                type_s = union_tabls.get_col_type(arr_arg[0])

                oper = int(arr_arg[1])
                if oper == 1:
                    arr_arg[1] = '='
                elif oper == 2:
                    arr_arg[1] = '!='
                elif oper == 3:
                    arr_arg[1] = '>'
                elif oper == 4:
                    arr_arg[1] = '>='
                elif oper == 5:
                    arr_arg[1] = '<'
                elif oper == 6:
                    arr_arg[1] = '<='
                elif oper == 7:
                    arr_arg[1] = ' LIKE '
                elif oper == 8:
                    arr_arg[1] = ' IS NULL'
                elif oper == 9:
                    arr_arg[1] = ' IS NOT NULL'
                elif oper == 10:
                    arr_arg[1] = ' IN'
                else:
                    raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str(oper))

                conc = int(arr_arg[3])
                if conc == 1:
                    arr_arg[3] = ' AND '
                elif conc == 2:
                    arr_arg[3] = ' OR '
                else:
                    arr_arg[3] = ''

                if oper in (1, 2, 3, 4, 5, 6, 7):
                    sqlt2 = arr_arg[0] + arr_arg[1] + '#{values.' + str(para_num) + '}'
                    arg_val = None if arr_arg[2].lower() == CxConsts.NULL_VAL else arr_arg[2]
                    CxParam.params_obj_map_int(values, str(para_num), type_s, arg_val)
                    para_num += 1
                elif oper in (8, 9):
                    sqlt2 = arr_arg[0] + arr_arg[1]
                elif oper == 10:
                    sqlt2 = arr_arg[0] + arr_arg[1] + '(' + SqlUtil.param_in(arr_arg[2]) + ')'

                if i == 0 and exp == '':
                    sqlt1 += sqlt2
                else:
                    if conc not in {1, 2}:
                        raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str(conc))
                    sqlt1 += arr_arg[3] + sqlt2

            exp += sqlt1

        sql = 'SELECT ' + sql_cols + ' FROM ' + sql_tables + (' WHERE ' + exp if exp != '' else '')
        rs = await CommonMapperXDao.stat(db, sql, values)
        CxRet.set_success_list(jo, rs, len(rs) == 1)
        return jo

    @classmethod
    async def insert_no_id(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        添加一条数据（无 ID）。

        对应 Java 方法：public ObjectNode insertNoId(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 添加结果
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        values: dict = {}
        jo: dict = {}
        db_id = cls._get_db_id()
        srid = cls._get_srid(params)

        CxParam.get_geom_sql_params(params, db_id, srid)
        CxParam.params_obj_flds_json(values, flds, params)
        values[CxKeys.ID] = ''

        try:
            ret = await CommonMapperXDao.insert_no_id(db, entity.name, values, srid)
            if ret == 1:
                rs: list[dict] = []
                ret_att = CxParam.get_str(params, CxKeys.RET_ATT)
                if ret_att is not None and ret_att == CxConsts.V1:
                    union_tabls = await cls._build_union_tables(db, redis, entity, '')
                    cols = union_tabls.get_colnames_flds(flds, db_id, True)
                    data = (await CommonMapperXDao.query_by_params(db, entity.name, cols, values, None))[0]
                else:
                    data = (await CommonMapperXDao.query_by_params(db, entity.name, CxKeys.ID, values, None))[0]
                rs.append(data)
                CxRet.set_success_list(jo, rs, True)
            else:
                CxRet.set_success_none(jo)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def insert_with_id(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        添加一条数据（有 ID）。

        对应 Java 方法：public ObjectNode insertWithId(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 添加结果
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        id_ = CxParam.get_id(params)
        values: dict = {}
        jo: dict = {}
        db_id = cls._get_db_id()
        srid = cls._get_srid(params)

        CxParam.get_geom_sql_params(params, db_id, srid)
        CxParam.params_obj_flds_json(values, flds, params)
        values[CxKeys.ID] = id_

        try:
            ret = await CommonMapperXDao.insert_with_id(db, entity.name, values, srid)
            CxRet.set_success_none(jo)
            if ret == 1:
                rs: list[dict] = []
                ret_att = CxParam.get_str(params, CxKeys.RET_ATT)
                if ret_att is not None and ret_att == CxConsts.V1:
                    union_tabls = await cls._build_union_tables(db, redis, entity, '')
                    cols = union_tabls.get_colnames_flds(flds, db_id, True)
                    data = (await CommonMapperXDao.query_by_params(db, entity.name, cols, values, None))[0]
                else:
                    data = (await CommonMapperXDao.query_by_params(db, entity.name, CxKeys.ID, values, None))[0]
                rs.append(data)
                CxRet.set_success_list(jo, rs, True)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def inserts_no_id(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        添加多条数据（无 ID）。

        对应 Java 方法：public ObjectNode insertsNoId(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 添加结果
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        values: list[dict] = []
        jo: dict = {}
        srid = cls._get_srid(params)

        CxParam.params_obj_list_flds_cols_json(values, flds, None, params)
        num = len(values)
        for i in range(num):
            values[i][CxKeys.ID] = ''

        try:
            num = await CommonMapperXDao.insert_batch_no_id(db, entity.name, values, srid)
            rs = [{CxKeys.ID: CxParam.get_id_map(values[i])} for i in range(num)]
            CxRet.set_success_list(jo, rs, num == 1)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def del_(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        删除一条数据（根据 ID）。

        对应 Java 方法：public ObjectNode del(JsonNode params)（Python 中 ``del`` 为关键字，故命名为 ``del_``）。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 删除结果
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        jo: dict = {}
        rs: list[dict | None] = []
        db_id = cls._get_db_id()
        ret_att = CxParam.get_str(params, CxKeys.RET_ATT)
        id_ = CxParam.get_id(params)

        try:
            if ret_att is not None and ret_att == CxConsts.V1:
                union_tabls = await cls._build_union_tables(db, redis, entity, '')
                cols = union_tabls.get_colnames_flds(flds, db_id, True)
                data = await CommonMapperXDao.query_by_id(db, entity.name, cols, id_)
            else:
                data = {CxKeys.ID: id_}
            await CommonMapperXDao.delete_by_id(db, entity.name, id_)
            rs.append(data)
            CxRet.set_success_list(jo, rs, True)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def dels(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        删除多条数据（根据 ID）。

        对应 Java 方法：public ObjectNode dels(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 删除结果
        """
        entity = await cls._get_entity(db, params, redis)
        jo: dict = {}
        ids = CxParam.get_str(params, CxKeys.ID)
        arr_id = _java_split(ids, CxConsts.DEF_SEP)
        num = len(arr_id)
        rs: list[dict] = []

        try:
            for i in range(num):
                id_ = int(arr_id[i])
                await CommonMapperXDao.delete_by_id(db, entity.name, id_)
                rs.append({CxKeys.ID: id_})
            CxRet.set_success_list(jo, rs, num == 1)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def update(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        修改一条数据（根据 ID）。

        对应 Java 方法：public ObjectNode update(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 更新结果
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        cols = CxParam.get_str(params, CxKeys.COLS)
        values: dict = {}
        jo: dict = {}
        id_ = CxParam.get_id(params)
        db_id = cls._get_db_id()
        srid = cls._get_srid(params)

        CxParam.get_geom_sql_params(params, db_id, srid)
        CxParam.params_obj_flds_cols_json(values, flds, cols, params)

        try:
            ret = await CommonMapperXDao.update_by_id(db, entity.name, values, id_, srid)
            if ret == 1:
                rs: list[dict] = []
                ret_att = CxParam.get_str(params, CxKeys.RET_ATT)
                if ret_att is not None and ret_att == CxConsts.V1:
                    union_tabls = await cls._build_union_tables(db, redis, entity, '')
                    str_col = union_tabls.get_colnames_flds(flds, db_id, True)
                    data = await CommonMapperXDao.query_by_id(db, entity.name, str_col, id_)
                else:
                    data = {CxKeys.ID: id_}
                rs.append(data)
                CxRet.set_success_list(jo, rs, True)
            else:
                CxRet.set_success_none(jo)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def updates(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        修改多条数据（根据 ID）。

        对应 Java 方法：public ObjectNode updates(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 更新结果
        """
        entity = await cls._get_entity(db, params, redis)
        flds = await cls._get_fld_list(db, entity.name, redis)
        cols = CxParam.get_str(params, CxKeys.COLS)
        ids = CxParam.get_str(params, CxKeys.ID)
        values: list[dict] = []
        jo: dict = {}
        db_id = cls._get_db_id()
        srid = cls._get_srid(params)

        CxParam.get_geom_sql_array_params(params, db_id, srid)
        CxParam.params_obj_list_flds_cols_json(values, flds, cols, params)
        num = len(values)
        arr_id = _java_split(ids, CxConsts.DEF_SEP)
        rs: list[dict] = []

        try:
            for i in range(num):
                id_ = int(arr_id[i])
                await CommonMapperXDao.update_by_id(db, entity.name, values[i], id_, srid)
                rs.append({CxKeys.ID: id_})
            CxRet.set_success_list(jo, rs, num == 1)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def call_proc(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
        *,
        commit: bool = True,
    ) -> dict:
        """
        调用存储过程。

        对应 Java 方法：public ObjectNode callProc(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象
            commit (bool): 是否在本方法内提交事务（批量操作由外层统一提交时应为 False）

        Returns:
            dict: 调用结果

        Raises:
            ServiceException: 配置/参数非法时抛出
        """
        pro: str | None = None
        sep: str | None = None
        str_types_c: str | None = None
        str_vals_c: str | None = None
        arr_type_c: list[str] | None = None
        arr_val_c: list[str | None] | None = None

        key = CxParam.get_str(params, CxKeys._KEY)
        str_vals_p = CxParam.get_str(params, CxKeys.VALS)

        if key is not None and key != '':
            sql_exp = await RedisCxSqlExpDao.query_cx_sql_pro(db, key, redis)
            if CxValueUtil.is_empty(sql_exp):
                raise ServiceException(message='在cx_sqlexp中未找key字段')
            if sql_exp is None:
                raise ServiceException(message=CxErrors.ERR_KEY + CxConsts.MINUS + key)
            pro = sql_exp.pro
            str_types_c = sql_exp.types
            str_vals_c = sql_exp.vals
            sep = sql_exp.sep

        if sep is None or sep == '':
            sep = CxConsts.DEF_SEP

        arr_val_p: list[str | None] | None = None
        if str_vals_p is not None and str_vals_p != '':
            arr_val_p = _java_split(str_vals_p, sep)
            for i in range(len(arr_val_p)):
                if arr_val_p[i] is not None and arr_val_p[i].lower() == CxConsts.NULL_VAL:
                    arr_val_p[i] = None

        if str_types_c is not None and str_types_c != '':
            arr_type_c = _java_split(str_types_c, CxConsts.DEF_SEP)
            para_num_c = len(arr_type_c)
            arr_val_c = _java_split(str_vals_c, sep)
            if para_num_c != len(arr_val_c):
                raise ServiceException(message=CxErrors.ERR_VAL_TYPE + CxConsts.MINUS + str_types_c + ' ' + str_vals_c)
            for i in range(para_num_c):
                str_ = arr_val_c[i]
                if str_ is None:
                    continue
                num = len(str_)
                if num >= 3 and str_[0] == '{' and str_[num - 1] == '}':
                    str_ = str_[1 : num - 1]
                    ch = str_[0]
                    if '0' <= ch <= '9':
                        j = int(str_) - 1
                        if arr_val_p is None or j >= len(arr_val_p) or j < 0:
                            raise ServiceException(message=CxErrors.ERR_PARAM + CxConsts.MINUS + str_)
                        arr_val_c[i] = arr_val_p[j]
                    else:
                        arr_val_c[i] = CxParam.get_str(params, str_)

        para_num = len(arr_val_c) if arr_val_c is not None else 0
        pro_list: list[CxPro] = []
        CxParam.params_obj_pro_list(pro_list, para_num, arr_type_c, arr_val_c)

        jo: dict = {}
        try:
            rs = await CommonMapperXDao.call_procedure(db, pro, cls._convert_to_map_list(pro_list))
            CxRet.set_success_list(jo, rs, len(rs) == 1)
            if commit:
                await db.commit()
        except Exception:
            if commit:
                await db.rollback()
            raise
        return jo

    @classmethod
    async def batch(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        批量操作。

        对应 Java 方法：public ObjectNode batch(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 处理结果
        """
        try:
            jo = await CxSvrBatch.run(db, params, cls, redis)
            await db.commit()
            return jo
        except Exception:
            await db.rollback()
            raise

    @classmethod
    async def init(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        初始化（取各配置表的缓存数据）。

        对应 Java 方法：public ObjectNode init(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象（Java 未使用）
            params (dict): 请求参数（Java 仅读取 ``sys`` 但未使用）
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 初始化结果
        """
        jo: dict = {}
        data: dict = {}
        for cache_key, table_name in TableCacheService.get_table_cache_config().items():
            cached = await TableCacheService.get_cached_table_data_as_json(redis, cache_key)
            if cached is not None:
                data[table_name] = cached
        data['time'] = CxDate.get_now_ymd_hms_time()
        CxRet.set_success_object(jo, data, True)
        return jo

    @classmethod
    async def _build_union_tables(
        cls,
        db: AsyncSession,
        redis: aioredis.Redis | None,
        entity: CxEntity,
        tables: str,
    ) -> CxUnionTables:
        """
        构建联合查询表对象集（预取实体/字段后以同步外观提供）。

        Args:
            db (AsyncSession): orm 对象
            redis (aioredis.Redis | None): redis 对象
            entity (CxEntity): 主实体
            tables (str): 表名信息（``别名:表名;别名2:表名2``）

        Returns:
            CxUnionTables: CxUnionTables 对象
        """
        facade = _TabManagerFacade()
        facade.flds[entity.name] = await RedisCxFldDao.query_fld_list(db, entity.name, redis)

        arr_tab = (tables or '').split(CxConsts.SIMICOLON)
        for i in range(1, len(arr_tab)):
            arr_str1 = arr_tab[i].split(CxConsts.COLON)
            if len(arr_str1) != 2:
                continue
            name = arr_str1[1]
            if name in facade.entities:
                continue
            sub = await RedisCxEntityDao.query_entity_by_name(db, name, redis)
            if sub is not None:
                facade.entities[name] = sub
                if sub.name not in facade.flds:
                    facade.flds[sub.name] = await RedisCxFldDao.query_fld_list(db, sub.name, redis)

        return CxUnionTables(entity, facade, facade)

    @classmethod
    def _convert_to_map_list(cls, pro_list: list[CxPro]) -> list[dict]:
        """
        将 CxPro 列表转换为 map 列表（供 DAO 调用存储过程）。

        对应 Java 方法：private List<Map<String, Object>> convertToMapList(List<CxPro> proList)。

        Args:
            pro_list (list[CxPro]): CxPro 列表

        Returns:
            list[dict]: 每项含 ``jdbcType`` 与 ``value`` 的字典列表
        """
        return [{'jdbcType': pro.jdbc_type, 'value': pro.value} for pro in pro_list]

    @classmethod
    async def _get_entity(
        cls,
        db: AsyncSession,
        params: dict,
        redis: aioredis.Redis | None = None,
    ) -> CxEntity:
        """
        从参数中获取实体对象。

        对应 Java 方法：private CxEntity getEntity(JsonNode params)。

        Args:
            db (AsyncSession): orm 对象
            params (dict): 请求参数
            redis (aioredis.Redis | None): redis 对象

        Returns:
            CxEntity: 实体对象
        """
        major = CxParam.get_str(params, CxKeys._MAJOR)
        minor = CxParam.get_str(params, CxKeys._MINOR)
        return await RedisCxEntityDao.query_entity(db, major, minor, redis)

    @classmethod
    async def _get_fld_list(
        cls,
        db: AsyncSession,
        table_name: str,
        redis: aioredis.Redis | None = None,
    ) -> list[CxFld]:
        """
        获取字段列表。

        对应 Java 方法：private List<CxFld> getFldList(String tableName)。

        Args:
            db (AsyncSession): orm 对象
            table_name (str): 表名
            redis (aioredis.Redis | None): redis 对象

        Returns:
            list[CxFld]: 字段列表
        """
        return await RedisCxFldDao.query_fld_list(db, table_name, redis)

    @classmethod
    def _get_db_id(cls) -> str:
        """
        获取数据库类型标识。

        对应 Java 方法：private String getDbId()。

        Returns:
            str: 数据库类型字符串
        """
        return DbTypeUtil.get_db_id()

    @classmethod
    def _get_srid(cls, params: dict) -> int:
        """
        获取空间参考系统标识符（SRID），默认 4326。

        对应 Java 方法：private int getSrid(JsonNode params)。

        Args:
            params (dict): 请求参数

        Returns:
            int: SRID 值
        """
        srid = CxParam.get_int(params, CxKeys.SRID, 0)
        return srid if srid > 0 else 4326
