"""
空间图形处理类。

对应 Java: com.zgis.module.bas.bean.CxGeom。

公开接口（按定义顺序）:
    CxGeom: geom 图形处理相关。
        get_wkt: 获取 WKT 格式的字符串。
        get_wkt_type: 获取几何对象的类型。
        get_geom: 获取数据库特定的几何对象字符串。
        get_buffer_geom: 获取数据库特定的缓冲几何对象字符串。
        get_range_query: 获取范围查询字符串。
        get_buffer_query: 获取缓冲查询字符串。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from __future__ import annotations

from module_zgis_data.constant.cx_consts import CxConsts
from module_zgis_data.utils.cx_wkt import CxWKT


class CxGeom:
    """geom 图形处理相关。"""

    def __init__(
        self,
        db_id: str,
        srid: int,
        coor: str,
    ) -> None:
        """
        构造函数，初始化 CxGeom 对象。

        对应 Java 构造器：public CxGeom(String dbId, int srid, String geoJson)。

        Args:
            db_id (str): 数据库标识符，用于确定数据库类型
            srid (int): 空间参考系统标识符
            coor (str): GeoJSON 格式的字符串

        Returns:
            None: None
        """
        self.db_id = db_id
        self.srid = srid
        self.wkt: str | None = CxWKT.json_to_wkt(coor)

    def get_wkt(self) -> str | None:
        """
        获取 WKT 格式的字符串。

        对应 Java 方法：public String getWKT()。

        Returns:
            str | None: WKT 格式的字符串
        """
        return self.wkt

    def get_wkt_type(self) -> str:
        """
        获取几何对象的类型。

        对应 Java 方法：public String getWKTType()。

        Returns:
            str: 几何对象的类型（POINT、LINE、POLYGON）
        """
        wkt = self.wkt or ''
        type_ = ''
        if wkt.find('POINT') == 0:
            type_ = 'POINT'
        elif wkt.find('LINESTRING') == 0:
            type_ = 'LINE'
        elif wkt.find('POLYGON') == 0:
            type_ = 'POLYGON'

        return type_

    def get_geom(self) -> str | None:
        """
        获取数据库特定的几何对象字符串。

        对应 Java 方法：public String getGeom()。

        Returns:
            str | None: 数据库特定的几何对象字符串
        """
        geom = None
        if self.db_id == CxConsts.ORACLE:
            geom = f"MDSYS.SDO_GEOMETRY('{self.wkt}',{self.srid})"
        elif self.db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL, CxConsts.DM8):
            geom = f"ST_GeomFromText('{self.wkt}',{self.srid})"
        elif self.db_id == CxConsts.SQLSERVER:
            geom = f"geometry::STGeomFromText(geometry::STGeomFromText('{self.wkt}',{self.srid})"

        return geom

    def get_buffer_geom(self, r: float) -> str | None:
        """
        获取数据库特定的缓冲几何对象字符串。

        对应 Java 方法：public String getBufferGeom(double r)。

        Args:
            r (float): 缓冲半径

        Returns:
            str | None: 数据库特定的缓冲几何对象字符串
        """
        geom = None
        if self.db_id == CxConsts.ORACLE:
            geom = f"MDSYS.SDO_GEOMETRY('{self.wkt}',{self.srid})"
        elif self.db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL):
            type_ = self.get_wkt_type()
            if type_ == 'POINT':
                geom = f"ST_SetSRID(ST_Buffer(ST_GeomFromText('{self.wkt}',{self.srid}),{r},'quad_segs=8'),{self.srid})"
            elif type_ in {'LINE', 'POLYGON'}:
                geom = (
                    f"ST_SetSRID(ST_Buffer(ST_GeomFromText('{self.wkt}',{self.srid}),{r},"
                    f"'endcap=round join=round'),{self.srid})"
                )
        elif self.db_id == CxConsts.DM8:
            geom = f"ST_SetSRID(ST_Buffer(ST_GeomFromText('{self.wkt}',{self.srid}),{r}),{self.srid})"
        elif self.db_id == CxConsts.SQLSERVER:
            geom = f"geometry::STGeomFromText(geometry::STGeomFromText('{self.wkt}',{self.srid})"

        return geom

    def get_range_query(self, geom: str) -> str | None:
        """
        获取范围查询字符串。

        对应 Java 方法：public String getRangeQuery(String geom)。

        Args:
            geom (str): 几何对象字符串

        Returns:
            str | None: 范围查询字符串
        """
        query = None
        if self.db_id == CxConsts.ORACLE:
            query = f"SDO_RELATE(geom,{geom},'MASK=ANYINTERACT QUERYTYPE=WINDOW')='TRUE'"
        elif self.db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL, CxConsts.DM8):
            query = f'ST_Intersects(geom,{geom})'
        elif self.db_id == CxConsts.SQLSERVER:
            query = f'{geom}.STContains(geom) = 1'

        return query

    def get_buffer_query(
        self,
        geom: str,
        r: float,
    ) -> str | None:
        """
        获取缓冲查询字符串。

        对应 Java 方法：public String getBufferQuery(String geom, double r)。

        Args:
            geom (str): 几何对象字符串
            r (float): 缓冲半径

        Returns:
            str | None: 缓冲查询字符串
        """
        query = None
        if self.db_id == CxConsts.ORACLE:
            query = f"SDO_WITHIN_DISTANCE(GEOM,{geom}, 'DISTANCE={r} UNIT=M') = 'TRUE'"
        elif self.db_id in (CxConsts.MYSQL, CxConsts.POSTGRESQL, CxConsts.DM8):
            query = f'ST_Intersects(geom,{geom})'
        elif self.db_id == CxConsts.SQLSERVER:
            query = f'{geom}.STContains(geom) = 1'

        return query
