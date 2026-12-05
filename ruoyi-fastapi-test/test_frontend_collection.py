import os
import subprocess
import sys
from pathlib import Path

import pytest

pytestmark = pytest.mark.harness


@pytest.mark.parametrize('framework', ['vue2', 'vue3', 'react'])
def test_frontend_regression_collection(framework: str) -> None:
    """各前端均执行通用管理流程，专属样式回归只在对应前端收集。"""
    result = subprocess.run(
        [
            sys.executable,
            '-m',
            'pytest',
            '--collect-only',
            '-q',
            '-m',
            'e2e',
            'system/test_dept_management.py',
            'system/test_dict_management.py',
        ],
        cwd=Path(__file__).resolve().parent,
        env={**os.environ, 'TEST_FRONTEND_FRAMEWORK': framework},
        capture_output=True,
        text=True,
        check=True,
    )
    names = {line.rsplit('::', 1)[1] for line in result.stdout.splitlines() if '::test_' in line}
    assert {'test_dept_management_page', 'test_dict_management_page'} <= names
    assert ('test_vue2_dark_department_table_and_tree_select' in names) == (framework == 'vue2')
    assert ('test_dict_type_validation_preserves_layout' in names) == (framework == 'react')
