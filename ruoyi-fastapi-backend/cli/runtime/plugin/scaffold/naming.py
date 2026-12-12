"""
命令行工具模块：naming。

公开接口（按定义顺序）:
    PluginScaffoldNaming: 插件模板命名转换工具。
        to_class_name: 将插件 ID 转换为类名前缀。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
class PluginScaffoldNaming:
    """插件模板命名转换工具。"""

    @staticmethod
    def to_class_name(plugin_id: str) -> str:
        """
        将插件 ID 转换为类名前缀。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 类名前缀
        """
        return ''.join(part.capitalize() for part in plugin_id.replace('-', '_').split('_') if part)
