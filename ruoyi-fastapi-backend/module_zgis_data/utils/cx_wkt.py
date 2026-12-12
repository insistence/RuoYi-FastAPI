# fmt: off
"""
WKT 与 GeoJSON 互转工具。

对应 Java: com.zgis.module.bas.util.CxWKT（基于 GeoTools GeometryJSON 与 JTS）。

说明：
- Java 依赖 GeoTools/JTS，Python 侧以纯标准库实现常见几何类型的互转，
  WKT 输出格式对齐 JTS ``Geometry.toText()``（整数坐标不带小数点，坐标间以 ", " 分隔）。
- 异常处理：Java ``jsonToWkt(JsonNode)`` 捕获异常返回 None。为兼容 ``CxGeom`` 构造器
  对非法坐标串的容错，本移植统一采用「捕获异常、记录警告并返回 None」的语义。
- Java 存在同名重载 ``jsonToWkt(String)`` / ``jsonToWkt(JsonNode)``，Python 无重载，
  合并为单个 ``json_to_wkt``，同时接受 JSON 字符串与 dict。

公开接口（按定义顺序）:
    CxWKT: WKT 与 GeoJSON 静态转换工具。
        json_to_wkt: 将 GeoJSON 转换为 WKT 字符串。
        wkt_to_json: 将 WKT 字符串转换为 GeoJSON 字符串。
        wkt_to_json_node: 将 WKT 字符串转换为 GeoJSON dict。
        json_to_geom: 将 GeoJSON 字符串解析为几何对象。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""


# fmt: on
# 忠实移植 Java CxWKT 的几何类型分支，分支数/返回数与魔法值均与原始实现一致，故豁免对应告警。
# ruff: noqa: PLR0911, PLR0912, PLR2004

from __future__ import annotations

import json
import re

from utils.log_util import logger


class CxWKT:
    """WKT 与 GeoJSON 静态转换工具。"""

    _TYPE_RE: re.Pattern[str] = re.compile(r'^\s*([A-Za-z]+)\s*(.*)$', re.S)

    @staticmethod
    def _num_to_text(value: object) -> str:
        """
        将数值按 JTS 的 WKT 数字格式输出（整数不带小数点）。

        Args:
            value (object): 数值

        Returns:
            str: 文本
        """
        number = float(value)  # type: ignore[arg-type]
        if number == int(number) and abs(number) < 1e16:
            return str(int(number))
        return repr(number)

    @classmethod
    def _coord_to_wkt(cls, coord: list) -> str:
        """
        坐标数组转 WKT 坐标串（如 ``121 31``）。

        Args:
            coord (list): 坐标数组 [x, y] 或 [x, y, z]

        Returns:
            str: WKT 坐标串
        """
        return ' '.join(cls._num_to_text(item) for item in coord)

    @classmethod
    def _ring_to_wkt(cls, ring: list) -> str:
        """
        坐标环转 WKT 环串（如 ``(x y, x y)``）。

        Args:
            ring (list): 坐标数组列表

        Returns:
            str: WKT 环串
        """
        return '(' + ', '.join(cls._coord_to_wkt(coord) for coord in ring) + ')'

    @classmethod
    def _geometry_to_wkt(cls, geometry: object) -> str | None:
        """
        GeoJSON dict 转 WKT 字符串。

        Args:
            geometry (object): GeoJSON dict 对象

        Returns:
            str | None: WKT 字符串或 None

        Raises:
            ValueError: 未满足当前函数显式校验的约束时抛出。
        """
        geom: dict = geometry  # type: ignore[assignment]
        geom_type = geom.get('type')
        coordinates = geom.get('coordinates')

        if geom_type == 'GeometryCollection':
            geometries = geom.get('geometries') or []
            parts = [cls._geometry_to_wkt(item) for item in geometries]
            return 'GEOMETRYCOLLECTION (' + ', '.join(p for p in parts if p) + ')'
        if geom_type == 'Point':
            if not coordinates:
                return 'POINT EMPTY'
            return 'POINT (' + cls._coord_to_wkt(coordinates) + ')'
        if geom_type == 'MultiPoint':
            if not coordinates:
                return 'MULTIPOINT EMPTY'
            return 'MULTIPOINT (' + ', '.join('(' + cls._coord_to_wkt(c) + ')' for c in coordinates) + ')'
        if geom_type == 'LineString':
            if not coordinates:
                return 'LINESTRING EMPTY'
            return 'LINESTRING (' + ', '.join(cls._coord_to_wkt(c) for c in coordinates) + ')'
        if geom_type == 'MultiLineString':
            if not coordinates:
                return 'MULTILINESTRING EMPTY'
            return 'MULTILINESTRING (' + ', '.join(cls._ring_to_wkt(r) for r in coordinates) + ')'
        if geom_type == 'Polygon':
            if not coordinates:
                return 'POLYGON EMPTY'
            return 'POLYGON (' + ', '.join(cls._ring_to_wkt(r) for r in coordinates) + ')'
        if geom_type == 'MultiPolygon':
            if not coordinates:
                return 'MULTIPOLYGON EMPTY'
            polygons = [cls._polygon_to_wkt(poly) for poly in coordinates]
            return 'MULTIPOLYGON (' + ', '.join(polygons) + ')'
        raise ValueError(f'不支持的 GeoJSON 类型: {geom_type}')

    @classmethod
    def _polygon_to_wkt(cls, rings: list) -> str:
        """
        多边形坐标环列表转 WKT 多边形串（如 ``((x y, ...), (x y, ...))``）。

        Args:
            rings (list): 坐标环列表

        Returns:
            str: WKT 多边形串
        """
        return '(' + ', '.join(cls._ring_to_wkt(ring) for ring in rings) + ')'

    @classmethod
    def json_to_wkt(cls, geo_json: str | dict | None) -> str | None:
        """
        将 GeoJSON 转换为 WKT 字符串。

        对应 Java 方法：public static String jsonToWkt(String geoJson)
        与 public static String jsonToWkt(JsonNode jsonObject)（合并）。

        Args:
            geo_json (str | dict | None): GeoJSON 字符串或 dict

        Returns:
            str | None: WKT 字符串；转换失败时返回 None
        """
        if geo_json is None:
            return None
        try:
            if isinstance(geo_json, (bytes, bytearray)):
                geo_json = geo_json.decode('utf-8')
            geometry = json.loads(geo_json) if isinstance(geo_json, str) else geo_json
            return cls._geometry_to_wkt(geometry)
        except Exception as e:
            logger.warning(f'[CxWKT] GeoJson 转 WKT 出现异常：{e}')
            return None

    @classmethod
    def wkt_to_json(cls, wkt: str) -> str | None:
        """
        将 WKT 字符串转换为 GeoJSON 字符串。

        对应 Java 方法：public static String wktToJson(String wkt)。

        Args:
            wkt (str): WKT 格式字符串

        Returns:
            str | None: GeoJSON 字符串；转换失败时返回 None
        """
        geometry = cls.wkt_to_json_node(wkt)
        if geometry is None:
            return None
        return json.dumps(geometry, ensure_ascii=False, separators=(',', ':'))

    @classmethod
    def wkt_to_json_node(cls, wkt: str) -> dict | None:
        """
        将 WKT 字符串转换为 GeoJSON dict。

        对应 Java 方法：public static JsonNode wktToJsonNode(String wkt)。

        Args:
            wkt (str): WKT 格式字符串

        Returns:
            dict | None: GeoJSON dict；转换失败时返回 None
        """
        try:
            return cls._parse_wkt(wkt)
        except Exception as e:
            logger.warning(f'[CxWKT] WKT 转 GeoJson 出现异常：{e}')
            return None

    @classmethod
    def json_to_geom(cls, geo_json: str | dict) -> object:
        """
        将 GeoJSON 字符串解析为几何对象。

        对应 Java 方法：public static Geometry jsonToGeom(String geoJson)。
        Java 返回 JTS Geometry；Python 无对应类型，返回解析后的 GeoJSON dict。

        Args:
            geo_json (str | dict): GeoJSON 字符串或 dict

        Returns:
            object: GeoJSON dict
        """
        if isinstance(geo_json, (bytes, bytearray)):
            geo_json = geo_json.decode('utf-8')
        return json.loads(geo_json) if isinstance(geo_json, str) else geo_json

    @classmethod
    def _parse_wkt(cls, wkt: str) -> dict:
        """
        解析 WKT 字符串为 GeoJSON dict。

        Args:
            wkt (str): WKT 格式字符串

        Returns:
            dict: GeoJSON dict

        Raises:
            ValueError: 未满足当前函数显式校验的约束时抛出。
        """
        match = cls._TYPE_RE.match(wkt or '')
        if not match:
            raise ValueError(f'非法 WKT: {wkt}')
        geom_type = match.group(1).upper()
        body = match.group(2).strip()

        if geom_type == 'GEOMETRYCOLLECTION':
            parts = cls._split_top_level(cls._strip_outer_parens(body))
            return {'type': 'GeometryCollection', 'geometries': [cls._parse_wkt(p) for p in parts]}
        if geom_type == 'POINT':
            return {'type': 'Point', 'coordinates': cls._parse_coord(cls._strip_outer_parens(body))}
        if geom_type == 'LINESTRING':
            return {'type': 'LineString', 'coordinates': cls._parse_coord_seq(cls._strip_outer_parens(body))}
        if geom_type == 'POLYGON':
            return {'type': 'Polygon', 'coordinates': cls._parse_ring_seq(cls._strip_outer_parens(body))}
        if geom_type == 'MULTIPOINT':
            parts = cls._split_top_level(cls._strip_outer_parens(body))
            return {'type': 'MultiPoint', 'coordinates': [cls._parse_coord(cls._strip_outer_parens(p)) for p in parts]}
        if geom_type == 'MULTILINESTRING':
            parts = cls._split_top_level(cls._strip_outer_parens(body))
            return {
                'type': 'MultiLineString',
                'coordinates': [cls._parse_coord_seq(cls._strip_outer_parens(p)) for p in parts],
            }
        if geom_type == 'MULTIPOLYGON':
            parts = cls._split_top_level(cls._strip_outer_parens(body))
            return {
                'type': 'MultiPolygon',
                'coordinates': [cls._parse_ring_seq(cls._strip_outer_parens(p)) for p in parts],
            }
        raise ValueError(f'不支持的 WKT 类型: {geom_type}')

    @staticmethod
    def _strip_outer_parens(text: str) -> str:
        """
        去除最外层的一对括号。

        Args:
            text (str): 待处理文本

        Returns:
            str: 去除括号后的文本
        """
        stripped = text.strip()
        if stripped.startswith('(') and stripped.endswith(')'):
            return stripped[1:-1].strip()
        return stripped

    @staticmethod
    def _split_top_level(text: str) -> list[str]:
        """
        按顶层逗号切分（忽略括号内的逗号）。

        Args:
            text (str): 待切分文本

        Returns:
            list[str]: 切分结果
        """
        parts: list[str] = []
        depth = 0
        buffer: list[str] = []
        for char in text:
            if char == '(':
                depth += 1
                buffer.append(char)
            elif char == ')':
                depth -= 1
                buffer.append(char)
            elif char == ',' and depth == 0:
                parts.append(''.join(buffer).strip())
                buffer = []
            else:
                buffer.append(char)
        if buffer:
            parts.append(''.join(buffer).strip())
        return [part for part in parts if part]

    @classmethod
    def _parse_coord(cls, text: str) -> list[float]:
        """
        解析单个坐标。

        Args:
            text (str): 坐标文本（如 ``121 31``）

        Returns:
            list[float]: 坐标数组
        """
        tokens = [token for token in re.split(r'[\s,]+', text.strip()) if token]
        return [float(token) for token in tokens]

    @classmethod
    def _parse_coord_seq(cls, text: str) -> list[list[float]]:
        """
        解析坐标序列。

        Args:
            text (str): 坐标序列文本

        Returns:
            list[list[float]]: 坐标数组列表
        """
        return [cls._parse_coord(part) for part in cls._split_top_level(text)]

    @classmethod
    def _parse_ring_seq(cls, text: str) -> list[list[list[float]]]:
        """
        解析坐标环序列。

        Args:
            text (str): 坐标环序列文本

        Returns:
            list[list[list[float]]]: 坐标环列表
        """
        return [cls._parse_coord_seq(cls._strip_outer_parens(part)) for part in cls._split_top_level(text)]
