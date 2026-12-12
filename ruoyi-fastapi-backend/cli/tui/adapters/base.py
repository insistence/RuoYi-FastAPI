"""
命令行工具模块：base。

公开接口（按定义顺序）:
    BaseBrowserAdapter: TUI 浏览页适配基类。
        extract_page_rows: 从标准分页 JSON 负载中提取行数据。
        resolve_active_filter: 解析当前激活筛选项。
        resolve_search_context: 解析当前页面搜索上下文。
        build_failure_record: 构建底层命令失败时的兜底记录。
        build_empty_record: 构建当前页面没有可浏览记录时的空态记录。
        extract_payload_message: 提取结果负载中的可读消息。
    BaseDetailAdapter: TUI 详情页适配基类。
        filter_sections: 按搜索词过滤详情分区列表。
        resolve_search_context: 解析当前详情页搜索上下文。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Sequence
from typing import Any

from cli.tui.adapters.models import (
    TUI_ADAPTER_MODEL_RENDERER,
    BrowserRecordSnapshot,
    DetailSectionSnapshot,
)
from cli.tui.copy import TUI_COPY
from cli.tui.search import TUI_SEARCH_SERVICE, PageFilterOption, PageSearchContext
from cli.utils import SHELL_TEXT_FORMATTER


class BaseBrowserAdapter:
    """
    TUI 浏览页适配基类。

    Attributes:
        page_title: 浏览页标题
        search_view_key: 搜索上下文对应的页面键
        filter_options: 页面支持的筛选项
    """

    def __init__(
        self,
        *,
        page_title: str,
        search_view_key: str,
        filter_options: Sequence[PageFilterOption],
    ) -> None:
        """
        初始化浏览页适配基类。

        Args:
            page_title (str): 浏览页标题
            search_view_key (str): 搜索上下文对应的页面键
            filter_options (Sequence[PageFilterOption]): 页面支持的筛选项

        Returns:
            None: None
        """
        self.page_title = page_title
        self.search_view_key = search_view_key
        self.filter_options = tuple(filter_options)

    @staticmethod
    def extract_page_rows(payload: dict[str, Any] | None) -> list[dict[str, Any]]:
        """
        从标准分页 JSON 负载中提取行数据。

        Args:
            payload (dict[str, Any] | None): 标准分页结果负载

        Returns:
            list[dict[str, Any]]: 行数据列表
        """
        page_payload = payload.get('page') if isinstance(payload, dict) else None
        rows = page_payload.get('rows') if isinstance(page_payload, dict) else None
        if not isinstance(rows, list):
            return []
        return [row for row in rows if isinstance(row, dict)]

    def resolve_active_filter(self, filter_key: str) -> PageFilterOption:
        """
        解析当前激活筛选项。

        Args:
            filter_key (str): 筛选键

        Returns:
            PageFilterOption: 已解析的筛选项
        """
        return TUI_SEARCH_SERVICE.resolve_filter_option(self.filter_options, filter_key) or self.filter_options[0]

    def resolve_search_context(self, query: str) -> PageSearchContext:
        """
        解析当前页面搜索上下文。

        Args:
            query (str): 搜索词

        Returns:
            PageSearchContext: 搜索上下文
        """
        return TUI_SEARCH_SERVICE.resolve_search_context(self.search_view_key, query)

    def build_failure_record(
        self,
        *,
        key: str,
        subject: str,
        section_subject: str,
        payload: dict[str, Any] | None,
    ) -> BrowserRecordSnapshot:
        """
        构建底层命令失败时的兜底记录。

        Args:
            key (str): 记录键
            subject (str): 页面主体名称
            section_subject (str): 失败分区名称
            payload (dict[str, Any] | None): 失败结果负载

        Returns:
            BrowserRecordSnapshot: 浏览记录快照
        """
        return BrowserRecordSnapshot(
            key=key,
            title=TUI_COPY.build_unavailable_record_title(subject),
            status='fail',
            summary=SHELL_TEXT_FORMATTER.truncate_text(self.extract_payload_message(payload), 64),
            metadata_lines=[],
            detail_sections=[
                DetailSectionSnapshot(
                    title=TUI_COPY.build_load_failure_section_title(section_subject),
                    status='fail',
                    lines=TUI_ADAPTER_MODEL_RENDERER.build_failure_lines(
                        payload, empty_label=section_subject, empty_value='不可用'
                    ),
                )
            ],
        )

    def build_empty_record(
        self,
        *,
        key: str,
        subject: str,
        empty_label: str,
        has_source_rows: bool,
        filtered_summary: str,
        empty_summary: str,
        filtered_empty_value: str,
        empty_empty_value: str,
        filtered_detail: str,
        empty_detail: str,
    ) -> BrowserRecordSnapshot:
        """
        构建当前页面没有可浏览记录时的空态记录。

        Args:
            key (str): 记录键
            subject (str): 记录主体名称
            empty_label (str): 空态主字段名称
            has_source_rows (bool): 是否存在未筛选前的源数据
            filtered_summary (str): 有源数据但当前筛选无结果时的摘要
            empty_summary (str): 源数据本身为空时的摘要
            filtered_empty_value (str): 有源数据但当前筛选无结果时的空态值
            empty_empty_value (str): 源数据本身为空时的空态值
            filtered_detail (str): 有源数据但当前筛选无结果时的说明
            empty_detail (str): 源数据本身为空时的说明

        Returns:
            BrowserRecordSnapshot: 浏览记录快照
        """
        summary = filtered_summary if has_source_rows else empty_summary
        empty_value = filtered_empty_value if has_source_rows else empty_empty_value
        detail = filtered_detail if has_source_rows else empty_detail
        return BrowserRecordSnapshot(
            key=key,
            title=TUI_COPY.build_empty_record_title(subject),
            status='info',
            summary=TUI_COPY.build_empty_record_summary(summary),
            metadata_lines=[],
            detail_sections=[
                DetailSectionSnapshot(
                    title=TUI_COPY.build_empty_record_title(subject),
                    status='info',
                    lines=TUI_ADAPTER_MODEL_RENDERER.build_empty_lines(
                        empty_label=empty_label,
                        empty_value=empty_value,
                        detail=detail,
                    ),
                )
            ],
        )

    @staticmethod
    def extract_payload_message(payload: dict[str, object] | None) -> str:
        """
        提取结果负载中的可读消息。

        Args:
            payload (dict[str, object] | None): 标准结果负载

        Returns:
            str: 摘要消息文本
        """
        return TUI_ADAPTER_MODEL_RENDERER.extract_payload_message(payload)


class BaseDetailAdapter:
    """
    TUI 详情页适配基类。

    Attributes:
        page_title: 详情页标题
        search_view_key: 搜索上下文对应的页面键
        default_suggestions: 默认搜索建议
    """

    def __init__(
        self,
        *,
        page_title: str,
        search_view_key: str,
        default_suggestions: Sequence[str],
    ) -> None:
        """
        初始化详情页适配基类。

        Args:
            page_title (str): 详情页标题
            search_view_key (str): 搜索上下文对应的页面键
            default_suggestions (Sequence[str]): 默认搜索建议

        Returns:
            None: None
        """
        self.page_title = page_title
        self.search_view_key = search_view_key
        self.default_suggestions = tuple(default_suggestions)

    def filter_sections(
        self,
        sections: Sequence[DetailSectionSnapshot],
        query: str,
    ) -> list[DetailSectionSnapshot]:
        """
        按搜索词过滤详情分区列表。

        Args:
            sections (Sequence[DetailSectionSnapshot]): 原始详情分区列表
            query (str): 搜索词

        Returns:
            list[DetailSectionSnapshot]: 过滤后的分区列表
        """
        return TUI_SEARCH_SERVICE.filter_detail_sections(list(sections), query)  # type: ignore[arg-type]

    def resolve_search_context(self, query: str) -> PageSearchContext:
        """
        解析当前详情页搜索上下文。

        Args:
            query (str): 搜索词

        Returns:
            PageSearchContext: 搜索上下文
        """
        return TUI_SEARCH_SERVICE.resolve_search_context(
            self.search_view_key,
            query,
            default_suggestions=list(self.default_suggestions),
        )
