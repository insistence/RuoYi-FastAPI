"""
命令行工具模块：frontend。

公开接口（按定义顺序）:
    PluginFrontendVersionResolver: 前端 Vue 版本解析器。
        resolve: 解析脚手架应使用的 Vue 版本。
    PluginVue3FrontendScaffoldTemplateBuilder: 前端插件模板内容构建器。
        build_api: 构建前端 API 模板内容。
        build_crud_api: 构建前端 CRUD API 模板内容。
        build_view: 构建前端视图模板内容。
        build_crud_view: 构建前端 CRUD 视图模板内容。
        build_readme: 构建前端 README 内容。
        build_test: 构建前端插件 node 测试样例。
    PluginFrontendScaffoldTemplateBuilder: 根据目标 Vue 版本分派前端插件模板。
        build_api: Build api.
        build_crud_api: Build crud api.
        build_view: Build view.
        build_crud_view: Build crud view.
        build_readme: Build readme.
        build_test: Build test.

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
import json  # noqa: I001
import re
from pathlib import Path
from typing import Literal, cast

from .frontend_vue2 import PluginVue2FrontendScaffoldTemplateBuilder
from .naming import PluginScaffoldNaming


FrontendVersion = Literal['vue2', 'vue3']


class PluginFrontendVersionResolver:
    """前端 Vue 版本解析器。"""

    AUTO = 'auto'
    DEFAULT_VERSION: FrontendVersion = 'vue3'
    SUPPORTED_VALUES = (AUTO, 'vue2', 'vue3')

    @classmethod
    def resolve(
        cls,
        frontend_root: Path,
        requested_version: str = AUTO,
    ) -> FrontendVersion:
        """
        解析脚手架应使用的 Vue 版本。

        显式版本优先；auto 模式读取目标前端 package.json。临时目录等没有
        package.json 的场景保持历史行为，默认生成 Vue 3 模板。

        Args:
            frontend_root (Path): 前端项目根目录
            requested_version (str): auto、vue2 或 vue3

        Returns:
            FrontendVersion: 解析后的 Vue 版本

        Raises:
            ValueError: 未满足当前函数显式校验的约束时抛出。
        """
        normalized_version = (requested_version or cls.AUTO).strip().lower()
        if normalized_version not in cls.SUPPORTED_VALUES:
            supported = '、'.join(cls.SUPPORTED_VALUES)
            raise ValueError(f'frontend_version 仅支持 {supported}，当前值：{requested_version}')
        if normalized_version != cls.AUTO:
            return cast('FrontendVersion', normalized_version)

        package_json_path = frontend_root / 'package.json'
        if not package_json_path.is_file():
            return cls.DEFAULT_VERSION

        try:
            package_payload = json.loads(package_json_path.read_text(encoding='utf-8'))
        except (OSError, json.JSONDecodeError) as exc:
            raise ValueError(f'读取前端 package.json 失败：{package_json_path}（{exc}）') from exc
        if not isinstance(package_payload, dict):
            raise ValueError(f'前端 package.json 顶层必须是对象：{package_json_path}')

        dependencies = cls._collect_dependencies(package_payload)
        vue_version = cls._resolve_vue_dependency(dependencies.get('vue'))
        if vue_version is not None:
            return vue_version
        if 'element-ui' in dependencies:
            return 'vue2'
        if 'element-plus' in dependencies:
            return 'vue3'

        raise ValueError(f'无法从 {package_json_path} 识别 Vue 版本，请使用 --frontend-version vue2 或 vue3 显式指定')

    @staticmethod
    def _collect_dependencies(package_payload: dict[str, object]) -> dict[str, object]:
        """
        合并 dependencies 和 devDependencies。

        Args:
            package_payload (dict[str, object]): package.json 负载

        Returns:
            dict[str, object]: 依赖映射
        """
        dependencies: dict[str, object] = {}
        for key in ('devDependencies', 'dependencies'):
            section = package_payload.get(key)
            if isinstance(section, dict):
                dependencies.update(section)
        return dependencies

    @staticmethod
    def _resolve_vue_dependency(version_spec: object) -> FrontendVersion | None:
        """
        从 npm Vue 版本约束中提取主版本。

        Args:
            version_spec (object): Vue npm 版本约束

        Returns:
            FrontendVersion | None: Vue 版本，无法识别时返回 None
        """
        if not isinstance(version_spec, str):
            return None
        match = re.search(r'(?<!\d)([23])(?:\.\d+)?', version_spec)
        if match is None:
            return None
        return cast('FrontendVersion', f'vue{match.group(1)}')


class PluginVue3FrontendScaffoldTemplateBuilder:
    """前端插件模板内容构建器。"""

    @staticmethod
    def build_api(plugin_id: str) -> str:
        """
        构建前端 API 模板内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端 API 模板内容
        """
        return f"""import request from '@/utils/request'

