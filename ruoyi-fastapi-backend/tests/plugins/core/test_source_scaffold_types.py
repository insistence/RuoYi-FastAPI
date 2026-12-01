import json
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import pytest

from cli.runtime.plugin.service import CliPluginRuntimeService
from plugins.core.environment import PluginRuntimeEnvironmentService


@pytest.mark.parametrize('framework', ['vue2', 'vue3', 'react'])
def test_source_plugin_scaffolds_pass_the_host_typecheck(tmp_path: Path, framework: str) -> None:
    """通过 CLI 生成基础和 CRUD 源码插件，并按实际宿主的严格规则编译。"""
    host = Path(__file__).resolve().parents[4] / 'ruoyi-fastapi-frontend' / framework / 'web'
    compiler = host / 'node_modules' / ('typescript/bin/tsc' if framework == 'react' else 'vue-tsc/bin/vue-tsc.js')
    assert compiler.is_file(), f'请先在 {host} 运行 pnpm install --frozen-lockfile'
    cache = host / '.cache'
    cache.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=cache) as directory:
        project = Path(directory)
        shutil.copyfile(host / 'package.json', project / 'package.json')
        runtime = CliPluginRuntimeService(
            runtime_environment=PluginRuntimeEnvironmentService(backend_root=tmp_path, frontend_root=project)
        )
        for plugin_id, template in [('demo', 'full-stack'), ('types', 'crud-page')]:
            result = runtime.create_plugin(plugin_id, template=template, frontend_framework=framework, backend=False)
            assert result['ok'] is True, result
            assert (project / 'plugins' / plugin_id / 'api' / f'{plugin_id}.ts').is_file()
        config = project / 'tsconfig.json'
        config.write_text(
            json.dumps({'extends': '../../tsconfig.json', 'include': ['plugins/**/*', '../../src/**/*.d.ts']}),
            encoding='utf-8',
        )
        compiled = subprocess.run(
            ['node', str(compiler), '--noEmit', '-p', str(config)],
            cwd=project,
            capture_output=True,
            text=True,
            encoding='utf-8',
            timeout=120,
            check=False,
        )
        assert compiled.returncode == 0, compiled.stdout + compiled.stderr
