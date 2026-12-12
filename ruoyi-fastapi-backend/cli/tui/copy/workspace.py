"""
命令行工具模块：workspace。

公开接口（按定义顺序）:
    TuiWorkspaceCopyMixin: TUI 工作区与状态文案混入。
        build_workspace_label: 根据工作台标签标识构建文案。
        build_workspace_title: 根据工作台标题标识构建文案。
        build_workspace_empty_text: 根据工作台空态标识构建文案。
        build_status_panel_empty_text: 构建状态面板空态提示文案。
        build_signal_rail_empty_text: 构建信号带空态提示文案。
        build_more_detail_hint: 构建查看更多提示文案。
        build_empty_state_suggestion: 构建通用空态建议文案。
        build_loading_state_suggestion: 构建通用加载态建议文案。
        build_failure_state_suggestion: 构建通用失败态建议文案。
        build_dashboard_failure_suggestion: 构建首页失败态建议文案。
        build_dashboard_empty_suggestion: 构建首页空态建议文案。
        build_state_section_title: 根据状态区块标识构建标题文案。
        build_dashboard_hero_title: 构建首页 Hero 标题文案。
        build_dashboard_hero_subtitle: 构建首页 Hero 副标题文案。
        build_browser_empty_record_copy: 根据字段标识构建浏览页空记录文案。
        build_browser_loading_copy: 根据字段标识构建浏览页加载占位文案。
        build_detail_empty_section_copy: 根据字段标识构建详情页空态文案。
        build_refresh_page_suggestion: 构建详情页场景下的统一建议操作文案。
        build_dashboard_page_suggestion: 构建首页总览面板场景下的统一建议操作文案。
        build_unavailable_record_title: 构建浏览页失败兜底记录标题。
        build_load_failure_section_title: 构建浏览页失败兜底分区标题。
        build_empty_record_title: 构建浏览页空记录标题。
        build_unavailable_subtitle: 构建浏览页数据不可用副标题。
        build_empty_record_summary: 构建浏览页空记录摘要。
        build_loaded_collection_subtitle: 构建浏览页“已加载”副标题。
        build_summary_with_message: 构建带结果摘要补充的副标题。
        build_count_detail_subtitle: 构建带数量的详情页副标题。
        build_value_detail_subtitle: 构建带单值信息的详情页副标题。
        build_workspace_hero_lines: 构建工作区顶部摘要文本行。
        build_navigation_item_lines: 构建左侧导航项文案。
        build_section_item_lines: 构建详情页分区导航项文案。
        build_record_item_lines: 构建浏览页记录导航项文案。
        build_section_detail_lines: 构建详情页右侧分区内容文案。
        build_browser_action_panel_lines: 构建浏览页动作面板文案。
        build_status_panel_text: 构建状态面板渲染文本。
        build_metric_panel_text: 构建指标卡渲染文本。
        build_signal_rail_text: 构建首页信号带渲染文本。
        build_workspace_header_lines: 构建工作区顶部状态栏文本行。
        build_dashboard_signal_lines: 构建首页信号带文案。
        build_dashboard_summary_text: 构建首页摘要文本。
        build_detail_summary_text: 构建详情页摘要文本。
        build_browser_summary_text: 构建浏览页摘要文本。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from cli.tui.copy.fragments import (
    ACTION_HINT_COPY,
    BROWSER_ACTION_PANEL_COPY,
    BROWSER_EMPTY_RECORD_COPY,
    BROWSER_LOADING_COPY,
    DASHBOARD_HERO_COPY,
    DETAIL_EMPTY_SECTION_COPY,
    GENERAL_COPY,
    METRIC_COPY,
    SIGNAL_RAIL_COPY,
    STATE_SECTION_TITLES,
    STATE_SUGGESTIONS,
    STATUS_PANEL_COPY,
    WORKSPACE_EMPTY_TEXTS,
    WORKSPACE_LABELS,
    WORKSPACE_TITLES,
)


class TuiWorkspaceCopyMixin:
    """TUI 工作区与状态文案混入。"""

    @staticmethod
    def build_workspace_label(label_key: str) -> str:
        """
        根据工作台标签标识构建文案。

        Args:
            label_key (str): 标签标识

        Returns:
            str: 标签文案
        """
        normalized_key = str(label_key).strip().lower()
        return WORKSPACE_LABELS.get(normalized_key, normalized_key)

    @staticmethod
    def build_workspace_title(title_key: str) -> str:
        """
        根据工作台标题标识构建文案。

        Args:
            title_key (str): 标题标识

        Returns:
            str: 标题文案
        """
        normalized_key = str(title_key).strip().lower()
        return WORKSPACE_TITLES.get(normalized_key, normalized_key)

    @staticmethod
    def build_workspace_empty_text(text_key: str) -> str:
        """
        根据工作台空态标识构建文案。

        Args:
            text_key (str): 空态标识

        Returns:
            str: 空态文案
        """
        normalized_key = str(text_key).strip().lower()
        return WORKSPACE_EMPTY_TEXTS.get(normalized_key, normalized_key)

    @staticmethod
    def build_status_panel_empty_text() -> str:
        """
        构建状态面板空态提示文案。

        Returns:
            str: 空态提示文案
        """
        return STATUS_PANEL_COPY['empty']

    @staticmethod
    def build_signal_rail_empty_text() -> str:
        """
        构建信号带空态提示文案。

        Returns:
            str: 空态提示文案
        """
        return SIGNAL_RAIL_COPY['empty']

    @staticmethod
    def build_more_detail_hint() -> str:
        """
        构建查看更多提示文案。

        Returns:
            str: 提示文案
        """
        return GENERAL_COPY['more_detail_hint']

    @staticmethod
    def build_empty_state_suggestion() -> str:
        """
        构建通用空态建议文案。

        Returns:
            str: 建议文案
        """
        return STATE_SUGGESTIONS['empty']

    @staticmethod
    def build_loading_state_suggestion() -> str:
        """
        构建通用加载态建议文案。

        Returns:
            str: 建议文案
        """
        return STATE_SUGGESTIONS['loading']

    @staticmethod
    def build_failure_state_suggestion() -> str:
        """
        构建通用失败态建议文案。

        Returns:
            str: 建议文案
        """
        return STATE_SUGGESTIONS['failure']

    @staticmethod
    def build_dashboard_failure_suggestion() -> str:
        """
        构建首页失败态建议文案。

        Returns:
            str: 建议文案
        """
        return STATE_SUGGESTIONS['dashboard_failure']

    @staticmethod
    def build_dashboard_empty_suggestion() -> str:
        """
        构建首页空态建议文案。

        Returns:
            str: 建议文案
        """
        return STATE_SUGGESTIONS['dashboard_empty']

    @staticmethod
    def build_state_section_title(title_key: str) -> str:
        """
        根据状态区块标识构建标题文案。

        Args:
            title_key (str): 区块标识

        Returns:
            str: 标题文案
        """
        normalized_key = str(title_key).strip().lower()
        return STATE_SECTION_TITLES.get(normalized_key, normalized_key)

    @staticmethod
    def build_dashboard_hero_title() -> str:
        """
        构建首页 Hero 标题文案。

        Returns:
            str: 标题文案
        """
        return DASHBOARD_HERO_COPY['title']

    @staticmethod
    def build_dashboard_hero_subtitle() -> str:
        """
        构建首页 Hero 副标题文案。

        Returns:
            str: 副标题文案
        """
        return DASHBOARD_HERO_COPY['subtitle']

    @staticmethod
    def build_browser_empty_record_copy(field_key: str) -> str:
        """
        根据字段标识构建浏览页空记录文案。

        Args:
            field_key (str): 字段标识

        Returns:
            str: 文案
        """
        normalized_key = str(field_key).strip().lower()
        return BROWSER_EMPTY_RECORD_COPY.get(normalized_key, normalized_key)

    @staticmethod
    def build_browser_loading_copy(field_key: str) -> str:
        """
        根据字段标识构建浏览页加载占位文案。

        Args:
            field_key (str): 字段标识

        Returns:
            str: 文案
        """
        normalized_key = str(field_key).strip().lower()
        return BROWSER_LOADING_COPY.get(normalized_key, normalized_key)

    @staticmethod
    def build_detail_empty_section_copy(field_key: str) -> str:
        """
        根据字段标识构建详情页空态文案。

        Args:
            field_key (str): 字段标识

        Returns:
            str: 文案
        """
        normalized_key = str(field_key).strip().lower()
        return DETAIL_EMPTY_SECTION_COPY.get(normalized_key, normalized_key)

    @staticmethod
    def build_refresh_page_suggestion(page_name: str, detail: str) -> str:
        """
        构建详情页场景下的统一建议操作文案。

        Args:
            page_name (str): 页面名称
            detail (str): 后续动作描述

        Returns:
            str: 建议文案
        """
        return f'可按 [R] 刷新，或进入{page_name}页面{detail}'

    @staticmethod
    def build_dashboard_page_suggestion(page_name: str, detail: str) -> str:
        """
        构建首页总览面板场景下的统一建议操作文案。

        Args:
            page_name (str): 页面名称
            detail (str): 后续动作描述

        Returns:
            str: 建议文案
        """
        return f'按 [R] 刷新，或进入{page_name}页面{detail}'

    @staticmethod
    def build_unavailable_record_title(resource_name: str) -> str:
        """
        构建浏览页失败兜底记录标题。

        Args:
            resource_name (str): 资源名称

        Returns:
            str: 标题文本
        """
        return f'{resource_name}数据暂不可用'

    @staticmethod
    def build_load_failure_section_title(resource_name: str) -> str:
        """
        构建浏览页失败兜底分区标题。

        Args:
            resource_name (str): 资源名称

        Returns:
            str: 分区标题
        """
        return f'{resource_name}加载失败'

    @staticmethod
    def build_empty_record_title(resource_name: str) -> str:
        """
        构建浏览页空记录标题。

        Args:
            resource_name (str): 资源名称

        Returns:
            str: 标题文本
        """
        return f'暂无{resource_name}'

    @staticmethod
    def build_unavailable_subtitle(resource_name: str, message: str) -> str:
        """
        构建浏览页数据不可用副标题。

        Args:
            resource_name (str): 资源名称
            message (str): 错误摘要

        Returns:
            str: 副标题文本
        """
        return f'{resource_name}数据不可用：{message}'

    @staticmethod
    def build_empty_record_summary(detail: str) -> str:
        """
        构建浏览页空记录摘要。

        Args:
            detail (str): 摘要说明

        Returns:
            str: 摘要文本
        """
        return detail

    @staticmethod
    def build_loaded_collection_subtitle(
        count: int,
        unit: str,
        detail: str,
    ) -> str:
        """
        构建浏览页“已加载”副标题。

        Args:
            count (int): 数量
            unit (str): 单位
            detail (str): 补充说明

        Returns:
            str: 副标题文本
        """
        return f'已加载 {count} {unit}，{detail}'

    @staticmethod
    def build_summary_with_message(summary: str, message: str) -> str:
        """
        构建带结果摘要补充的副标题。

        Args:
            summary (str): 主摘要
            message (str): 结果消息

        Returns:
            str: 副标题文本
        """
        return f'{summary} | {message}'

    @staticmethod
    def build_count_detail_subtitle(
        prefix: str,
        count: int,
        unit: str,
        suffix: str,
    ) -> str:
        """
        构建带数量的详情页副标题。

        Args:
            prefix (str): 前缀文本
            count (int): 数量
            unit (str): 数量单位
            suffix (str): 后缀文本

        Returns:
            str: 副标题文本
        """
        return f'{prefix} {count} {unit}{suffix}'

    @staticmethod
    def build_value_detail_subtitle(
        prefix: str,
        value: str,
        suffix: str,
    ) -> str:
        """
        构建带单值信息的详情页副标题。

        Args:
            prefix (str): 前缀文本
            value (str): 值文本
            suffix (str): 后缀文本

        Returns:
            str: 副标题文本
        """
        return f'{prefix} {value}{suffix}'

    @staticmethod
    def build_workspace_hero_lines(
        *,
        view_label: str,
        title: str,
        subtitle: str,
        env: str,
        summary: str,
        refreshed_at: str,
        shortcut_hint: str,
    ) -> list[str]:
        """
        构建工作区顶部摘要文本行。

        Args:
            view_label (str): 当前页面显示名称
            title (str): 页面标题
            subtitle (str): 页面副标题
            env (str): 当前环境
            summary (str): 页面摘要
            refreshed_at (str): 刷新时间
            shortcut_hint (str): 快捷键提示

        Returns:
            list[str]: 文本行列表
        """
        return [
            f'[{view_label} 控制台]',
            title,
            subtitle,
            '',
            f'运行环境 · {env}',
            f'当前页面 · {view_label}',
            f'运行摘要 · {summary}',
            f'操作提示 · {shortcut_hint}',
            f'最近刷新 · {refreshed_at}',
        ]

    @staticmethod
    def build_navigation_item_lines(
        index: int,
        label: str,
        shortcut: str,
        description: str,
    ) -> list[str]:
        """
        构建左侧导航项文案。

        Args:
            index (int): 导航索引
            label (str): 导航标题
            shortcut (str): 快捷键
            description (str): 导航说明

        Returns:
            list[str]: 文本行列表
        """
        return [
            f'▌ {WORKSPACE_LABELS["menu"]} {index + 1:02d} · {label}',
            f'│ {WORKSPACE_LABELS["shortcut"]} [{shortcut.upper()}] · {description}',
        ]

    @staticmethod
    def build_section_item_lines(
        index: int,
        title: str,
        status_badge: str,
        preview: str,
    ) -> list[str]:
        """
        构建详情页分区导航项文案。

        Args:
            index (int): 分区索引
            title (str): 分区标题
            status_badge (str): 状态徽标
            preview (str): 预览文本

        Returns:
            list[str]: 文本行列表
        """
        return [
            f'▌ {WORKSPACE_LABELS["section"]} {index + 1:02d} · {title}',
            f'│ {status_badge} {preview}',
        ]

    @staticmethod
    def build_record_item_lines(
        index: int,
        title: str,
        status_badge: str,
        summary: str,
    ) -> list[str]:
        """
        构建浏览页记录导航项文案。

        Args:
            index (int): 记录索引
            title (str): 记录标题
            status_badge (str): 状态徽标
            summary (str): 记录摘要

        Returns:
            list[str]: 文本行列表
        """
        return [
            f'▌ {WORKSPACE_LABELS["record"]} {index + 1:02d} · {title}',
            f'│ {status_badge} {summary}',
        ]

    @staticmethod
    def build_section_detail_lines(
        title: str,
        status_label: str,
        status_badge: str,
        body: str,
    ) -> list[str]:
        """
        构建详情页右侧分区内容文案。

        Args:
            title (str): 分区标题
            status_label (str): 分区状态
            status_badge (str): 状态徽标
            body (str): 主体文本

        Returns:
            list[str]: 文本行列表
        """
        return [
            f'{status_badge} {title}',
            f'{WORKSPACE_LABELS["status"]} · {status_label}',
            '',
            body,
        ]

    @staticmethod
    def build_browser_action_panel_lines(action_lines: list[str], feedback_lines: list[str]) -> list[str]:
        """
        构建浏览页动作面板文案。

        Args:
            action_lines (list[str]): 可执行动作文本
            feedback_lines (list[str]): 最近动作反馈文本

        Returns:
            list[str]: 文本行列表
        """
        lines = [
            BROWSER_ACTION_PANEL_COPY['action_section_title'],
            *[f'> {line}' for line in action_lines],
            '',
            BROWSER_ACTION_PANEL_COPY['operation_section_title'],
        ]
        lines.extend(ACTION_HINT_COPY['operation_hint_lines'])
        if feedback_lines:
            lines.extend(
                [
                    '',
                    BROWSER_ACTION_PANEL_COPY['recent_action_section_title'],
                    *[f'> {line}' for line in feedback_lines],
                ]
            )
        return lines

    @staticmethod
    def build_status_panel_text(
        title: str,
        status_code: str,
        status_label: str,
        body: str,
    ) -> str:
        """
        构建状态面板渲染文本。

        Args:
            title (str): 面板标题
            status_code (str): 状态码
            status_label (str): 状态标签
            body (str): 面板正文

        Returns:
            str: 渲染文本
        """
        return f'{status_code} {title}\n{WORKSPACE_LABELS["status"]} · {status_label}\n\n{body}'

    @staticmethod
    def build_metric_panel_text(
        title: str,
        value: str,
        status_code: str,
        status_label: str,
        hint: str,
    ) -> str:
        """
        构建指标卡渲染文本。

        Args:
            title (str): 指标标题
            value (str): 指标值
            status_code (str): 状态码
            status_label (str): 状态标签
            hint (str): 提示文本

        Returns:
            str: 渲染文本
        """
        return (
            f'{METRIC_COPY["label"]} · {title}\n'
            f'────────────────────────\n'
            f'{METRIC_COPY["value_label"]} · {value}\n'
            f'{WORKSPACE_LABELS["status"]} · {status_code} / {status_label}\n'
            f'{METRIC_COPY["hint_label"]} · {hint}'
        )

    @staticmethod
    def build_signal_rail_text(pulse: str, body: str) -> str:
        """
        构建首页信号带渲染文本。

        Args:
            pulse (str): 当前脉冲字符
            body (str): 主体文本

        Returns:
            str: 渲染文本
        """
        return '\n'.join(
            [
                f'{SIGNAL_RAIL_COPY["title"]} {pulse}',
                '────────────────────────',
                body or SIGNAL_RAIL_COPY['empty'],
            ]
        )

    @staticmethod
    def build_workspace_header_lines(
        *,
        env: str,
        view_label: str,
        timestamp: str,
        shortcut_hint: str,
    ) -> list[str]:
        """
        构建工作区顶部状态栏文本行。

        Args:
            env (str): 当前环境
            view_label (str): 当前页面显示名称
            timestamp (str): 当前时间
            shortcut_hint (str): 快捷键提示

        Returns:
            list[str]: 文本行列表
        """
        return [
            f'RuoYi 控制台 · 环境 {env.upper()} · 页面 {view_label}',
            f'快捷键 · {shortcut_hint}  时间 {timestamp}',
        ]

    @staticmethod
    def build_dashboard_signal_lines(
        *,
        status_track: str,
        fail_count: int,
        warn_count: int,
        ok_count: int,
        total_count: int,
        navigation_shortcut_hint: str,
    ) -> list[str]:
        """
        构建首页信号带文案。

        Args:
            status_track (str): 面板状态轨迹
            fail_count (int): 失败数量
            warn_count (int): 警告数量
            ok_count (int): 正常数量
            total_count (int): 总数量
            navigation_shortcut_hint (str): 页面快捷键提示

        Returns:
            list[str]: 文本行列表
        """
        return [
            f'面板轨迹 · {status_track or "-"}',
            f'风险分布 · 失败 {fail_count:02d}  警告 {warn_count:02d}  正常 {ok_count:02d}  合计 {total_count:02d}',
            f'快捷入口 · 页面 {navigation_shortcut_hint}',
        ]

    @staticmethod
    def build_dashboard_summary_text(
        total_count: int,
        ok_count: int,
        warn_count: int,
        fail_count: int,
    ) -> str:
        """
        构建首页摘要文本。

        Args:
            total_count (int): 面板总数
            ok_count (int): 正常数量
            warn_count (int): 警告数量
            fail_count (int): 失败数量

        Returns:
            str: 摘要文本
        """
        posture = '存在风险' if fail_count else '需要关注' if warn_count else '运行稳定'
        return (
            f'当前态势：{posture}。共 {total_count} 个面板，正常 {ok_count} 个，'
            f'警告 {warn_count} 个，失败 {fail_count} 个。'
        )

    @staticmethod
    def build_detail_summary_text(
        total_count: int,
        ok_count: int,
        warn_count: int,
        fail_count: int,
    ) -> str:
        """
        构建详情页摘要文本。

        Args:
            total_count (int): 分区总数
            ok_count (int): 正常数量
            warn_count (int): 警告数量
            fail_count (int): 失败数量

        Returns:
            str: 摘要文本
        """
        return (
            f'当前页共 {total_count} 个分区，正常 {ok_count} 个，警告 {warn_count} 个，失败 {fail_count} 个。'
            '左侧上下切页，左右切换当前焦点区域。'
        )

    @staticmethod
    def build_browser_summary_text(
        total_count: int,
        ok_count: int,
        warn_count: int,
        fail_count: int,
        action_hint: str,
    ) -> str:
        """
        构建浏览页摘要文本。

        Args:
            total_count (int): 记录总数
            ok_count (int): 正常数量
            warn_count (int): 警告数量
            fail_count (int): 失败数量
            action_hint (str): 动作提示文案

        Returns:
            str: 摘要文本
        """
        return (
            f'当前页共 {total_count} 条记录，正常 {ok_count} 条，警告 {warn_count} 条，失败 {fail_count} 条。'
            f'切换记录后，右侧会联动展示概览与分区详情。{action_hint}'
        )