export function ping{PluginScaffoldNaming.to_class_name(plugin_id)}() {{
  return request({{
    url: '/{plugin_id}/ping',
    method: 'get'
  }})
}}
"""

    @staticmethod
    def build_crud_api(plugin_id: str) -> str:
        """
        构建前端 CRUD API 模板内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端 CRUD API 模板内容
        """
        class_name = PluginScaffoldNaming.to_class_name(plugin_id)
        return f"""import request from '@/utils/request'

export function ping{class_name}() {{
  return request({{
    url: '/{plugin_id}/ping',
    method: 'get'
  }})
}}

export function list{class_name}Items(query) {{
  return request({{
    url: '/{plugin_id}/items',
    method: 'get',
    params: query
  }})
}}

export function add{class_name}Item(data) {{
  return request({{
    url: '/{plugin_id}/items',
    method: 'post',
    data
  }})
}}

export function update{class_name}Item(itemId, data) {{
  return request({{
    url: '/{plugin_id}/items/' + itemId,
    method: 'put',
    data
  }})
}}

export function del{class_name}Item(itemId) {{
  return request({{
    url: '/{plugin_id}/items/' + itemId,
    method: 'delete'
  }})
}}
"""

    @staticmethod
    def build_view(plugin_id: str) -> str:
        """
        构建前端视图模板内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端视图模板内容
        """
        return f"""<template>
  <div class=\"app-container\">
    <el-card shadow=\"never\">
      <template #header>{plugin_id}</template>
      <div>{plugin_id} plugin</div>
    </el-card>
  </div>
