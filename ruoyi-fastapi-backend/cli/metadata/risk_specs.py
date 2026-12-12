"""
命令行工具模块：risk specs。

公开接口（按定义顺序）:
    CommandRiskSpec: CLI 命令风险元数据定义。
    CommandRiskSpecRegistry: CLI 命令风险元数据注册表。
        get_spec: 获取指定命令的风险元数据。
    CommandRiskSpecRegistryBuilder: CLI 命令风险元数据注册表构建器。
        build: 基于危险命令规则注册表构建风险元数据注册表。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from dataclasses import dataclass  # noqa: I001
from typing import Literal

from cli.guards import DEFAULT_DANGEROUS_COMMAND_RULE_REGISTRY, DangerousCommandRuleRegistry


CommandRiskLevel = Literal['readonly', 'normal', 'high']


@dataclass(frozen=True)
class CommandRiskSpec:
    """
    CLI 命令风险元数据定义。

    Attributes:
        command_name: 命令唯一标识
        risk_level: 风险级别
        supports_dry_run: 是否支持演练执行
    """

    command_name: str
    risk_level: CommandRiskLevel
    supports_dry_run: bool


@dataclass(frozen=True)
class CommandRiskSpecRegistry:
    """
    CLI 命令风险元数据注册表。

    该注册表负责从危险命令规则注册表派生风险元数据，供 TUI、文档、
    诊断提示等只读场景统一查询。

    Attributes:
        specs: 按命令名索引的风险元数据表
    """

    specs: dict[str, CommandRiskSpec]

    def get_spec(self, command_name: str) -> CommandRiskSpec | None:
        """
        获取指定命令的风险元数据。

        Args:
            command_name (str): 命令唯一标识

        Returns:
            CommandRiskSpec | None: 风险元数据，不存在时返回 None
        """
        return self.specs.get(command_name)


class CommandRiskSpecRegistryBuilder:
    """
    CLI 命令风险元数据注册表构建器。

    该构建器负责基于危险命令规则注册表生成命令风险元数据注册表，
    避免模块导入阶段散落重复的字典推导逻辑。
    """

    @staticmethod
    def build(rule_registry: DangerousCommandRuleRegistry) -> CommandRiskSpecRegistry:
        """
        基于危险命令规则注册表构建风险元数据注册表。

        Args:
            rule_registry (DangerousCommandRuleRegistry): 危险命令规则注册表

        Returns:
            CommandRiskSpecRegistry: 风险元数据注册表
        """
        return CommandRiskSpecRegistry(
            specs={
                command_name: CommandRiskSpec(
                    command_name=rule.command_name,
                    risk_level=rule.risk_level,
                    supports_dry_run=rule.supports_dry_run,
                )
                for command_name, rule in rule_registry.rules.items()
            }
        )


COMMAND_RISK_SPEC_REGISTRY = CommandRiskSpecRegistryBuilder.build(DEFAULT_DANGEROUS_COMMAND_RULE_REGISTRY)
