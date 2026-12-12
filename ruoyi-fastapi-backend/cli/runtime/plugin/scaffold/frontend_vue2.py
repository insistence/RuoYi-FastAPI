"""
命令行工具模块：frontend vue2。

公开接口（按定义顺序）:
    PluginVue2FrontendScaffoldTemplateBuilder: Vue 2 前端插件模板内容构建器。
        build_view: 构建 Vue 2 前端视图模板内容。
        build_crud_view: 构建 Vue 2 前端 CRUD 视图模板内容。
        build_readme: 构建 Vue 2 前端 README 内容。
        build_test: 构建 Vue 2 前端插件 node 测试样例。

修改记录:
    2026-12-12 郑朝军：整理编码格式与文档注释，保持可执行代码不变。
"""
# fmt: off


# fmt: on
from .naming import PluginScaffoldNaming


class PluginVue2FrontendScaffoldTemplateBuilder:
    """Vue 2 前端插件模板内容构建器。"""

    @staticmethod
    def build_view(plugin_id: str) -> str:
        """
        构建 Vue 2 前端视图模板内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端视图模板内容
        """
        return f"""<template>
  <div class=\"app-container\">
    <el-card shadow=\"never\">
      <div slot=\"header\">{plugin_id}</div>
      <div>{plugin_id} plugin</div>
    </el-card>
  </div>
</template>
"""

    @staticmethod
    def build_crud_view(plugin_id: str) -> str:
        """
        构建 Vue 2 前端 CRUD 视图模板内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端 CRUD 视图模板内容
        """
        class_name = PluginScaffoldNaming.to_class_name(plugin_id)
        return (
            '<template>\n'
            '  <div class="app-container">\n'
            '    <el-form ref="queryForm" :model="queryParams" size="small" :inline="true">\n'
            '      <el-form-item label="名称">\n'
            '        <el-input v-model="queryParams.keyword" placeholder="请输入名称" clearable />\n'
            '      </el-form-item>\n'
            '      <el-form-item>\n'
            '        <el-button type="primary" icon="el-icon-search" size="mini" '
            '@click="getList">搜索</el-button>\n'
            '        <el-button icon="el-icon-refresh" size="mini" '
            '@click="resetQuery">重置</el-button>\n'
            '        <el-button type="primary" plain icon="el-icon-plus" size="mini" '
            '@click="handleAdd">新增</el-button>\n'
            '      </el-form-item>\n'
            '    </el-form>\n'
            '\n'
            '    <el-table v-loading="loading" :data="itemList" border>\n'
            '      <el-table-column label="ID" prop="itemId" width="90" align="center" />\n'
            '      <el-table-column label="名称" prop="itemName" min-width="180" />\n'
            '      <el-table-column label="状态" prop="status" width="90" align="center">\n'
            '        <template slot-scope="scope">\n'
            "          <el-tag :type=\"scope.row.status === '0' ? 'success' : 'info'\">{{ "
            "scope.row.status === '0' ? '正常' : '停用' }}</el-tag>\n"
            '        </template>\n'
            '      </el-table-column>\n'
            '      <el-table-column label="备注" prop="remark" min-width="220" />\n'
            '      <el-table-column label="操作" width="150" align="center">\n'
            '        <template slot-scope="scope">\n'
            '          <el-button type="text" icon="el-icon-edit" size="mini" '
            '@click="handleUpdate(scope.row)">修改</el-button>\n'
            '          <el-button type="text" icon="el-icon-delete" size="mini" '
            '@click="handleDelete(scope.row)">删除</el-button>\n'
            '        </template>\n'
            '      </el-table-column>\n'
            '    </el-table>\n'
            '\n'
            '    <el-dialog :title="dialogTitle" :visible.sync="open" width="520px" '
            'append-to-body>\n'
            '      <el-form ref="itemForm" :model="form" :rules="rules" label-width="90px">\n'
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
            '      <div slot="footer" class="dialog-footer">\n'
            '        <el-button type="primary" @click="submitForm">确 定</el-button>\n'
            '        <el-button @click="open = false">取 消</el-button>\n'
            '      </div>\n'
            '    </el-dialog>\n'
            '  </div>\n'
            '</template>\n'
            '\n'
            '<script>\n'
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
            'export default {\n'
            "  name: '"
            f'{class_name}'
            "Plugin',\n"
            '  data() {\n'
            '    return {\n'
            '      loading: false,\n'
            '      open: false,\n'
            "      dialogTitle: '',\n"
            '      itemList: [],\n'
            '      queryParams: {\n'
            "        keyword: ''\n"
            '      },\n'
            '      form: {\n'
            '        itemId: undefined,\n'
            "        itemName: '',\n"
            "        status: '0',\n"
            "        remark: ''\n"
            '      },\n'
            '      rules: {\n'
            "        itemName: [{ required: true, message: '名称不能为空', trigger: 'blur' }]\n"
            '      }\n'
            '    }\n'
            '  },\n'
            '  created() {\n'
            '    this.getList()\n'
            '  },\n'
            '  methods: {\n'
            '    resetFormData() {\n'
            '      this.form = {\n'
            '        itemId: undefined,\n'
            "        itemName: '',\n"
            "        status: '0',\n"
            "        remark: ''\n"
            '      }\n'
            '    },\n'
            '    getList() {\n'
            '      this.loading = true\n'
            '      list'
            f'{class_name}'
            'Items(this.queryParams).then(response => {\n'
            '        const data = response.data || response\n'
            '        this.itemList = data.rows || []\n'
            '      }).finally(() => {\n'
            '        this.loading = false\n'
            '      })\n'
            '    },\n'
            '    resetQuery() {\n'
            "      this.queryParams.keyword = ''\n"
            '      this.getList()\n'
            '    },\n'
            '    handleAdd() {\n'
            '      this.resetFormData()\n'
            "      this.dialogTitle = '新增"
            f'{plugin_id}'
            "'\n"
            '      this.open = true\n'
            '    },\n'
            '    handleUpdate(row) {\n'
            '      this.resetFormData()\n'
            '      this.form = {\n'
            '        itemId: row.itemId,\n'
            '        itemName: row.itemName,\n'
            '        status: row.status,\n'
            '        remark: row.remark\n'
            '      }\n'
            "      this.dialogTitle = '修改"
            f'{plugin_id}'
            "'\n"
            '      this.open = true\n'
            '    },\n'
            '    submitForm() {\n'
            '      this.$refs.itemForm.validate(valid => {\n'
            '        if (!valid) {\n'
            '          return\n'
            '        }\n'
            '        const request = this.form.itemId\n'
            '          ? update'
            f'{class_name}'
            'Item(this.form.itemId, this.form)\n'
            '          : add'
            f'{class_name}'
            'Item(this.form)\n'
            '        request.then(() => {\n'
            "          this.$modal.msgSuccess('保存成功')\n"
            '          this.open = false\n'
            '          this.getList()\n'
            '        })\n'
            '      })\n'
            '    },\n'
            '    handleDelete(row) {\n'
            "      this.$modal.confirm('确认删除数据\"' + row.itemName + '\"吗?').then(function () {\n"
            '        return del'
            f'{class_name}'
            'Item(row.itemId)\n'
            '      }).then(() => {\n'
            "        this.$modal.msgSuccess('删除成功')\n"
            '        this.getList()\n'
            '      })\n'
            '    }\n'
            '  }\n'
            '}\n'
            '</script>\n'
        )

    @staticmethod
    def build_readme(plugin_id: str) -> str:
        """
        构建 Vue 2 前端 README 内容。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端 README 内容
        """
        return f"""# {plugin_id} frontend plugin

Vue 2 frontend plugin scaffold generated by `ruoyi plugin create`.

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
        构建 Vue 2 前端插件 node 测试样例。

        Args:
            plugin_id (str): 插件ID

        Returns:
            str: 前端插件测试样例内容
        """
        return f"""const assert = require('assert').strict
const {{ existsSync }} = require('fs')
const {{ resolve }} = require('path')
const {{ resolvePluginViewPath }} = require('../../../src/utils/pluginViewResolver')

const frontendRoot = resolve(__dirname, '../../..')
const viewPath = resolve(frontendRoot, 'plugins', '{plugin_id}', 'views', 'index.vue')

assert.equal(resolvePluginViewPath('plugin/{plugin_id}/index'), './{plugin_id}/views/index.vue')
assert.equal(existsSync(viewPath), true)

console.log('{plugin_id} plugin frontend tests passed')
"""
