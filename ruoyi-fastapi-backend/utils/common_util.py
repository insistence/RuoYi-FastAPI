"""
公共工具模块：common util。

公开接口（按定义顺序）:
    worship: 输出应用启动时的字符图案。
    SqlalchemyUtil: sqlalchemy工具类
        base_to_dict: 将sqlalchemy模型对象转换为字典
        serialize_result: Serialize result.
        get_server_default_null: 根据数据库方言动态返回值为null的server_default
    CamelCaseUtil: 下划线形式(snake_case)转小驼峰形式(camelCase)工具方法
        snake_to_camel: 下划线形式字符串(snake_case)转换为小驼峰形式字符串(camelCase)
        transform_result: Transform result.
    SnakeCaseUtil: 小驼峰形式(camelCase)转下划线形式(snake_case)工具方法
        camel_to_snake: 小驼峰形式字符串(camelCase)转换为下划线形式字符串(snake_case)
        transform_result: Transform result.
    bytes2human: Used by various scripts. See:
    bytes2file_response: 将二进制文件内容转换为下载响应。
    export_list2excel: 工具方法：将需要导出的list数据转化为对应excel的二进制数据
    get_excel_template: 工具方法：将需要导出的list数据转化为对应excel的二进制数据
    get_filepath_from_url: 工具方法：根据请求参数获取文件路径

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import io
import os
import re
from collections.abc import Generator, Sequence
from typing import Any, Literal, overload

import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Alignment, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from sqlalchemy.engine.row import Row
from sqlalchemy.orm.collections import InstrumentedList
from sqlalchemy.sql.expression import TextClause, null

from config.database import Base
from config.env import CachePathConfig
from utils.log_util import logger


def worship() -> None:
    """
    输出应用启动时的字符图案。

    Returns:
        None: 无返回值。
    """
    logger.info(r"""
