<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      v-show="showSearch">
      <!-- 字典名称 -->
      <el-form-item label="字典名称" prop="dictType">
        <el-select v-model="queryParams.dictType" style="width: 200px">
          <el-option
            :key="item.dictId"
            v-for="item in typeOptions"
            :label="item.dictName"
            :value="item.dictType" />
        </el-select>
      </el-form-item>
      <!-- 字典标签 -->
      <el-form-item label="字典标签" prop="dictLabel">
        <el-input
          v-model="queryParams.dictLabel"
          style="width: 200px"
          placeholder="请输入字典标签"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 200px"
          placeholder="数据状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysNormalDisable"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 布局与操作区域 -->
    <el-row class="mb8" :gutter="10">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          v-hasPermi="['system:dict:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['system:dict:edit']"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['system:dict:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['system:dict:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Close"
          @click="handleClose">关闭</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="dataList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 字典编码 -->
      <el-table-column
        label="字典编码"
        align="center"
        prop="dictCode" />
      <!-- 字典标签 -->
      <el-table-column
        label="字典标签"
        align="center"
        prop="dictLabel">
        <template #default="scope">
          <span v-if="getScopeVisible(scope)">{{ scope.row.dictLabel }}</span>
          <el-tag
            :class="scope.row.cssClass"
            v-else
            :type="scope.row.listClass == 'primary' ? '' : scope.row.listClass">{{ scope.row.dictLabel }}</el-tag>
        </template>
      </el-table-column>
      <!-- 字典键值 -->
      <el-table-column
        label="字典键值"
        align="center"
        prop="dictValue" />
      <!-- 字典排序 -->
      <el-table-column
        label="字典排序"
        align="center"
        prop="dictSort" />
      <!-- 状态 -->
      <el-table-column
        label="状态"
        align="center"
        prop="status">
        <template #default="scope">
          <dict-tag :options="sysNormalDisable" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 备注 -->
      <el-table-column
        label="备注"
        align="center"
        prop="remark"
        :show-overflow-tooltip="true" />
      <!-- 创建时间 -->
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="160"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            v-hasPermi="['system:dict:edit']"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['system:dict:remove']"
            @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 列表分页 -->
    <pagination
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      v-show="total > 0"
      :total="total"
      @pagination="getList" />

    <!-- 添加或修改参数配置对话框 -->
    <el-dialog
      v-model="open"
      :title="title"
      width="500px"
      append-to-body>
      <!-- 表单与查询条件 -->
      <el-form
        ref="dataRef"
        :model="form"
        :rules="rules"
        label-width="80px">
        <el-form-item label="字典类型">
          <el-input v-model="form.dictType" :disabled="true" />
        </el-form-item>
        <el-form-item label="数据标签" prop="dictLabel">
          <el-input v-model="form.dictLabel" placeholder="请输入数据标签" />
        </el-form-item>
        <el-form-item label="数据键值" prop="dictValue">
          <el-input v-model="form.dictValue" placeholder="请输入数据键值" />
        </el-form-item>
        <el-form-item label="样式属性" prop="cssClass">
          <el-input v-model="form.cssClass" placeholder="请输入样式属性" />
        </el-form-item>
        <el-form-item label="显示排序" prop="dictSort">
          <el-input-number
            v-model="form.dictSort"
            controls-position="right"
            :min="0" />
        </el-form-item>
        <el-form-item label="回显样式" prop="listClass">
          <el-select v-model="form.listClass">
            <el-option
              :key="item.value"
              v-for="item in listClassOptions"
              :label="item.label + '(' + item.value + ')'"
              :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio
              :key="dict.value"
              v-for="dict in sysNormalDisable"
              :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入内容"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：data
 * 功能说明：页面 / 系统管理 / 字典 / 数据组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}   sysNormalDisable - 正常与停用状态字典
 * @data {Array}   dataList         - 数据列表
 * @data {Boolean} open             - 打开状态
 * @data {Boolean} loading          - 加载状态
 * @data {Boolean} showSearch       - 显示搜索
 * @data {Array}   ids              - 标识集合
 * @data {Boolean} single           - 单选状态
 * @data {Boolean} multiple         - 多选状态
 * @data {Number}  total            - 总数
 * @data {String}  title            - 标题
 * @data {String}  defaultDictType  - 默认字典类型
 * @data {Array}   typeOptions      - 类型选项
 * @data {Array}   listClassOptions - 数据标签回显样式
 * @data {Object}  data             - 数据
 *
 * 事件说明：
 * @event getTypes              - 查询字典类型详细
 * @event getTypeList           - 查询字典类型列表
 * @event getList               - 查询字典数据列表
 * @event cancel                - 取消按钮
 * @event reset                 - 表单重置
 * @event handleQuery           - 搜索按钮操作
 * @event handleClose           - 返回按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleAdd             - 新增按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleUpdate          - 修改按钮操作
 * @event submitForm            - 提交按钮
 * @event handleDelete          - 删除按钮操作
 * @event handleExport          - 导出按钮操作
 * @event getScopeVisible       - 计算span的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import useDictStore from '@/store/modules/dict'
