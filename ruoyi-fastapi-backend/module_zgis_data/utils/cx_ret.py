"""
服务器返回给客户端的对象处理工具。

对应 Java: com.zgis.module.bas.bean.CxRet。
Java 中的 ObjectNode 在 Python 中等价于 dict，ArrayNode 等价于 list。
所有 set_success/set_failed/set_error/... 方法均就地修改传入的 dict。

公开接口（按定义顺序）:
    CxRet: 服务器返回给客户端的对象处理工具。
        set_success_none: 设置成功状态，默认返回码为 0。
        set_success_list: 设置成功状态，并添加列表数据和对象标志。
        set_success_map: 设置成功状态，并添加单条映射数据和对象标志。
        set_success_key_value: 设置成功状态，并添加单个键值对数据。
        set_success_array: 设置成功状态，并添加数组数据。
        set_success_object: 设置成功状态，并添加单个对象数据（包装为列表）。
        set_failed: 设置失败状态，默认返回码为 1。
        set_error: 设置错误状态，并添加错误码和消息。
        set_error_exc: 设置错误状态，并添加异常信息。
        set_errcode: 设置错误状态，并指定错误码。
        set_msg: 设置错误状态，并添加错误消息。
        set_msg_object: 设置错误状态，并添加复杂的错误消息（对象）。
        out_exception: 打印异常信息和堆栈跟踪到标准输出。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from __future__ import annotations

import traceback

from module_zgis_data.constant.cx_keys import CxKeys


class CxRet:
    """服务器返回给客户端的对象处理工具。"""

    @staticmethod
    def set_success_none(jo: dict) -> None:
        """
        设置成功状态，默认返回码为 0。

        对应 Java 方法：public static void setSuccess(ObjectNode jo)。

        Args:
            jo (dict): 要修改的 dict 对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 0

    @staticmethod
    def set_success_list(
        jo: dict,
        data: list | None,
        b_object: bool,
    ) -> None:
        """
        设置成功状态，并添加列表数据和对象标志。

        对应 Java 方法：public static void setSuccess(ObjectNode jo, List<Map<String, Object>> data, boolean bObject)。

        Args:
            jo (dict): 要修改的 dict 对象
            data (list | None): 要添加的数据列表
            b_object (bool): 是否将数据视为单个对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 0
        if b_object:
            jo[CxKeys.RET_TYPE] = 1
        if data is not None:
            jo[CxKeys.DATA] = data

    @staticmethod
    def set_success_map(
        jo: dict,
        data: dict | None,
        b_object: bool,
    ) -> None:
        """
        设置成功状态，并添加单条映射数据和对象标志。

        对应 Java 方法：public static void setSuccess(ObjectNode jo, Map<String, Object> data, boolean bObject)。

        Args:
            jo (dict): 要修改的 dict 对象
            data (dict | None): 单条数据映射
            b_object (bool): 是否将数据视为单个对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 0
        if b_object:
            jo[CxKeys.RET_TYPE] = 1
        if data is not None:
            jo[CxKeys.DATA] = [data]

    @staticmethod
    def set_success_key_value(
        jo: dict,
        key: str,
        value: object,
    ) -> None:
        """
        设置成功状态，并添加单个键值对数据。

        对应 Java 方法：public static void setSuccess(ObjectNode jo, String key, Object value)。

        Args:
            jo (dict): 要修改的 dict 对象
            key (str): 数据的键
            value (object): 数据的值

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 0
        jo[CxKeys.RET_TYPE] = 1
        if key is not None:
            jo[CxKeys.DATA] = [{key: value}]

    @staticmethod
    def set_success_array(
        jo: dict,
        data: list | None,
        b_object: bool,
    ) -> None:
        """
        设置成功状态，并添加数组数据。

        对应 Java 方法：public static void setSuccess(ObjectNode jo, ArrayNode data, boolean bObject)。

        Args:
            jo (dict): 要修改的 dict 对象
            data (list | None): 数组数据
            b_object (bool): 是否将数据视为单个对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 0
        if b_object:
            jo[CxKeys.RET_TYPE] = 1
        if data is not None:
            jo[CxKeys.DATA] = data

    @staticmethod
    def set_success_object(
        jo: dict,
        data: dict | None,
        b_object: bool,
    ) -> None:
        """
        设置成功状态，并添加单个对象数据（包装为列表）。

        对应 Java 方法：public static void setSuccess(ObjectNode jo, ObjectNode data, boolean bObject)。

        Args:
            jo (dict): 要修改的 dict 对象
            data (dict | None): 对象数据
            b_object (bool): 是否将数据视为单个对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 0
        if b_object:
            jo[CxKeys.RET_TYPE] = 1
        if data is not None:
            jo[CxKeys.DATA] = [data]

    @staticmethod
    def set_failed(jo: dict) -> None:
        """
        设置失败状态，默认返回码为 1。

        对应 Java 方法：public static void setFailed(ObjectNode jo)。

        Args:
            jo (dict): 要修改的 dict 对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 1

    @staticmethod
    def set_error(
        jo: dict,
        errcode: str,
        msg: str,
    ) -> None:
        """
        设置错误状态，并添加错误码和消息。

        对应 Java 方法：public static void setError(ObjectNode jo, String errcode, String msg)。

        Args:
            jo (dict): 要修改的 dict 对象
            errcode (str): 错误码
            msg (str): 错误消息

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 1
        if errcode is not None:
            jo[CxKeys.ERRCODE] = errcode
        if msg is not None:
            jo[CxKeys.MSG] = msg

    @staticmethod
    def set_error_exc(jo: dict, e: Exception) -> None:
        """
        设置错误状态，并添加异常信息。

        对应 Java 方法：public static void setError(ObjectNode jo, Exception e)。

        Args:
            jo (dict): 要修改的 dict 对象
            e (Exception): 异常对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 1
        jo[CxKeys.MSG] = str(e)

    @staticmethod
    def set_errcode(jo: dict, errcode: str) -> None:
        """
        设置错误状态，并指定错误码。

        对应 Java 方法：public static void setErrcode(ObjectNode jo, String errcode)。

        Args:
            jo (dict): 要修改的 dict 对象
            errcode (str): 要设置的错误码

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 1
        jo[CxKeys.ERRCODE] = errcode

    @staticmethod
    def set_msg(jo: dict, msg: str) -> None:
        """
        设置错误状态，并添加错误消息。

        对应 Java 方法：public static void setMsg(ObjectNode jo, String msg)。

        Args:
            jo (dict): 要修改的 dict 对象
            msg (str): 要添加的错误消息

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 1
        jo[CxKeys.MSG] = msg

    @staticmethod
    def set_msg_object(jo: dict, msg: dict) -> None:
        """
        设置错误状态，并添加复杂的错误消息（对象）。

        对应 Java 方法：public static void setMsg(ObjectNode jo, ObjectNode msg)。

        Args:
            jo (dict): 要修改的 dict 对象
            msg (dict): 复杂错误消息对象

        Returns:
            None: None
        """
        jo[CxKeys.RET] = 1
        jo[CxKeys.MSG] = msg

    @staticmethod
    def out_exception(prompt: str, e: Exception) -> None:
        """
        打印异常信息和堆栈跟踪到标准输出。

        对应 Java 方法：public static void outException(String prompt, Exception e)。

        Args:
            prompt (str): 异常前的提示信息
            e (Exception): 要打印的异常对象

        Returns:
            None: None
        """
        print(prompt)
        print(str(e))
        traceback.print_exc()