////////////////////////////////////////////////////////////////////
//                          _ooOoo_                               //
//                         o8888888o                              //
//                         88" . "88                              //
//                         (| ^_^ |)                              //
//                         O\  =  /O                              //
//                      ____/`---'\____                           //
//                    .'  \\|     |//  `.                         //
//                   /  \\|||  :  |||//  \                        //
//                  /  _||||| -:- |||||-  \                       //
//                  |   | \\\  -  /// |   |                       //
//                  | \_|  ''\---/''  |   |                       //
//                  \  .-\__  `-`  ___/-. /                       //
//                ___`. .'  /--.--\  `. . ___                     //
//              ."" '<  `.___\_<|>_/___.'  >'"".                  //
//            | | :  `- \`.;`\ _ /`;.`/ - ` : | |                 //
//            \  \ `-.   \_ __\ /__ _/   .-` /  /                 //
//      ========`-.____`-.___\_____/___.-`____.-'========         //
//                           `=---='                              //
//      ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^        //
//             佛祖保佑       永不宕机      永无BUG                  //
////////////////////////////////////////////////////////////////////
    """)


class SqlalchemyUtil:
    """sqlalchemy工具类"""

    @classmethod
    def base_to_dict(
        cls,
        obj: Base | dict,
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> dict:
        """
        将sqlalchemy模型对象转换为字典

        Args:
            obj (Base | dict): sqlalchemy模型对象或普通字典
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']):
                转换得到的结果形式，可选的有'no_case'(不转换)、'snake_to_camel'(下划线转小驼峰)、'camel_to_snake'(小驼峰
                    转下划线)，默认为'no_case'

        Returns:
            dict: 字典结果
        """
        if isinstance(obj, Base):
            base_dict = obj.__dict__.copy()
            base_dict.pop('_sa_instance_state', None)
            for name, value in base_dict.items():
                if isinstance(value, InstrumentedList):
                    base_dict[name] = cls.serialize_result(value, 'snake_to_camel')
        elif isinstance(obj, dict):
            base_dict = obj.copy()
        if transform_case == 'snake_to_camel':
            return {CamelCaseUtil.snake_to_camel(k): v for k, v in base_dict.items()}
        if transform_case == 'camel_to_snake':
            return {SnakeCaseUtil.camel_to_snake(k): v for k, v in base_dict.items()}

        return base_dict

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: Base,
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> dict[str, Any]:
        """
        Serialize result.

        Args:
            result (Base): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            dict[str, Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: dict,
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> dict[Any, Any]:
        """
        Serialize result.

        Args:
            result (dict): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            dict[Any, Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: Row,
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> dict[str, Any] | list[dict[Any, Any]]:
        """
        Serialize result.

        Args:
            result (Row): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            dict[str, Any] | list[dict[Any, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: Sequence[Base],
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> list[dict[str, Any]]:
        """
        Serialize result.

        Args:
            result (Sequence[Base]): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            list[dict[str, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: Sequence[dict],
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> list[dict[Any, Any]]:
        """
        Serialize result.

        Args:
            result (Sequence[dict]): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            list[dict[Any, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: Sequence[Row],
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> list[dict[str, Any] | list[dict[Any, Any]]]:
        """
        Serialize result.

        Args:
            result (Sequence[Row]): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            list[dict[str, Any] | list[dict[Any, Any]]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: Sequence[Any],
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> list[Any]:
        """
        Serialize result.

        Args:
            result (Sequence[Any]): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            list[Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def serialize_result(
        cls,
        result: Any,
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> Any:
        """
        Serialize result.

        Args:
            result (Any): 待处理的结果。
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']): 结果字段命名转换方式。

        Returns:
            Any: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    def serialize_result(
        cls,
        result: Any,
        transform_case: Literal['no_case', 'snake_to_camel', 'camel_to_snake'] = 'no_case',
    ) -> Any:
        """
        将sqlalchemy查询结果序列化

        Args:
            result (Any): sqlalchemy查询结果
            transform_case (Literal['no_case', 'snake_to_camel', 'camel_to_snake']):
                转换得到的结果形式，可选的有'no_case'(不转换)、'snake_to_camel'(下划线转小驼峰)、'camel_to_snake'(小驼峰
                    转下划线)，默认为'no_case'

        Returns:
            Any: 序列化结果
        """
        if isinstance(result, (Base, dict)):
            return cls.base_to_dict(result, transform_case)
        if isinstance(result, list):
            return [cls.serialize_result(row, transform_case) for row in result]
        if isinstance(result, Row):
            if all(isinstance(row, Base) for row in result):
                return [cls.base_to_dict(row, transform_case) for row in result]
            if any(isinstance(row, Base) for row in result):
                return [cls.serialize_result(row, transform_case) for row in result]
            result_dict = result._asdict()
            if transform_case == 'snake_to_camel':
                return {CamelCaseUtil.snake_to_camel(k): v for k, v in result_dict.items()}
            if transform_case == 'camel_to_snake':
                return {SnakeCaseUtil.camel_to_snake(k): v for k, v in result_dict.items()}
            return result_dict
        return result

    @classmethod
    def get_server_default_null(
        cls,
        dialect_name: str,
        need_explicit_null: bool = True,
    ) -> TextClause | None:
        """
        根据数据库方言动态返回值为null的server_default

        Args:
            dialect_name (str): 数据库方言名称
            need_explicit_null (bool): 是否需要显式DEFAULT NULL

        Returns:
            TextClause | None: 不同数据库方言对应的null_server_default
        """
        if need_explicit_null and dialect_name == 'postgresql':
            return null()
        return None


class CamelCaseUtil:
    """下划线形式(snake_case)转小驼峰形式(camelCase)工具方法"""

    @classmethod
    def snake_to_camel(cls, snake_str: str) -> str:
        """
        下划线形式字符串(snake_case)转换为小驼峰形式字符串(camelCase)

        Args:
            snake_str (str): 下划线形式字符串

        Returns:
            str: 小驼峰形式字符串
        """
        # 分割字符串
        words = snake_str.split('_')
        # 小驼峰命名，第一个词首字母小写，其余词首字母大写
        return words[0] + ''.join(word.capitalize() for word in words[1:])

    @classmethod
    @overload
    def transform_result(cls, result: Base) -> dict[str, Any]:
        """
        Transform result.

        Args:
            result (Base): 待处理的结果。

        Returns:
            dict[str, Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: dict) -> dict[Any, Any]:
        """
        Transform result.

        Args:
            result (dict): 待处理的结果。

        Returns:
            dict[Any, Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Row) -> dict[str, Any] | list[dict[Any, Any]]:
        """
        Transform result.

        Args:
            result (Row): 待处理的结果。

        Returns:
            dict[str, Any] | list[dict[Any, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[Base]) -> list[dict[str, Any]]:
        """
        Transform result.

        Args:
            result (Sequence[Base]): 待处理的结果。

        Returns:
            list[dict[str, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[dict]) -> list[dict[Any, Any]]:
        """
        Transform result.

        Args:
            result (Sequence[dict]): 待处理的结果。

        Returns:
            list[dict[Any, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[Row]) -> list[dict[str, Any] | list[dict[Any, Any]]]:
        """
        Transform result.

        Args:
            result (Sequence[Row]): 待处理的结果。

        Returns:
            list[dict[str, Any] | list[dict[Any, Any]]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[Any]) -> list[Any]:
        """
        Transform result.

        Args:
            result (Sequence[Any]): 待处理的结果。

        Returns:
            list[Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Any) -> Any:
        """
        Transform result.

        Args:
            result (Any): 待处理的结果。

        Returns:
            Any: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    def transform_result(cls, result: Any) -> Any:
        """
        针对不同类型将下划线形式(snake_case)批量转换为小驼峰形式(camelCase)方法

        Args:
            result (Any): 输入数据

        Returns:
            Any: 小驼峰形式结果
        """
        return SqlalchemyUtil.serialize_result(result=result, transform_case='snake_to_camel')


class SnakeCaseUtil:
    """小驼峰形式(camelCase)转下划线形式(snake_case)工具方法"""

    @classmethod
    def camel_to_snake(cls, camel_str: str) -> str:
        """
        小驼峰形式字符串(camelCase)转换为下划线形式字符串(snake_case)

        Args:
            camel_str (str): 小驼峰形式字符串

        Returns:
            str: 下划线形式字符串
        """
        # 在大写字母前添加一个下划线，然后将整个字符串转为小写
        words = re.sub('(.)([A-Z][a-z]+)', r'\1_\2', camel_str)
        return re.sub('([a-z0-9])([A-Z])', r'\1_\2', words).lower()

    @classmethod
    @overload
    def transform_result(cls, result: Base) -> dict[str, Any]:
        """
        Transform result.

        Args:
            result (Base): 待处理的结果。

        Returns:
            dict[str, Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: dict) -> dict[Any, Any]:
        """
        Transform result.

        Args:
            result (dict): 待处理的结果。

        Returns:
            dict[Any, Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Row) -> dict[str, Any] | list[dict[Any, Any]]:
        """
        Transform result.

        Args:
            result (Row): 待处理的结果。

        Returns:
            dict[str, Any] | list[dict[Any, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[Base]) -> list[dict[str, Any]]:
        """
        Transform result.

        Args:
            result (Sequence[Base]): 待处理的结果。

        Returns:
            list[dict[str, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[dict]) -> list[dict[Any, Any]]:
        """
        Transform result.

        Args:
            result (Sequence[dict]): 待处理的结果。

        Returns:
            list[dict[Any, Any]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[Row]) -> list[dict[str, Any] | list[dict[Any, Any]]]:
        """
        Transform result.

        Args:
            result (Sequence[Row]): 待处理的结果。

        Returns:
            list[dict[str, Any] | list[dict[Any, Any]]]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Sequence[Any]) -> list[Any]:
        """
        Transform result.

        Args:
            result (Sequence[Any]): 待处理的结果。

        Returns:
            list[Any]: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    @overload
    def transform_result(cls, result: Any) -> Any:
        """
        Transform result.

        Args:
            result (Any): 待处理的结果。

        Returns:
            Any: 处理结果。
        """
        ...  # noqa: PIE790

    @classmethod
    def transform_result(cls, result: Any) -> Any:
        """
        针对不同类型将小驼峰形式(camelCase)批量转换为下划线形式(snake_case)方法

        Args:
            result (Any): 输入数据

        Returns:
            Any: 下划线形式结果
        """
        return SqlalchemyUtil.serialize_result(result=result, transform_case='camel_to_snake')


def bytes2human(n: int, format_str: str = '%(value).1f%(symbol)s') -> str:
    """
    Used by various scripts. See:
    http://goo.gl/zeJZl

    >>> bytes2human(10000)
    '9.8K'
    >>> bytes2human(100001221)
    '95.4M'

    Args:
        n (int): N 参数。
        format_str (str): Format str 参数。

    Returns:
        str: 处理结果。
    """
    symbols = ('B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB')
    prefix = {}
    for i, s in enumerate(symbols[1:]):
        prefix[s] = 1 << (i + 1) * 10
    for symbol in reversed(symbols[1:]):
        if n >= prefix[symbol]:
            value = float(n) / prefix[symbol]
            return format_str % locals()
    return format_str % {'symbol': symbols[0], 'value': n}


def bytes2file_response(bytes_info: bytes) -> Generator[bytes]:
    """
    将二进制文件内容转换为下载响应。

    Args:
        bytes_info (bytes): Bytes info 参数。

    Yields:
        Generator[bytes]: 迭代产生的结果。
    """
    yield bytes_info


def export_list2excel(list_data: list) -> bytes:
    """
    工具方法：将需要导出的list数据转化为对应excel的二进制数据

    Args:
        list_data (list): 数据列表

    Returns:
        bytes: 字典信息对应excel的二进制数据
    """
    df = pd.DataFrame(list_data)
    binary_data = io.BytesIO()
    df.to_excel(binary_data, index=False, engine='openpyxl')
    binary_data = binary_data.getvalue()

    return binary_data


def get_excel_template(
    header_list: list,
    selector_header_list: list,
    option_list: list[dict],
) -> bytes:
    """
    工具方法：将需要导出的list数据转化为对应excel的二进制数据

    Args:
        header_list (list): 表头数据列表
        selector_header_list (list): 需要设置为选择器格式的表头数据列表
        option_list (list[dict]): 选择器格式的表头预设的选项列表

    Returns:
        bytes: 模板excel的二进制数据
    """
    # 创建Excel工作簿
    wb = Workbook()
    # 选择默认的活动工作表
    ws = wb.active

    # 设置表头文字
    headers = header_list

    # 设置表头背景样式为灰色，前景色为白色
    header_fill = PatternFill(start_color='ababab', end_color='ababab', fill_type='solid')

    # 将表头写入第一行
    for col_num, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col_num)
        cell.value = header
        cell.fill = header_fill
        # 设置列宽度为16
        ws.column_dimensions[chr(64 + col_num)].width = 12
        # 设置水平居中对齐
        cell.alignment = Alignment(horizontal='center')

    # 设置选择器的预设选项
    options = option_list

    # 获取selector_header的字母索引
    for selector_header in selector_header_list:
        column_selector_header_index = headers.index(selector_header) + 1

        # 创建数据有效性规则
        header_option = []
        for option in options:
            if option.get(selector_header):
                header_option = option.get(selector_header)
        dv = DataValidation(type='list', formula1=f'"{",".join(header_option)}"')
        # 设置数据有效性规则的起始单元格和结束单元格
        dv.add(
            f'{get_column_letter(column_selector_header_index)}'
            '2:'
            f'{get_column_letter(column_selector_header_index)}'
            '1048576'
        )
        # 添加数据有效性规则到工作表
        ws.add_data_validation(dv)

    # 保存Excel文件为字节类型的数据
    file = io.BytesIO()
    wb.save(file)
    file.seek(0)

    # 读取字节数据
    excel_data = file.getvalue()

    return excel_data


def get_filepath_from_url(url: str) -> str:
    """
    工具方法：根据请求参数获取文件路径

    Args:
        url (str): 请求参数中的url参数

    Returns:
        str: 文件路径
    """
    file_info = url.split('?')[1].split('&')
    task_id = file_info[0].split('=')[1]
    file_name = file_info[1].split('=')[1]
    task_path = file_info[2].split('=')[1]
    filepath = os.path.join(CachePathConfig.PATH, task_path, task_id, file_name)

    return filepath
