"""
日期工具类。

对应 Java: com.zgis.module.bas.util.CxDate。

公开接口（按定义顺序）:
    CxDate: 日期工具类。
        parse: 将字符串解析为 date 对象。
        format_date: 将 date 格式化为字符串，默认格式 yyyy-MM-dd。
        get_now_ymd_hms_time: 获取当前时间 yyyy-MM-dd HH:mm:ss。
        get_now_ymd_hms_time_name: 获取当前时间 yyyyMMddHHmmssSSS（毫秒级，主要用于名称）。
        get_now_ym: 获取当前年月 yyyyMM。
        get_now_mdhms_time: 获取当前时间 MM-dd HH:mm:ss。
        get_now_ymd: 获取当前日期 yyyy-MM-dd。
        get_ymd: 将日期格式化为 yyyy-MM-dd。
        get_between_days: 获取两个时间段之间的天数（含首尾）。
        str_to_date_long: 将 yyyy-MM-dd 字符串转换为 datetime。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from __future__ import annotations

from datetime import date, datetime


class CxDate:
    """日期工具类。"""

    # 预定义常用的日期格式（对应 Java 的 formatterMap）
    _FORMATTER_MAP: dict[str, str] = {
        '-': '%Y-%m-%d',
        '.': '%Y.%m.%d',
        '/': '%Y/%m/%d',
    }

    @staticmethod
    def parse(str_datetime: str) -> date:
        """
        将字符串解析为 date 对象。

        对应 Java 方法：public static LocalDate parse(String strDatetime)。
        支持格式："yyyy-MM-dd"、"yyyy.MM.dd"、"yyyy/MM/dd"。

        Args:
            str_datetime (str): 包含日期的字符串

        Returns:
            date: 解析后的 date 对象

        Raises:
            Exception: 日期格式不受支持或解析失败时抛出
        """
        fmt = CxDate._get_formatter(str_datetime)
        if fmt is not None:
            try:
                return datetime.strptime(str_datetime, fmt).date()
            except ValueError as e:
                raise Exception('日期解析错误: ' + str_datetime) from e
        else:
            raise Exception('不支持的日期格式: ' + str_datetime)

    @staticmethod
    def format_date(value: date) -> str:
        """
        将 date 格式化为字符串，默认格式 yyyy-MM-dd。

        对应 Java 方法：public static String formatDate(LocalDate date)。

        Args:
            value (date): 要格式化的 date 对象

        Returns:
            str: 格式化后的日期字符串
        """
        return value.strftime(CxDate._FORMATTER_MAP['-'])

    @staticmethod
    def _get_formatter(str_datetime: str) -> str | None:
        """
        根据日期字符串的分隔符选择合适的格式。

        对应 Java 方法：private static DateTimeFormatter getFormatter(String strDatetime)。

        Args:
            str_datetime (str): 要解析的日期字符串

        Returns:
            str | None: 匹配的格式字符串，找不到则返回 None
        """
        if '.' in str_datetime:
            return CxDate._FORMATTER_MAP['.']
        if '-' in str_datetime:
            return CxDate._FORMATTER_MAP['-']
        if '/' in str_datetime:
            return CxDate._FORMATTER_MAP['/']
        return None

    @staticmethod
    def get_now_ymd_hms_time() -> str:
        """
        获取当前时间 yyyy-MM-dd HH:mm:ss。

        对应 Java 方法：public static String getNowYMDHMSTime()。

        Returns:
            str: 年月日时分秒字符串
        """
        return datetime.now().strftime('%Y-%m-%d %H:%M:%S')

    @staticmethod
    def get_now_ymd_hms_time_name() -> str:
        """
        获取当前时间 yyyyMMddHHmmssSSS（毫秒级，主要用于名称）。

        对应 Java 方法：public static String getNowYMDHMSTimeName()。

        Returns:
            str: 年月日时分秒毫秒字符串
        """
        now = datetime.now()
        return now.strftime('%Y%m%d%H%M%S') + f'{now.microsecond // 1000:03d}'

    @staticmethod
    def get_now_ym() -> str:
        """
        获取当前年月 yyyyMM。

        对应 Java 方法：public static String getNowYM()。

        Returns:
            str: 年月字符串
        """
        return datetime.now().strftime('%Y%m')

    @staticmethod
    def get_now_mdhms_time() -> str:
        """
        获取当前时间 MM-dd HH:mm:ss。

        对应 Java 方法：public static String getNowMDHMSTime()。

        Returns:
            str: 月日时分秒字符串
        """
        return datetime.now().strftime('%m-%d %H:%M:%S')

    @staticmethod
    def get_now_ymd() -> str:
        """
        获取当前日期 yyyy-MM-dd。

        对应 Java 方法：public static String getNowYMD()。

        Returns:
            str: 年月日字符串
        """
        return datetime.now().strftime('%Y-%m-%d')

    @staticmethod
    def get_ymd(value: date) -> str:
        """
        将日期格式化为 yyyy-MM-dd。

        对应 Java 方法：public static String getYMD(Date date)。

        Args:
            value (date): 日期对象

        Returns:
            str: 年月日字符串
        """
        return value.strftime('%Y-%m-%d')

    @staticmethod
    def get_between_days(start_time_str: str, end_time_str: str) -> int:
        """
        获取两个时间段之间的天数（含首尾）。

        对应 Java 方法：public static int getBetweenDays(String startTimeStr, String endTimeStr)。

        Args:
            start_time_str (str): 开始时间
            end_time_str (str): 结束时间

        Returns:
            int: 天数
        """
        start_time = CxDate.str_to_date_long(start_time_str)
        end_time = CxDate.str_to_date_long(end_time_str)

        delta = abs(end_time - start_time)
        millis = delta.days * 86400000 + delta.seconds * 1000 + delta.microseconds // 1000
        between_days = int(millis // (24 * 3600 * 1000))

        return between_days + 1

    @staticmethod
    def str_to_date_long(str_date: str) -> datetime | None:
        """
        将 yyyy-MM-dd 字符串转换为 datetime。

        对应 Java 方法：public static Date strToDateLong(String strDate)。
        Java 解析失败返回 null，此处解析失败返回 None。

        Args:
            str_date (str): 日期字符串

        Returns:
            datetime | None: datetime 对象，解析失败返回 None
        """
        try:
            return datetime.strptime(str_date, '%Y-%m-%d')
        except (ValueError, TypeError):
            return None