</template>
"""

    @staticmethod
    def build_crud_view(plugin_id: str) -> str:
        """
        构建前端 CRUD 视图模板内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端 CRUD 视图模板内容
        """
        class_name = PluginScaffoldNaming.to_class_name(plugin_id)
        return (
            '<template>\n'
            '  <div class="app-container">\n'
            '    <el-form :model="queryParams" :inline="true">\n'
            '      <el-form-item label="名称">\n'
            '        <el-input v-model="queryParams.keyword" placeholder="请输入名称" clearable />\n'
            '      </el-form-item>\n'
            '      <el-form-item>\n'
            '        <el-button type="primary" icon="Search" @click="getList">搜索</el-button>\n'
            '        <el-button icon="Refresh" @click="resetQuery">重置</el-button>\n'
            '        <el-button type="primary" plain icon="Plus" '
            '@click="handleAdd">新增</el-button>\n'
            '      </el-form-item>\n'
            '    </el-form>\n'
            '\n'
            '    <el-table v-loading="loading" :data="itemList" border>\n'
            '      <el-table-column label="ID" prop="itemId" width="90" align="center" />\n'
            '      <el-table-column label="名称" prop="itemName" min-width="180" />\n'
            '      <el-table-column label="状态" prop="status" width="90" align="center">\n'
            '        <template #default="scope">\n'
            "          <el-tag :type=\"scope.row.status === '0' ? 'success' : 'info'\">{{ "
            "scope.row.status === '0' ? '正常' : '停用' }}</el-tag>\n"
            '        </template>\n'
            '      </el-table-column>\n'
            '      <el-table-column label="备注" prop="remark" min-width="220" />\n'
            '      <el-table-column label="操作" width="150" align="center">\n'
            '        <template #default="scope">\n'
            '          <el-button link type="primary" icon="Edit" '
            '@click="handleUpdate(scope.row)">修改</el-button>\n'
            '          <el-button link type="danger" icon="Delete" '
            '@click="handleDelete(scope.row)">删除</el-button>\n'
            '        </template>\n'
            '      </el-table-column>\n'
            '    </el-table>\n'
            '\n'
            '    <el-dialog :title="dialogTitle" v-model="open" width="520px" append-to-body>\n'
            '      <el-form ref="itemRef" :model="form" :rules="rules" label-width="90px">\n'
            '        <el-form-item label="名称" prop="itemName">\n'
            '          <el-input v-model="form.itemName" placeholder="请输入名称" />\n'
            '        </el-form-item>\n'
            '        <el-form-item label="状态" prop="status">\n'
            '          <el-radio-group v-model="form.status">\n'
            '            <el-radio label="0">正常</el-radio>\n'
            '            <el-radio label="1">停用</el-radio>\n'
            '          </el-radio-group>\n'
            '        </el-form-item>\n'
            '        <el-form-item label="备注" prop="remark">\n'
            '          <el-input v-model="form.remark" type="textarea" :rows="3" />\n'
            '        </el-form-item>\n'
            '      </el-form>\n'
            '      <template #footer>\n'
            '        <div class="dialog-footer">\n'
            '          <el-button type="primary" @click="submitForm">确 定</el-button>\n'
            '          <el-button @click="open = false">取 消</el-button>\n'
            '        </div>\n'
            '      </template>\n'
            '    </el-dialog>\n'
            '  </div>\n'
            '</template>\n'
            '\n'
            '<script setup name="'
            f'{class_name}'
            'Plugin">\n'
            'import {\n'
            '  add'
            f'{class_name}'
            'Item,\n'
            '  del'
            f'{class_name}'
            'Item,\n'
            '  list'
            f'{class_name}'
            'Items,\n'
            '  update'
            f'{class_name}'
            'Item\n'
            "} from '../api/"
            f'{plugin_id}'
            "'\n"
            '\n'
            'const { proxy } = getCurrentInstance()\n'
            '\n'
            'const loading = ref(false)\n'
            'const open = ref(false)\n'
            "const dialogTitle = ref('')\n"
            'const itemList = ref([])\n'
            'const queryParams = reactive({\n'
            "  keyword: ''\n"
            '})\n'
            'const form = reactive({\n'
            '  itemId: undefined,\n'
            "  itemName: '',\n"
            "  status: '0',\n"
            "  remark: ''\n"
            '})\n'
            'const rules = {\n'
            "  itemName: [{ required: true, message: '名称不能为空', trigger: 'blur' }]\n"
            '}\n'
            '\n'
            'function resetForm() {\n'
            '  form.itemId = undefined\n'
            "  form.itemName = ''\n"
            "  form.status = '0'\n"
            "  form.remark = ''\n"
            '}\n'
            '\n'
            'function getList() {\n'
            '  loading.value = true\n'
            '  list'
            f'{class_name}'
            'Items(queryParams).then(response => {\n'
            '    const data = response.data || response\n'
            '    itemList.value = data.rows || []\n'
            '  }).finally(() => {\n'
            '    loading.value = false\n'
            '  })\n'
            '}\n'
            '\n'
            'function resetQuery() {\n'
            "  queryParams.keyword = ''\n"
            '  getList()\n'
            '}\n'
            '\n'
            'function handleAdd() {\n'
            '  resetForm()\n'
            "  dialogTitle.value = '新增"
            f'{plugin_id}'
            "'\n"
            '  open.value = true\n'
            '}\n'
            '\n'
            'function handleUpdate(row) {\n'
            '  resetForm()\n'
            '  form.itemId = row.itemId\n'
            '  form.itemName = row.itemName\n'
            '  form.status = row.status\n'
            '  form.remark = row.remark\n'
            "  dialogTitle.value = '修改"
            f'{plugin_id}'
            "'\n"
            '  open.value = true\n'
            '}\n'
            '\n'
            'function submitForm() {\n'
            '  proxy.$refs.itemRef.validate(valid => {\n'
            '    if (!valid) {\n'
            '      return\n'
            '    }\n'
            '    const request = form.itemId ? update'
            f'{class_name}'
            'Item(form.itemId, form) : add'
            f'{class_name}'
            'Item(form)\n'
            '    request.then(() => {\n'
            "      proxy.$modal.msgSuccess('保存成功')\n"
            '      open.value = false\n'
            '      getList()\n'
            '    })\n'
            '  })\n'
            '}\n'
            '\n'
            'function handleDelete(row) {\n'
            "  proxy.$modal.confirm('确认删除数据\"' + row.itemName + '\"吗?').then(function () {\n"
            '    return del'
            f'{class_name}'
            'Item(row.itemId)\n'
            '  }).then(() => {\n'
            "    proxy.$modal.msgSuccess('删除成功')\n"
            '    getList()\n'
            '  })\n'
            '}\n'
            '\n'
            'getList()\n'
            '</script>\n'
        )

    @staticmethod
    def build_readme(plugin_id: str) -> str:
        """
        构建前端 README 内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端 README 内容
        """
        return f"""# {plugin_id} frontend plugin

