"""
自动化测试：menus。

公开接口（按定义顺序）:
    write_manifest: 写入测试插件清单。
    load_plugin: 加载测试插件。
    test_menu_conflict_checker_reports_duplicate_menu_key_in_single_plugin:
        校验菜单冲突检查器会报告单插件内重复菜单自然键。
    test_menu_conflict_checker_accepts_namespaced_permissions_across_plugins:
        校验菜单冲突检查器接受不同插件使用各自权限命名空间。
    test_menu_conflict_checker_accepts_unique_plugin_menus: 校验菜单冲突检查器接受无冲突菜单。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from pathlib import Path

from plugins.core.discovery.scanner import DiscoveredPlugin, PluginScanner
from plugins.core.validation.menus import PluginMenuConflictChecker


def write_manifest(plugin_dir: Path, content: str) -> Path:
    """
    写入测试插件清单。

    Args:
        plugin_dir (Path): Plugin dir 参数。
        content (str): Content 参数。

    Returns:
        Path: 处理结果。
    """
    plugin_dir.mkdir(parents=True)
    manifest_path = plugin_dir / 'plugin.yaml'
    manifest_path.write_text(content, encoding='utf-8')
    return manifest_path


def load_plugin(backend_root: Path, plugin_id: str) -> DiscoveredPlugin:
    """
    加载测试插件。

    Args:
        backend_root (Path): Backend root 参数。
        plugin_id (str): 插件唯一标识。

    Returns:
        DiscoveredPlugin: 处理结果。
    """
    return PluginScanner(backend_root / 'plugins').load_manifest(backend_root / 'plugins' / plugin_id / 'plugin.yaml')


def test_menu_conflict_checker_reports_duplicate_menu_key_in_single_plugin(tmp_path: Path) -> None:
    """
    校验菜单冲突检查器会报告单插件内重复菜单自然键。

    Args:
        tmp_path (Path): 当前测试独立的临时目录。

    Returns:
        None: 无返回值。
    """
    backend_root = tmp_path / 'backend'
    write_manifest(
        backend_root / 'plugins' / 'demo',
        """
id: demo
name: Demo
version: 1.0.0
backend:
  module: plugins.demo
frontend:
  menus:
    - name: Demo One
      path: demo
      component: plugin/demo/index
      perms: demo:list
    - name: Demo Two
      path: demo-copy
      component: plugin/demo/copy
      perms: demo:list
permissions:
  - demo:list
""",
    )
    plugin = load_plugin(backend_root, 'demo')

    result = PluginMenuConflictChecker().check(plugin)

    assert result.ok is False
    assert result.items[0].kind == 'duplicate_menu_key'
    assert result.items[0].value == 'perm:demo:list'


def test_menu_conflict_checker_accepts_namespaced_permissions_across_plugins(tmp_path: Path) -> None:
    """
    校验菜单冲突检查器接受不同插件使用各自权限命名空间。

    Args:
        tmp_path (Path): 当前测试独立的临时目录。

    Returns:
        None: 无返回值。
    """
    backend_root = tmp_path / 'backend'
    write_manifest(
        backend_root / 'plugins' / 'demo',
        """
id: demo
name: Demo
version: 1.0.0
backend:
  module: plugins.demo
frontend:
  menus:
    - name: Demo
      path: demo
      component: plugin/demo/index
      perms: demo:list
permissions:
  - demo:list
""",
    )
    write_manifest(
        backend_root / 'plugins' / 'sample',
        """
id: sample
name: Sample
version: 1.0.0
backend:
  module: plugins.sample
frontend:
  menus:
    - name: Sample
      path: sample
      component: plugin/sample/index
      perms: sample:list
permissions:
  - sample:list
""",
    )
    plugin_list = PluginScanner(backend_root / 'plugins').discover()
    plugin_map = {plugin.manifest.id: plugin for plugin in plugin_list}

    result = PluginMenuConflictChecker().check(plugin_map['sample'], plugin_list)

    assert result.ok is True
    assert result.items == []


def test_menu_conflict_checker_accepts_unique_plugin_menus(tmp_path: Path) -> None:
    """
    校验菜单冲突检查器接受无冲突菜单。

    Args:
        tmp_path (Path): 当前测试独立的临时目录。

    Returns:
        None: 无返回值。
    """
    backend_root = tmp_path / 'backend'
    write_manifest(
        backend_root / 'plugins' / 'demo',
        """
id: demo
name: Demo
version: 1.0.0
backend:
  module: plugins.demo
frontend:
  menus:
    - name: Demo
      path: demo
      component: plugin/demo/index
      perms: demo:list
permissions:
  - demo:list
""",
    )
    plugin = load_plugin(backend_root, 'demo')

    result = PluginMenuConflictChecker().check(plugin)

    assert result.ok is True
    assert result.items == []
