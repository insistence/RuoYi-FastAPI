"""
自动化测试：management architecture。

公开接口（按定义顺序）:
    test_all_management_services_are_framework_and_app_state_free: 所有管理 Service 不得反向依赖 FastAPI
        请求或应用状态。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import re  # noqa: I001
from pathlib import Path


BACKEND_ROOT = Path(__file__).parents[3]
MANAGEMENT_SERVICES = ('oauth_management_service.py',)


def test_all_management_services_are_framework_and_app_state_free() -> None:
    """
    所有管理 Service 不得反向依赖 FastAPI 请求或应用状态。

    Returns:
        None: 无返回值。
    """
    service_dir = BACKEND_ROOT / 'module_identity' / 'service'
    forbidden_request = re.compile(r'\bRequest\b')
    forbidden_fastapi_import = re.compile(r'^\s*(?:from|import)\s+fastapi(?:\.|\s|$)', re.MULTILINE)
    for path in sorted(service_dir.glob('*management_service.py')):
        source = path.read_text(encoding='utf-8')
        assert forbidden_fastapi_import.search(source) is None, path.name
        assert forbidden_request.search(source) is None, path.name
        assert 'app.state' not in source, path.name