Frontend plugin scaffold generated by `ruoyi plugin create`.

## Structure

- `api/`: request wrappers used by plugin pages.
- `views/`: Vue pages loaded by backend menu component paths.
- `../../tests/plugins/{plugin_id}/`: frontend node tests for plugin view resolving.

## Route Component

The backend menu component `plugin/{plugin_id}/index` maps to:

```text
plugins/{plugin_id}/views/index.vue
```
"""

    @staticmethod
    def build_test(plugin_id: str) -> str:
        """
        构建前端插件 node 测试样例。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端插件测试样例内容
        """
        return f"""import assert from 'node:assert/strict'
import {{ existsSync }} from 'node:fs'
import {{ dirname, resolve }} from 'node:path'
import {{ fileURLToPath }} from 'node:url'

import {{ resolvePluginViewPath }} from '../../../src/utils/pluginViewResolver.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const frontendRoot = resolve(__dirname, '../../..')
const viewPath = resolve(frontendRoot, 'plugins', '{plugin_id}', 'views', 'index.vue')

assert.equal(resolvePluginViewPath('plugin/{plugin_id}/index'), '../../../plugins/{plugin_id}/views/index.vue')
assert.equal(existsSync(viewPath), true)

console.log('{plugin_id} plugin frontend tests passed')
"""


class PluginFrontendScaffoldTemplateBuilder:
    """根据目标 Vue 版本分派前端插件模板。"""

    @staticmethod
    def build_api(plugin_id: str) -> str:
        """
        Build api.

        Args:
            plugin_id (str): 插件唯一标识。

        Returns:
            str: 处理结果。
        """
        return PluginVue3FrontendScaffoldTemplateBuilder.build_api(plugin_id)

    @staticmethod
    def build_crud_api(plugin_id: str) -> str:
        """
        Build crud api.

        Args:
            plugin_id (str): 插件唯一标识。

        Returns:
            str: 处理结果。
        """
        return PluginVue3FrontendScaffoldTemplateBuilder.build_crud_api(plugin_id)

    @classmethod
    def build_view(
        cls,
        plugin_id: str,
        frontend_version: FrontendVersion = 'vue3',
    ) -> str:
        """
        Build view.

        Args:
            plugin_id (str): 插件唯一标识。
            frontend_version (FrontendVersion): 目标前端版本。

        Returns:
            str: 处理结果。
        """
        return cls._resolve_builder(frontend_version).build_view(plugin_id)

    @classmethod
    def build_crud_view(
        cls,
        plugin_id: str,
        frontend_version: FrontendVersion = 'vue3',
    ) -> str:
        """
        Build crud view.

        Args:
            plugin_id (str): 插件唯一标识。
            frontend_version (FrontendVersion): 目标前端版本。

        Returns:
            str: 处理结果。
        """
        return cls._resolve_builder(frontend_version).build_crud_view(plugin_id)

    @classmethod
    def build_readme(
        cls,
        plugin_id: str,
        frontend_version: FrontendVersion = 'vue3',
    ) -> str:
        """
        Build readme.

        Args:
            plugin_id (str): 插件唯一标识。
            frontend_version (FrontendVersion): 目标前端版本。

        Returns:
            str: 处理结果。
        """
        return cls._resolve_builder(frontend_version).build_readme(plugin_id)

    @classmethod
    def build_test(
        cls,
        plugin_id: str,
        frontend_version: FrontendVersion = 'vue3',
    ) -> str:
        """
        Build test.

        Args:
            plugin_id (str): 插件唯一标识。
            frontend_version (FrontendVersion): 目标前端版本。

        Returns:
            str: 处理结果。
        """
        return cls._resolve_builder(frontend_version).build_test(plugin_id)

    @staticmethod
    def _resolve_builder(
        frontend_version: FrontendVersion,
    ) -> type[PluginVue2FrontendScaffoldTemplateBuilder] | type[PluginVue3FrontendScaffoldTemplateBuilder]:
        if frontend_version == 'vue2':
            return PluginVue2FrontendScaffoldTemplateBuilder
        if frontend_version == 'vue3':
            return PluginVue3FrontendScaffoldTemplateBuilder
        raise ValueError(f'不支持的 Vue 版本：{frontend_version}')
