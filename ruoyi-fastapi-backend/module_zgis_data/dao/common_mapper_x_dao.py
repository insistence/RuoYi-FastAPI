"""
通用 CRUD Mapper 的 Python 移植。

对应 Java: cn.iocoder.yudao.framework.mybatis.core.mapper.CommonMapperX（接口）
及其 MyBatis XML 映射文件 CommonMapperX.xml。

表名、列名等标识符按 MyBatis ``${}`` 语义原样拼接，不做标识符转义。

公开接口（按定义顺序）:
    CommonMapperXDao: 通用 CRUD 数据操作层，支持动态表名与自定义 SQL。
        query_by_id: 查询(根据ID)。
        query_by_id0: 查询(根据ID0)。
        query_all: 查询全部。
        query: 查询接口(单表/联合)。
        stat: 统计接口(单表/联合)。
        query_seq: 获取表的序列(镜像 XML ``<choose>`` 的 databaseId 分支)。
        insert_no_id: 增加一条数据(无ID)，并将生成的 id 写回 ``values['id']``。
        insert_with_id: 增加一条数据(有ID)。
        insert_batch_no_id: 增加多条数据(无ID)，并在可取回时写回生成的 id。
        delete_by_id: 删除一条数据(根据ID)。
        update_by_id: 修改一条数据(根据ID)。
        query_by_exp: 查询(条件表达式)。
        query_by_params: 查询(条件参数)。
        delete_by_exp: 删除(条件表达式)。
        delete_by_params: 删除(参数)。
        update_by_exp: 修改(条件表达式)。
        update_by_params: 修改(参数)。
        call_procedure: 调用存储过程。
        call_function: 调用函数。
        insert_oper_log: 插入操作日志。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import re

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.constant.cx_keys import CxKeys
from module_zgis_data.utils.db_type_util import DbTypeUtil


class CommonMapperXDao:
    """通用 CRUD 数据操作层，支持动态表名与自定义 SQL。"""

    # MyBatis 命名参数占位符: #{values.<key>}
    _VALUES_TOKEN_RE: re.Pattern[str] = re.compile(r'#\{values\.([^}]+)\}')

    @classmethod
    def _to_bind_sql(cls, sql: str) -> str:
        """
        将 MyBatis 的 ``#{values.<key>}`` 转换为 SQLAlchemy 绑定参数 ``:values_<key>``。

        Args:
            sql (str): 含 MyBatis 令牌的 SQL

        Returns:
            str: 已转换的 SQL
        """
        return cls._VALUES_TOKEN_RE.sub(lambda m: ':values_' + m.group(1), sql)

    @staticmethod
    def _values_params(values: dict | None) -> dict:
        """
        构造 ``values`` 命名参数绑定字典。

        Args:
            values (dict | None): MyBatis ``values`` 映射

        Returns:
            dict: ``values_<key>`` 绑定字典
        """
        return {f'values_{k}': v for k, v in (values or {}).items()}

    @classmethod
    async def query_by_id(
        cls,
        db: AsyncSession,
        table: str,
        cols: str,
        row_id: object,
    ) -> dict | None:
        """
        查询(根据ID)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            cols (str): 返回列
            row_id (object): ID

        Returns:
            dict | None: 单行字典，未命中返回 None
        """
        sql = f'SELECT {cols} FROM {table} WHERE id = :id'
        row = (await db.execute(text(sql), {'id': row_id})).mappings().first()

        return dict(row) if row is not None else None

    @classmethod
    async def query_by_id0(
        cls,
        db: AsyncSession,
        table: str,
        cols: str,
        row_id: object,
        orderby: str,
    ) -> list[dict]:
        """
        查询(根据ID0)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            cols (str): 返回列
            row_id (object): ID0
            orderby (str): 排序条件

        Returns:
            list[dict]: 结果列表
        """
        sql = f'SELECT {cols} FROM {table} WHERE id0 = :id'
        if orderby:
            sql += f' ORDER BY {orderby}'
        result = await db.execute(text(sql), {'id': row_id})

        return [dict(row) for row in result.mappings().all()]

    @classmethod
    async def query_all(
        cls,
        db: AsyncSession,
        table: str,
        cols: str,
        orderby: str,
    ) -> list[dict]:
        """
        查询全部。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            cols (str): 返回列
            orderby (str): 排序条件

        Returns:
            list[dict]: 结果列表
        """
        sql = f'SELECT {cols} FROM {table}'
        if orderby:
            sql += f' ORDER BY {orderby}'
        result = await db.execute(text(sql))

        return [dict(row) for row in result.mappings().all()]

    @classmethod
    async def query(
        cls,
        db: AsyncSession,
        sql: str,
        values: dict,
    ) -> list[dict]:
        """
        查询接口(单表/联合)。

        Args:
            db (AsyncSession): orm对象
            sql (str): SQL 表达式
            values (dict): 传递给表达式的值

        Returns:
            list[dict]: 结果列表
        """
        result = await db.execute(text(cls._to_bind_sql(sql)), cls._values_params(values))

        return [dict(row) for row in result.mappings().all()]

    @classmethod
    async def stat(
        cls,
        db: AsyncSession,
        sql: str,
        values: dict,
    ) -> list[dict]:
        """
        统计接口(单表/联合)。

        Args:
            db (AsyncSession): orm对象
            sql (str): SQL 表达式
            values (dict): 传递给表达式的值

        Returns:
            list[dict]: 结果列表
        """
        result = await db.execute(text(cls._to_bind_sql(sql)), cls._values_params(values))

        return [dict(row) for row in result.mappings().all()]

    @classmethod
    async def query_seq(
        cls,
        db: AsyncSession,
        table: str,
    ) -> dict:
        """
        获取表的序列(镜像 XML ``<choose>`` 的 databaseId 分支)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名

        Returns:
            dict: 序列值字典
        """
        db_id = DbTypeUtil.get_db_id()
        if db_id in (CxConsts.ORACLE, CxConsts.DM8):
            sql = f'SELECT SEQ_{table}.NEXTVAL as id FROM DUAL'
        elif db_id == CxConsts.MYSQL:
            sql = 'SELECT LAST_INSERT_ID() as id'
        elif db_id == CxConsts.POSTGRESQL:
            sql = f"SELECT NEXTVAL('seq_{table}') as id"
        elif db_id == CxConsts.SQLSERVER:
            sql = 'SELECT @@IDENTITY as id'
        else:
            sql = 'SELECT 1 as id'
        row = (await db.execute(text(sql))).mappings().first()

        return dict(row) if row is not None else {}

    @staticmethod
    def _build_insert(
        values: dict,
        srid: int | None,
        db_id: str,
        skip_id: bool,
        prefix: str = '',
    ) -> tuple[list[str], list[str], dict]:
        """
        构造 INSERT 的列名、值占位符与绑定参数。

        Args:
            values (dict): 数据映射
            srid (int | None): 投影坐标
            db_id (str): 数据库标识
            skip_id (bool): 是否跳过 id 列(无ID变体)
            prefix (str): 参数名前缀(批量插入时区分行)

        Returns:
            tuple[list[str], list[str], dict]: (列名列表, 占位符列表, 绑定参数)
        """
        cols: list[str] = []
        placeholders: list[str] = []
        params: dict = {}
        idx = 0
        for key, value in values.items():
            if skip_id and key == CxKeys.ID:
                continue
            cols.append(key)
            pname = f'{prefix}v{idx}'
            params[pname] = value
            if key == CxKeys.GEOM and srid is not None and db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL):
                placeholders.append(f'ST_GeomFromText(:{pname}, :srid)')
                params['srid'] = srid
            else:
                placeholders.append(f':{pname}')
            idx += 1

        return cols, placeholders, params

    @classmethod
    async def insert_no_id(
        cls,
        db: AsyncSession,
        table: str,
        values: dict,
        srid: int | None,
    ) -> int:
        """
        增加一条数据(无ID)，并将生成的 id 写回 ``values['id']``。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            values (dict): 数据对象
            srid (int | None): 投影坐标(写入geom时使用)

        Returns:
            int: 影响行数
        """
        db_id = DbTypeUtil.get_db_id()
        cols, placeholders, params = cls._build_insert(values, srid, db_id, skip_id=True)
        sql = f'INSERT INTO {table}({",".join(cols)}) VALUES({",".join(placeholders)})'
        if db_id == CxConsts.POSTGRESQL:
            sql += ' RETURNING id'
        result = await db.execute(text(sql), params)
        rows = result.rowcount
        new_id = result.scalar() if db_id == CxConsts.POSTGRESQL else result.lastrowid
        await db.flush()
        if new_id is not None:
            values[CxKeys.ID] = new_id

        return rows

    @classmethod
    async def insert_with_id(
        cls,
        db: AsyncSession,
        table: str,
        values: dict,
        srid: int | None,
    ) -> int:
        """
        增加一条数据(有ID)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            values (dict): 数据对象
            srid (int | None): 投影坐标(写入geom时使用)

        Returns:
            int: 影响行数
        """
        db_id = DbTypeUtil.get_db_id()
        cols, placeholders, params = cls._build_insert(values, srid, db_id, skip_id=False)
        sql = f'INSERT INTO {table}({",".join(cols)}) VALUES({",".join(placeholders)})'
        result = await db.execute(text(sql), params)
        await db.flush()

        return result.rowcount

    @classmethod
    async def insert_batch_no_id(
        cls,
        db: AsyncSession,
        table: str,
        value_list: list[dict],
        srid: int | None,
    ) -> int:
        """
        增加多条数据(无ID)，并在可取回时写回生成的 id。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            value_list (list[dict]): 数据对象列表
            srid (int | None): 投影坐标(写入geom时使用)

        Returns:
            int: 影响行数
        """
        if not value_list:
            return 0
        db_id = DbTypeUtil.get_db_id()
        columns = [key for key in value_list[0] if key != CxKeys.ID]
        rows_sql: list[str] = []
        params: dict = {}
        for r, row in enumerate(value_list):
            # 基于首行列集重排占位符，保证各行列顺序一致
            placeholders: list[str] = []
            for idx, key in enumerate(columns):
                pname = f'r{r}_v{idx}'
                params[pname] = row.get(key)
                if key == CxKeys.GEOM and srid is not None and db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL):
                    placeholders.append(f'ST_GeomFromText(:{pname}, :srid)')
                    params['srid'] = srid
                else:
                    placeholders.append(f':{pname}')
            rows_sql.append('(' + ','.join(placeholders) + ')')
        sql = f'INSERT INTO {table}({",".join(columns)}) VALUES{",".join(rows_sql)}'
        if db_id == CxConsts.POSTGRESQL:
            sql += ' RETURNING id'
        result = await db.execute(text(sql), params)
        rows = result.rowcount
        if db_id == CxConsts.POSTGRESQL:
            ids = result.scalars().all()
            for i, row in enumerate(value_list):
                if i < len(ids):
                    row[CxKeys.ID] = ids[i]
        else:
            lastrowid = result.lastrowid
            if lastrowid is not None:
                for i, row in enumerate(value_list):
                    row[CxKeys.ID] = lastrowid + i
        await db.flush()

        return rows

    @classmethod
    async def delete_by_id(
        cls,
        db: AsyncSession,
        table: str,
        row_id: object,
    ) -> int:
        """
        删除一条数据(根据ID)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            row_id (object): ID

        Returns:
            int: 影响行数
        """
        result = await db.execute(text(f'DELETE FROM {table} WHERE id = :id'), {'id': row_id})
        await db.flush()

        return result.rowcount

    @classmethod
    async def update_by_id(
        cls,
        db: AsyncSession,
        table: str,
        values: dict,
        row_id: object,
        srid: int | None,
    ) -> int:
        """
        修改一条数据(根据ID)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            values (dict): 更新列与更新值
            row_id (object): ID
            srid (int | None): 投影坐标(写入geom时使用)

        Returns:
            int: 影响行数
        """
        db_id = DbTypeUtil.get_db_id()
        assignments: list[str] = []
        params: dict = {}
        for idx, (key, value) in enumerate(values.items()):
            pname = f'v{idx}'
            params[pname] = value
            if key == CxKeys.GEOM and srid is not None and db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL):
                assignments.append(f'{key} = ST_GeomFromText(:{pname}, :srid)')
                params['srid'] = srid
            else:
                assignments.append(f'{key} = :{pname}')
        params['_id'] = row_id
        sql = f'UPDATE {table} SET {", ".join(assignments)} WHERE id = :_id'
        result = await db.execute(text(sql), params)
        await db.flush()

        return result.rowcount

    @classmethod
    async def query_by_exp(
        cls,
        db: AsyncSession,
        table: str,
        cols: str,
        exp: str,
        orderby: str,
    ) -> list[dict]:
        """
        查询(条件表达式)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            cols (str): 返回列
            exp (str): 条件表达式
            orderby (str): 排序条件

        Returns:
            list[dict]: 结果列表
        """
        sql = f'SELECT {cols} FROM {table}'
        if exp:
            sql += f' WHERE {exp}'
        if orderby:
            sql += f' ORDER BY {orderby}'
        result = await db.execute(text(sql))

        return [dict(row) for row in result.mappings().all()]

    @classmethod
    async def query_by_params(
        cls,
        db: AsyncSession,
        table: str,
        cols: str,
        exp: dict,
        orderby: str,
    ) -> list[dict]:
        """
        查询(条件参数)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            cols (str): 返回列
            exp (dict): 条件参数字典
            orderby (str): 排序条件

        Returns:
            list[dict]: 结果列表
        """
        clauses: list[str] = []
        params: dict = {}
        for i, (key, value) in enumerate(exp.items()):
            pname = f'p{i}'
            clauses.append(f'{key} = :{pname}')
            params[pname] = value
        sql = f'SELECT {cols} FROM {table}'
        if clauses:
            sql += ' WHERE ' + ' AND '.join(clauses)
        if orderby:
            sql += f' ORDER BY {orderby}'
        result = await db.execute(text(sql), params)

        return [dict(row) for row in result.mappings().all()]

    @classmethod
    async def delete_by_exp(
        cls,
        db: AsyncSession,
        table: str,
        exp: str,
    ) -> int:
        """
        删除(条件表达式)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            exp (str): 条件表达式

        Returns:
            int: 影响行数
        """
        result = await db.execute(text(f'DELETE FROM {table} WHERE {exp}'))
        await db.flush()

        return result.rowcount

    @classmethod
    async def delete_by_params(
        cls,
        db: AsyncSession,
        table: str,
        exp: dict,
    ) -> int:
        """
        删除(参数)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            exp (dict): 条件参数字典

        Returns:
            int: 影响行数
        """
        clauses: list[str] = []
        params: dict = {}
        for i, (key, value) in enumerate(exp.items()):
            pname = f'p{i}'
            clauses.append(f'{key} = :{pname}')
            params[pname] = value
        sql = f'DELETE FROM {table}'
        if clauses:
            sql += ' WHERE ' + ' AND '.join(clauses)
        result = await db.execute(text(sql), params)
        await db.flush()

        return result.rowcount

    @classmethod
    async def update_by_exp(
        cls,
        db: AsyncSession,
        table: str,
        values: str,
        exp: str,
    ) -> int:
        """
        修改(条件表达式)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            values (str): 更新字符串(a=aaa,b=bbb)
            exp (str): 条件表达式

        Returns:
            int: 影响行数
        """
        result = await db.execute(text(f'UPDATE {table} SET {values} WHERE {exp}'))
        await db.flush()

        return result.rowcount

    @classmethod
    async def update_by_params(
        cls,
        db: AsyncSession,
        table: str,
        values: dict,
        exp: dict,
    ) -> int:
        """
        修改(参数)。

        Args:
            db (AsyncSession): orm对象
            table (str): 表名
            values (dict): 更新值字典
            exp (dict): 条件参数字典

        Returns:
            int: 影响行数
        """
        assignments: list[str] = []
        clauses: list[str] = []
        params: dict = {}
        for i, (key, value) in enumerate(values.items()):
            pname = f'v{i}'
            assignments.append(f'{key} = :{pname}')
            params[pname] = value
        for i, (key, value) in enumerate(exp.items()):
            pname = f'e{i}'
            clauses.append(f'{key} = :{pname}')
            params[pname] = value
        sql = f'UPDATE {table} SET {", ".join(assignments)}'
        if clauses:
            sql += ' WHERE ' + ' AND '.join(clauses)
        result = await db.execute(text(sql), params)
        await db.flush()

        return result.rowcount

    @classmethod
    async def call_procedure(
        cls,
        db: AsyncSession,
        procedure_name: str,
        params: list[dict],
    ) -> list[dict]:
        """
        调用存储过程。

        说明：MyBatis ``statementType=CALLABLE`` 的 mode/jdbcType 语义无法由原生 SQLAlchemy 复现，
        此处按 ``param['value']`` 顺序拼接 ``CALL {procedure_name}(:p0,:p1,...)`` 执行。

        Args:
            db (AsyncSession): orm对象
            procedure_name (str): 过程名称
            params (list[dict]): 入参列表(每项含 ``value``)

        Returns:
            list[dict]: 结果列表
        """
        placeholders: list[str] = []
        bind_params: dict = {}
        for i, param in enumerate(params):
            pname = f'p{i}'
            placeholders.append(f':{pname}')
            bind_params[pname] = param.get('value')
        sql = f'CALL {procedure_name}({",".join(placeholders)})'
        result = await db.execute(text(sql), bind_params)

        return [dict(row) for row in result.mappings().all()]

    @classmethod
    async def call_function(
        cls,
        db: AsyncSession,
        procedure_name: str,
        params: list[dict],
    ) -> str | None:
        """
        调用函数。

        说明：同 ``call_procedure``，无法复现 MyBatis ``CALLABLE`` 的 mode/jdbcType，
        此处按 ``param['value']`` 顺序拼接 ``SELECT {fn}(:p0,:p1,...)`` 执行并取标量结果。

        Args:
            db (AsyncSession): orm对象
            procedure_name (str): 函数名称
            params (list[dict]): 入参列表(每项含 ``value``)

        Returns:
            str | None: 函数返回值
        """
        placeholders: list[str] = []
        bind_params: dict = {}
        for i, param in enumerate(params):
            pname = f'p{i}'
            placeholders.append(f':{pname}')
            bind_params[pname] = param.get('value')
        sql = f'SELECT {procedure_name}({",".join(placeholders)})'
        result = await db.execute(text(sql), bind_params)

        return result.scalar()

    @classmethod
    async def insert_oper_log(
        cls,
        db: AsyncSession,
        schema: str,
        values: dict,
    ) -> int:
        """
        插入操作日志。

        Args:
            db (AsyncSession): orm对象
            schema (str): 数据库模式(schema)，为空时使用表名 ``cx_operlog``
            values (dict): 日志数据

        Returns:
            int: 影响行数
        """
        prefix = f'{schema}.' if schema else ''
        sql = (
            f'INSERT INTO {prefix}cx_operlog(major, minor, entityid, userid, username, opertype, entityatt) '
            'VALUES(:major, :minor, :eid, :userid, :username, :type, :att)'
        )
        params = {
            'major': values.get(CxKeys.MAJOR),
            'minor': values.get(CxKeys.MINOR),
            'eid': values.get(CxKeys.EID),
            'userid': values.get(CxKeys.USERID),
            'username': values.get(CxKeys.USERNAME),
            'type': values.get(CxKeys.TYPE),
            'att': values.get(CxKeys.ATT),
        }
        result = await db.execute(text(sql), params)
        await db.flush()

        return result.rowcount
