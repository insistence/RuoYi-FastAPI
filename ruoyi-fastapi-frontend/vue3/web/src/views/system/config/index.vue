<style lang="scss" scoped>
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      :model="queryParams"
      :inline="true"
      v-show="showSearch"
      label-width="68px">
      <!-- 参数名称 -->
      <el-form-item label="参数名称" prop="configName">
        <el-input
          v-model="queryParams.configName"
          style="width: 240px"
          placeholder="请输入参数名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 参数键名 -->
      <el-form-item label="参数键名" prop="configKey">
        <el-input
          v-model="queryParams.configKey"
          style="width: 240px"
          placeholder="请输入参数键名"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 系统内置 -->
      <el-form-item label="系统内置" prop="configType">
        <el-select
          v-model="queryParams.configType"
          style="width: 240px"
          placeholder="系统内置"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysYesNo"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <!-- 创建时间 -->
      <el-form-item style="width: 308px" label="创建时间">
        <el-date-picker
          v-model="dateRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          :aria-label="`日期范围（${getDisplayTimezone()}）`"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"></el-date-picker>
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
          v-hasPermi="['system:config:add']"
          @click="handleAdd">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          v-hasPermi="['system:config:edit']"
          @click="handleUpdate">修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['system:config:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['system:config:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Refresh"
          v-hasPermi="['system:config:remove']"
          @click="handleRefreshCache">刷新缓存</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      v-loading="loading"
      :data="configList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 参数主键 -->
      <el-table-column
        label="参数主键"
        align="center"
        prop="configId" />
      <!-- 参数名称 -->
      <el-table-column
        label="参数名称"
        align="center"
        prop="configName"
        :show-overflow-tooltip="true" />
      <!-- 参数键名 -->
      <el-table-column
        label="参数键名"
        align="center"
        prop="configKey"
        :show-overflow-tooltip="true" />
      <!-- 参数键值 -->
      <el-table-column
        label="参数键值"
        align="center"
        prop="configValue"
        :show-overflow-tooltip="true" />
      <!-- 系统内置 -->
      <el-table-column
        label="系统内置"
        align="center"
        prop="configType">
        <template #default="scope">
          <dict-tag :options="sysYesNo" :value="scope.row.configType" />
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
        width="150"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="Edit"
            v-hasPermi="['system:config:edit']"
            @click="handleUpdate(scope.row)">修改</el-button>
          <el-button
            link
            type="primary"
            icon="Delete"
            v-hasPermi="['system:config:remove']"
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
        ref="configRef"
        :model="form"
        :rules="rules"
        label-width="80px">
        <el-form-item label="参数名称" prop="configName">
          <el-input v-model="form.configName" placeholder="请输入参数名称" />
        </el-form-item>
        <el-form-item label="参数键名" prop="configKey">
          <el-input v-model="form.configKey" placeholder="请输入参数键名" />
        </el-form-item>
        <el-form-item label="参数键值" prop="configValue">
          <el-input
            v-model="form.configValue"
            type="textarea"
            placeholder="请输入参数键值" />
        </el-form-item>
        <el-form-item label="系统内置" prop="configType">
          <el-radio-group v-model="form.configType">
            <el-radio
              :key="dict.value"
              v-for="dict in sysYesNo"
              :value="dict.value">{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入内容" />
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
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 配置 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    sysYesNo           - 是与否字典
 * @data {Array}    configList         - 配置列表
 * @data {Boolean}  open               - 打开状态
 * @data {Boolean}  loading            - 加载状态
 * @data {Boolean}  showSearch         - 显示搜索
 * @data {Array}    ids                - 标识集合
 * @data {Boolean}  single             - 单选状态
 * @data {Boolean}  multiple           - 多选状态
 * @data {Number}   total              - 总数
 * @data {String}   title              - 标题
 * @data {Array}    dateRange          - 日期范围
 * @data {Object}   data               - 数据
 * @data {Function} getDisplayTimezone - 读取当前用户的显示时区
 *
 * 事件说明：
 * @event getList               - 查询参数列表
 * @event cancel                - 取消按钮
 * @event reset                 - 表单重置
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleAdd             - 新增按钮操作
 * @event handleUpdate          - 修改按钮操作
 * @event submitForm            - 提交按钮
 * @event handleDelete          - 删除按钮操作
 * @event handleExport          - 导出按钮操作
 * @event handleRefreshCache    - 刷新缓存按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getDisplayTimezone } from '@/utils/time'
import {
  listConfig,
  getConfig,
  delConfig,
  addConfig,
  updateConfig,
  refreshCache,
} from '@/api/system/config'
export default
{
  name: 'Config',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_yes_no: sysYesNo } = this.useDict('sys_yes_no')
    componentData.sysYesNo = sysYesNo
    componentData.configList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.dateRange = []
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        configName: undefined,
        configKey: undefined,
        configType: undefined,
      },
      rules: {
        configName: [
          {
            required: true,
            message: '参数名称不能为空',
            trigger: 'blur',
          },
        ],
        configKey: [
          {
            required: true,
            message: '参数键名不能为空',
            trigger: 'blur',
          },
        ],
        configValue: [
          {
            required: true,
            message: '参数键值不能为空',
            trigger: 'blur',
          },
        ],
      },
    }
    componentData.getDisplayTimezone = getDisplayTimezone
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
    /**
     * 提供 getDisplayTimezone() 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return getDisplayTimezone()
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 getDisplayTimezone() 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          if (this.dateRange?.length)
          {
            this.handleQuery()
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
    // 时区变化后重新查询日期范围，保留正在编辑的表单。
  },
  methods:
  {
    /**
     * 查询参数列表
     */
    getList()
    {
      this.loading = true
      listConfig(this.addDateRange(this.queryParams, this.dateRange)).then((response) =>
      {
        this.configList = response.rows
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
        configId: undefined,
        configName: undefined,
        configKey: undefined,
        configValue: undefined,
        configType: 'Y',
        remark: undefined,
      }
      this.resetForm('configRef')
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
     * 重置按钮操作
     */
    resetQuery()
    {
      this.dateRange = []
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.configId)
      this.single = selection.length != 1
      this.multiple = !selection.length
    },
    /**
     * 新增按钮操作
     */
    handleAdd()
    {
      this.reset()
      this.open = true
      this.title = '添加参数'
    },
    /**
     * 修改按钮操作
     * @param {Object} row - 行
     */
    handleUpdate(row)
    {
      this.reset()
      const configId = row.configId || this.ids
      getConfig(configId).then((response) =>
      {
        this.form = response.data
        this.open = true
        this.title = '修改参数'
      })
    },
    /**
     * 提交按钮
     */
    submitForm()
    {
      this.$refs['configRef'].validate((valid) =>
      {
        if (valid)
        {
          if (this.form.configId != undefined)
          {
            updateConfig(this.form).then((response) =>
            {
              this.$modal.msgSuccess('修改成功')
              this.open = false
              this.getList()
            })
          }
          else
          {
            addConfig(this.form).then((response) =>
            {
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
      const configIds = row.configId || this.ids
      this.$modal
        .confirm(`是否确认删除参数编号为"${configIds}"的数据项？`)
        .then(function ()
        {
          return delConfig(configIds)
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('删除成功')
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
        'system/config/export',
        {
          ...this.queryParams,
        },
        `config_${new Date().getTime()}.xlsx`
      )
    },
    /**
     * 刷新缓存按钮操作
     */
    handleRefreshCache()
    {
      refreshCache().then(() =>
      {
        this.$modal.msgSuccess('刷新缓存成功')
      })
    },
  },
}
</script>
