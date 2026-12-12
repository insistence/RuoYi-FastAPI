"""
命令行工具模块：builders。

公开接口（按定义顺序）:
    TuiActionSpecFactory: TUI 动作规格构建器。
        parse_record_suffix: 从记录键中提取指定前缀后的标识。
        build_action_preview_lines: 构建统一的动作预览文本。
        build_action: 构建标准进程内动作。
    TuiActionTemplate: TUI 动作模板。
        build: 根据当前页面上下文构建动作定义。
    TuiActionTemplateSupport: TUI 动作模板共享构建支持。
        build_scope_purpose_summary: 构建通用的作用范围与目的摘要。
        extract_job_id: 从任务记录中提取任务 ID。
        require_record_title: 提取记录标题作为命令目标。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass

from cli.tui.actions.models import (
    ActionParameterBuilder,
    ActionSummaryBuilder,
    ActionTextBuilder,
    TuiActionSpec,
)
from cli.tui.adapters.models import BrowserRecordSnapshot
from cli.tui.copy import TUI_COPY


@dataclass(frozen=True)
class TuiActionSpecFactory:
    """
    TUI 动作规格构建器。

    该对象负责统一构建动作预览文本与 `TuiActionSpec`，
    避免各动作函数继续手工拼接重复的预览和规格对象。
    """

    @staticmethod
    def parse_record_suffix(record: BrowserRecordSnapshot, prefix: str) -> str:
        """
        从记录键中提取指定前缀后的标识。

        Args:
            record (BrowserRecordSnapshot): 浏览记录
            prefix (str): 键名前缀

        Returns:
            str: 后缀标识
        """
        raw_key = str(record.key).strip()
        token_prefix = f'{prefix}:'
        if not raw_key.startswith(token_prefix):
            return ''
        return raw_key[len(token_prefix) :].strip()

    def build_action_preview_lines(
        self,
        *,
        action_id: str,
        env: str,
        summary_lines: list[str],
        consequence_text: str = TUI_COPY.build_action_consequence_text('preview'),
    ) -> list[str]:
        """
        构建统一的动作预览文本。

        Args:
            env (str): 当前运行环境
            summary_lines (list[str]): 业务摘要文本
            action_id (str): 进程内动作标识
            consequence_text (str): 结果影响说明

        Returns:
            list[str]: 预览文本
        """
        return [
            TUI_COPY.build_action_preview_title('summary'),
            *summary_lines,
            '',
            TUI_COPY.build_action_preview_title('env'),
            TUI_COPY.build_labeled_value_line(TUI_COPY.build_action_preview_field_label('target_env'), env),
            '',
            TUI_COPY.build_action_preview_title('command'),
            f'进程内运行时动作 · {action_id}',
            '',
            TUI_COPY.build_action_preview_title('consequence'),
            consequence_text,
        ]

    def build_action(
        self,
        *,
        action_id: str,
        label: str,
        parameters: dict[str, object],
        env: str,
        summary_lines: list[str],
        preview_title: str | None = None,
        consequence_text: str = TUI_COPY.build_action_consequence_text('preview'),
        refresh_view: bool = True,
    ) -> TuiActionSpec:
        """
        构建标准进程内动作。

        Args:
            action_id (str): 动作唯一标识
            label (str): 动作显示名称
            parameters (dict[str, object]): 进程内运行时调用参数
            env (str): 当前运行环境
            summary_lines (list[str]): 业务摘要文本
            preview_title (str | None): 预览标题
            consequence_text (str): 结果影响说明
            refresh_view (bool): 执行后是否刷新视图

        Returns:
            TuiActionSpec: 动作定义
        """
        return TuiActionSpec(
            action_id=action_id,
            label=label,
            parameters=parameters,
            preview_title=preview_title or label,
            preview_lines=self.build_action_preview_lines(
                action_id=action_id,
                env=env,
                summary_lines=summary_lines,
                consequence_text=consequence_text,
            ),
            refresh_view=refresh_view,
        )


@dataclass(frozen=True)
class TuiActionTemplate:
    """
    TUI 动作模板。

    该模板将命令参数构建、摘要构建与执行模式收敛为统一对象，
    使动作注册层可以直接声明“某个槽位对应哪类动作”。

    Attributes:
        action_id: 动作唯一标识
        label: 动作显示名称
        parameter_builder: 进程内动作参数构建器
        summary_builder: 预览摘要构建器
        action_id_builder: 动态动作标识构建器
        label_builder: 动态动作标题构建器
        preview_title: 预览标题
        consequence_text: 结果影响说明
        refresh_view: 执行后是否刷新视图
    """

    action_id: str
    label: str
    parameter_builder: ActionParameterBuilder
    summary_builder: ActionSummaryBuilder
    action_id_builder: ActionTextBuilder | None = None
    label_builder: ActionTextBuilder | None = None
    preview_title: str | None = None
    consequence_text: str = TUI_COPY.build_action_consequence_text('preview')
    refresh_view: bool = True

    def build(
        self,
        *,
        record: BrowserRecordSnapshot | None,
        env: str,
        spec_factory: TuiActionSpecFactory,
    ) -> TuiActionSpec | None:
        """
        根据当前页面上下文构建动作定义。

        Args:
            record (BrowserRecordSnapshot | None): 当前选中记录
            env (str): 当前运行环境
            spec_factory (TuiActionSpecFactory): 动作规格构建器

        Returns:
            TuiActionSpec | None: 动作定义
        """
        parameters = self.parameter_builder(record, env)
        if parameters is None:
            return None
        summary_lines = self.summary_builder(record, env)
        action_id = self.action_id_builder(record, env) if self.action_id_builder is not None else self.action_id
        label = self.label_builder(record, env) if self.label_builder is not None else self.label
        return spec_factory.build_action(
            action_id=action_id,
            label=label,
            parameters=parameters,
            env=env,
            summary_lines=summary_lines,
            preview_title=self.preview_title,
            consequence_text=self.consequence_text,
            refresh_view=self.refresh_view,
        )


@dataclass(frozen=True)
class TuiActionTemplateSupport:
    """
    TUI 动作模板共享构建支持。

    该对象集中封装多个动作模板都会复用的记录解析与摘要拼装逻辑，
    避免这些基础能力继续散落在模块级函数中。

    Attributes:
        spec_factory: 动作规格构建器
    """

    spec_factory: TuiActionSpecFactory

    def build_scope_purpose_summary(
        self,
        scope: str,
        purpose: str,
    ) -> list[str]:
        """
        构建通用的作用范围与目的摘要。

        Args:
            scope (str): 作用范围说明
            purpose (str): 目的说明

        Returns:
            list[str]: 预览摘要
        """
        return [
            TUI_COPY.build_labeled_value_line(TUI_COPY.build_action_preview_field_label('scope'), scope),
            TUI_COPY.build_labeled_value_line(TUI_COPY.build_action_preview_field_label('purpose'), purpose),
        ]

    def extract_job_id(self, record: BrowserRecordSnapshot | None) -> str | None:
        """
        从任务记录中提取任务 ID。

        Args:
            record (BrowserRecordSnapshot | None): 当前记录

        Returns:
            str | None: 任务 ID
        """
        if record is None:
            return None
        job_id = self.spec_factory.parse_record_suffix(record, 'job')
        return job_id if job_id.isdigit() else None

    @staticmethod
    def require_record_title(record: BrowserRecordSnapshot | None) -> str | None:
        """
        提取记录标题作为命令目标。

        Args:
            record (BrowserRecordSnapshot | None): 当前记录

        Returns:
            str | None: 标题文本
        """
        if record is None:
            return None
        title = str(record.title).strip()
        return title or None