import { optionselect as getDictOptionselect, getType } from '@/api/system/dict/type'
import { listData, getData, delData, addData, updateData } from '@/api/system/dict/data'
export default
{
  name: 'Data',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_normal_disable: sysNormalDisable } = this.useDict('sys_normal_disable')
    componentData.sysNormalDisable = sysNormalDisable
    componentData.dataList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.defaultDictType = ''
    componentData.typeOptions = []
    // 数据标签回显样式

    componentData.listClassOptions = [
      {
        value: 'default',
        label: '默认',
      },
      {
        value: 'primary',
        label: '主要',
      },
      {
        value: 'success',
        label: '成功',
      },
      {
        value: 'info',
        label: '信息',
      },
      {
        value: 'warning',
        label: '警告',
      },
      {
        value: 'danger',
        label: '危险',
      },
    ]
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        dictType: undefined,
        dictLabel: undefined,
        status: undefined,
      },
      rules: {
        dictLabel: [
          {
            required: true,
            message: '数据标签不能为空',
            trigger: 'blur',
          },
        ],
        dictValue: [
          {
            required: true,
            message: '数据键值不能为空',
            trigger: 'blur',
          },
        ],
        dictSort: [
          {
            required: true,
            message: '数据顺序不能为空',
            trigger: 'blur',
          },
        ],
      },
    }
    return componentData
  },
  computed:
  {
    queryParams:
    {
      /**
       * 读取 queryParams 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.queryParams
      },
      /**
       * 更新 queryParams 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.queryParams = value
      },
    },
    form:
    {
      /**
       * 读取 form 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.form
      },
      /**
       * 更新 form 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.form = value
      },
    },
    rules:
    {
      /**
       * 读取 rules 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.rules
      },
      /**
       * 更新 rules 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.rules = value
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getTypes(this.$route.params && this.$route.params.dictId)
    this.getTypeList()
  },
  methods:
  {
    /**
     * 查询字典类型详细
     * @param {String|Number} dictId - 字典标识
     */
    getTypes(dictId)
    {
      getType(dictId).then((response) =>
      {
        this.queryParams.dictType = response.data.dictType
        this.defaultDictType = response.data.dictType
        this.getList()
      })
    },
    /**
     * 查询字典类型列表
     */
    getTypeList()
    {
      getDictOptionselect().then((response) =>
      {
        this.typeOptions = response.data
      })
    },
    /**
     * 查询字典数据列表
     */
    getList()
    {
      this.loading = true
      listData(this.queryParams).then((response) =>
      {
        this.dataList = response.rows
        this.total = response.total
        this.loading = false
      })
    },
    /**
     * 取消按钮
     */
    cancel()
    {
      this.open = false
      this.reset()
    },
    /**
     * 表单重置
     */
    reset()
    {
      this.form = {
        dictCode: undefined,
        dictLabel: undefined,
        dictValue: undefined,
        cssClass: undefined,
        listClass: 'default',
        dictSort: 0,
        status: '0',
        remark: undefined,
      }
      this.resetForm('dataRef')
    },
    /**
     * 搜索按钮操作
     */
    handleQuery()
    {
      this.queryParams.pageNum = 1
      this.getList()
    },
    /**
     * 返回按钮操作
     */
    handleClose()
    {
      const obj = {
        path: '/system/dict',
      }
      this.$tab.closeOpenPage(obj)
    },
    /**
     * 重置按钮操作
     */
    resetQuery()
    {
      this.resetForm('queryRef')
      this.queryParams.dictType = this.defaultDictType
      this.handleQuery()
    },
    /**
     * 新增按钮操作
     */
    handleAdd()
    {
      this.reset()
      this.open = true
      this.title = '添加字典数据'
      this.form.dictType = this.queryParams.dictType
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.dictCode)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const dictCode = row.dictCode || this.ids
      getData(dictCode).then((response) =>
      {
        this.form = response.data
        this.open = true
        this.title = '修改字典数据'
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['dataRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.dictCode != undefined)
          {
            updateData(this.form).then((response) =>
            {
              useDictStore().removeDict(this.queryParams.dictType)
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addData(this.form).then((response) =>
            {
              useDictStore().removeDict(this.queryParams.dictType)
              this.$modal.msgSuccess('新增成功')
              this.open = false
              this.getList()
            })
          }
        }
      })
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const dictCodes = row.dictCode || this.ids
      this.$modal
        .confirm(`是否确认删除字典编码为"${dictCodes}"的数据项？`)
        .then(function ()
        {
          return delData(dictCodes)
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('删除成功')
          useDictStore().removeDict(this.queryParams.dictType)
        })
        .catch(() =>
        {
        })
    },
    /**
     * 导出按钮操作
     */
    handleExport()
    {
      this.download(
        'system/dict/data/export',
        {
          ...this.queryParams,
        },
        `dict_data_${new Date().getTime()}.xlsx`
      )
    },
    /**
     * 计算span的显示条件
     * @param {unknown} scope - 模板作用域中的范围
     * @returns {unknown} 模板绑定结果
     */
    getScopeVisible(scope)
    {
      return (
        (scope.row.listClass == '' || scope.row.listClass == 'default') &&
        (scope.row.cssClass == '' || scope.row.cssClass == null)
      )
    },
  },
}
</script>
