"""
命令行工具模块：models。

公开接口（按定义顺序）:
    DetailSectionSnapshot: TUI 详情页单个分区快照。
    DetailPageSnapshot: TUI 详情页聚合快照。
    BrowserRecordSnapshot: TUI 浏览页单条记录快照。
        resolve_detail_sections: 获取当前记录详情分区，必要时按需加载并缓存。
    BrowserPageSnapshot: TUI 浏览页聚合快照。
    TuiAdapterModelRenderService: TUI 适配层模型渲染服务。
        extract_payload_message: 提取结果负载中的可读消息。
        build_empty_lines: 构建统一的空态文本行。
        build_loading_lines: 构建统一的加载中文本行。
        build_failure_lines: 为失败状态构建统一的可读文本行。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field

from cli.tui.copy import TUI_COPY
from cli.tui.search import PageFilterOption, PageSearchContext
from cli.utils import SHELL_TEXT_FORMATTER


@dataclass(frozen=True)
class DetailSectionSnapshot:
    """
    TUI 详情页单个分区快照。

    Attributes:
        title: 分区标题
        status: 分区状态
        lines: 分区正文文本行
    """

    title: str
    status: str
    lines: list[str]


@dataclass(frozen=True)
class DetailPageSnapshot:
    """
    TUI 详情页聚合快照。

    Attributes:
        title: 页面标题
        subtitle: 页面副标题
        sections: 页面分区列表
        search: 当前页面搜索上下文
    """

    title: str
    subtitle: str
    sections: list[DetailSectionSnapshot]
    search: PageSearchContext | None = None


@dataclass(frozen=True)
class BrowserRecordSnapshot:
    """
    TUI 浏览页单条记录快照。

    Attributes:
        key: 记录唯一标识
        title: 记录标题
        status: 记录状态
        summary: 记录摘要
        metadata_lines: 记录元信息文本行
        detail_sections: 记录联动详情分区列表
    """

    key: str
    title: str
    status: str
    summary: str
    metadata_lines: list[str]
    detail_sections: list[DetailSectionSnapshot]
    detail_loader: Callable[[], Awaitable[list[DetailSectionSnapshot]]] | None = None
    _cached_detail_sections: tuple[DetailSectionSnapshot, ...] | None = field(
        default=None,
        init=False,
        repr=False,
        compare=False,
    )

    async def resolve_detail_sections(self) -> list[DetailSectionSnapshot]:
        """
        获取当前记录详情分区，必要时按需加载并缓存。

        Returns:
            list[DetailSectionSnapshot]: 详情分区列表
        """
        if self.detail_loader is None:
            return self.detail_sections
        if self._cached_detail_sections is None:
            object.__setattr__(self, '_cached_detail_sections', tuple(await self.detail_loader()))
        return list(self._cached_detail_sections)


@dataclass(frozen=True)
class BrowserPageSnapshot:
    """
    TUI 浏览页聚合快照。

    Attributes:
        title: 页面标题
        subtitle: 页面副标题
        records: 可浏览记录列表
        shared_sections: 全局共享分区列表
        filters: 页面可用筛选项
        active_filter_key: 当前激活筛选键
        search: 当前页面搜索上下文
    """

    title: str
    subtitle: str
    records: list[BrowserRecordSnapshot]
    shared_sections: list[DetailSectionSnapshot]
    filters: list[PageFilterOption] = field(default_factory=list)
    active_filter_key: str | None = None
    search: PageSearchContext | None = None


class TuiAdapterModelRenderService:
    """
    TUI 适配层模型渲染服务。

    该对象集中封装结果负载摘要提取，以及空态、加载态、失败态文本行
    的统一构建逻辑，避免这些模块级辅助函数继续散落扩张。
    """

    @staticmethod
    def extract_payload_message(payload: dict[str, object] | None) -> str:
        """
        提取结果负载中的可读消息。

        Args:
            payload (dict[str, object] | None): 标准结果负载

        Returns:
            str: 摘要消息文本
        """
        if not isinstance(payload, dict):
            return '-'
        if payload.get('message'):
            return SHELL_TEXT_FORMATTER.truncate_text(payload.get('message', '-'), 120)
        if payload.get('error'):
            return SHELL_TEXT_FORMATTER.truncate_text(payload.get('error', '-'), 120)
        return '-'

    @staticmethod
    def build_empty_lines(
        *,
        empty_label: str,
        empty_value: str,
        detail: str,
        suggestion: str = TUI_COPY.build_empty_state_suggestion(),
    ) -> list[str]:
        """
        构建统一的空态文本行。

        Args:
            empty_label (str): 空态主字段名称
            empty_value (str): 空态主字段值
            detail (str): 空态说明
            suggestion (str): 建议操作

        Returns:
            list[str]: 空态文本行列表
        """
        return [
            TUI_COPY.build_state_section_title('status'),
            f'{empty_label}: {empty_value}',
            '',
            TUI_COPY.build_state_section_title('detail'),
            detail,
            '',
            TUI_COPY.build_state_section_title('suggestion'),
            suggestion,
        ]

    @staticmethod
    def build_loading_lines(
        *,
        loading_label: str,
        loading_value: str,
        detail: str,
        suggestion: str = TUI_COPY.build_loading_state_suggestion(),
    ) -> list[str]:
        """
        构建统一的加载中文本行。

        Args:
            loading_label (str): 加载态主字段名称
            loading_value (str): 加载态主字段值
            detail (str): 加载说明
            suggestion (str): 建议操作

        Returns:
            list[str]: 加载态文本行列表
        """
        return [
            TUI_COPY.build_state_section_title('status'),
            f'{loading_label}: {loading_value}',
            '',
            TUI_COPY.build_state_section_title('detail'),
            detail,
            '',
            TUI_COPY.build_state_section_title('suggestion'),
            suggestion,
        ]

    def build_failure_lines(
        self,
        payload: dict[str, object] | None,
        *,
        empty_label: str,
        empty_value: str,
    ) -> list[str]:
        """
        为失败状态构建统一的可读文本行。

        Args:
            payload (dict[str, object] | None): 标准结果负载
            empty_label (str): 主字段标签
            empty_value (str): 主字段兜底值

        Returns:
            list[str]: 失败状态文本行列表
        """
        lines = [
            TUI_COPY.build_state_section_title('status'),
            f'{empty_label}: {empty_value}',
            '',
            TUI_COPY.build_state_section_title('error'),
        ]
        if not isinstance(payload, dict):
            lines.append('结果消息: -')
            lines.extend(
                ['', TUI_COPY.build_state_section_title('suggestion'), TUI_COPY.build_failure_state_suggestion()]
            )
            return lines
        lines.append(f'结果消息: {self.extract_payload_message(payload)}')
        detail_lines: list[str] = []
        if payload.get('hint'):
            detail_lines.append(f'建议提示: {SHELL_TEXT_FORMATTER.truncate_text(payload.get("hint", "-"), 120)}')
        if payload.get('error'):
            detail_lines.append(f'错误信息: {SHELL_TEXT_FORMATTER.truncate_text(payload.get("error", "-"), 120)}')
        if payload.get('stderr'):
            detail_lines.append(f'标准错误: {SHELL_TEXT_FORMATTER.truncate_text(payload.get("stderr", "-"), 120)}')
        if payload.get('stdout'):
            detail_lines.append(f'标准输出: {SHELL_TEXT_FORMATTER.truncate_text(payload.get("stdout", "-"), 120)}')
        if detail_lines:
            lines.extend(['', TUI_COPY.build_state_section_title('diagnostic'), *detail_lines])
        lines.extend(['', TUI_COPY.build_state_section_title('suggestion'), TUI_COPY.build_failure_state_suggestion()])
        return lines


TUI_ADAPTER_MODEL_RENDERER = TuiAdapterModelRenderService()
