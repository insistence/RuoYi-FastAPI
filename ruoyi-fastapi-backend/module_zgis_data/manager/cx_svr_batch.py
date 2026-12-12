"""
批量操作服务。

对应 Java: com.zgis.module.data.manager.CxSvrBatch。

说明：
- Java 通过 ``PlatformTransactionManager`` 在本类内开启/提交/回滚事务；Python 侧事务
  由服务层（``SvrDataService.batch``）统一提交/回滚，本类不再处理事务，故 Java 中
  仅用于判断是否开启事务的 ``editNum`` 统计随之省略。
- ``att`` 传入的是 ``SvrDataService`` 类本身（其方法均为 classmethod）。

公开接口（按定义顺序）:
    CxSvrBatch: 批量操作服务。
        run: 执行批量操作，按数据类型分派到不同的服务操作。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from __future__ import annotations  # noqa: I001

import re
from typing import TYPE_CHECKING

from exceptions.exception import ServiceException
from module_zgis_data.constant.cx_errors import CxErrors
from module_zgis_data.constant.cx_keys import CxKeys
from module_zgis_data.utils.cx_param import CxParam
from module_zgis_data.utils.cx_ret import CxRet


if TYPE_CHECKING:
    from redis import asyncio as aioredis
    from sqlalchemy.ext.asyncio import AsyncSession

# 批量操作类型（对应 Java CxSvrBatch 的私有常量）
SVR_ADD = 1
SVR_DEL = 2
SVR_UPD = 3
SVR_QRY = 4
SVR_STAT = 5
SVR_PROC = 6
SVR_QRYID = 7
SVR_QRYID0 = 8

# 引用 ID 的正则，例如：{1.2}.id
REF_ID_REF = re.compile(r'^\{([0-9]+\.[0-9]+)\}\.id$')


class CxSvrBatch:
    """
    批量操作服务。

    对应 Java: com.zgis.module.data.manager.CxSvrBatch。
    """

    @classmethod
    async def run(
        cls,
        db: AsyncSession,
        req_params: dict,
        att: type,
        redis: aioredis.Redis | None = None,
    ) -> dict:
        """
        执行批量操作，按数据类型分派到不同的服务操作。

        对应 Java 方法：public ObjectNode run(JsonNode reqParams, PlatformTransactionManager dstm, SvrDataServiceImpl
            att)。

        Args:
            db (AsyncSession): orm 对象
            req_params (dict): 请求参数，包含需要处理的数据列表
            att (type): 服务数据服务实现（SvrDataService 类本身，类方法调用）
            redis (aioredis.Redis | None): redis 对象

        Returns:
            dict: 处理结果 dict（CxRet 结构）

        Raises:
            ServiceException: 引用 ID 无法解析时抛出
        """
        data_all = req_params.get(CxKeys.DATA) or []
        jo: dict = {}
        ja: list[dict] = []
        num = len(data_all)

        for i in range(num):
            item = data_all[i]
            type_ = CxParam._as_int(item.get(CxKeys.TYPE))
            data_item = item.get(CxKeys.DATA)
            ret_at = CxParam._as_int(item.get(CxKeys.RET_AT))

            if type_ == SVR_ADD:
                id_ = CxParam.get_str(data_item, CxKeys.ID)
                cls._proc_ref_id(data_item, ja)
                if id_ is not None and id_ != '':
                    jo_bat = await att.insert_with_id(db, data_item, redis, commit=False)
                else:
                    jo_bat = await att.insert_no_id(db, data_item, redis, commit=False)
                cls._proc_ret(jo_bat, ret_at, ja)
            elif type_ == SVR_DEL:
                jo_bat = await att.del_(db, data_item, redis, commit=False)
                cls._proc_ret(jo_bat, ret_at, ja)
            elif type_ == SVR_UPD:
                jo_bat = await att.update(db, data_item, redis, commit=False)
                cls._proc_ret(jo_bat, ret_at, ja)
            elif type_ == SVR_QRY:
                jo_bat = await att.query(db, data_item, '1', redis)
                cls._proc_ret(jo_bat, ret_at, ja)
            elif type_ == SVR_STAT:
                cls._proc_ref_id(data_item, ja)
                jo_bat = await att.stat(db, data_item, redis)
                cls._proc_ret(jo_bat, ret_at, ja)
            elif type_ == SVR_PROC:
                jo_bat = await att.call_proc(db, data_item, redis, commit=False)
                cls._proc_ret(jo_bat, ret_at, ja)
            elif type_ == SVR_QRYID:
                jo_bat = await att.query_id(db, data_item, redis)
                cls._proc_ret(jo_bat, ret_at, ja)
            elif type_ == SVR_QRYID0:
                jo_bat = await att.query_id0(db, data_item, redis)
                cls._proc_ret(jo_bat, ret_at, ja)

        CxRet.set_success_array(jo, ja, False)
        return jo

    @classmethod
    def _proc_ref_id(
        cls,
        data_item: dict,
        ja: list[dict],
    ) -> None:
        """
        处理引用 ID，将 ``{n.m}.id`` 形式的引用替换为前面结果中的实际 ID。

        对应 Java 方法：private void procRefId(JsonNode jo, ArrayNode ja)。

        Args:
            data_item (dict): 当前数据对象（就地修改）
            ja (list[dict]): 已处理结果数组

        Returns:
            None: None

        Raises:
            ServiceException: 引用 ID 无法解析时抛出
        """
        if not isinstance(data_item, dict):
            return
        for key, value_node in list(data_item.items()):
            value = CxParam._as_text(value_node)
            match = REF_ID_REF.search(value)
            if not match:
                continue

            found = False
            s = match.group()
            s = s[1 : len(s) - 4]
            arr = s.split('.')
            idx = int(arr[0]) - 1
            jo_src = ja[idx] if 0 <= idx < len(ja) else None
            num = int(arr[1]) - 1
            if jo_src is not None and CxKeys.DATA in jo_src:
                list_src = jo_src[CxKeys.DATA]
                if list_src is not None and len(list_src) > num:
                    map_src = list_src[num]
                    if CxKeys.ID in map_src:
                        found = True
                        data_item[key] = str(map_src[CxKeys.ID])

            if not found:
                raise ServiceException(message=CxErrors.ERR_NO_ID)

    @classmethod
    def _proc_ret(
        cls,
        jo: dict,
        ret_at: int,
        ja: list[dict],
    ) -> None:
        """
        处理返回结果，按返回位置合并或追加到结果数组。

        对应 Java 方法：private void procRet(ObjectNode jo, int retAt, ArrayNode ja)。

        Args:
            jo (dict): 当前处理结果
            ret_at (int): 返回位置索引（1 基）
            ja (list[dict]): 结果数组

        Returns:
            None: None
        """
        jo.pop(CxKeys.RET, None)
        ret_at -= 1
        if ret_at >= 0 and len(ja) > ret_at:
            dst = ja[ret_at]
            jo_src = jo.get(CxKeys.DATA)
            jo_dst = dst.get(CxKeys.DATA) if isinstance(dst, dict) else None
            if isinstance(jo_src, list) and isinstance(jo_dst, list) and len(jo_src) == 1 and len(jo_dst) == 1:
                src0 = jo_src[0]
                dst0 = jo_dst[0]
                if isinstance(src0, dict) and isinstance(dst0, dict):
                    dst0.update(src0)
        else:
            ja.append(jo)
