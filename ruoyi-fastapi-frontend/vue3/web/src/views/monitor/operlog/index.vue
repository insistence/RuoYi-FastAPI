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
      <!-- 操作地址 -->
      <el-form-item label="操作地址" prop="operIp">
        <el-input
          v-model="queryParams.operIp"
          style="width: 240px"
          placeholder="请输入操作地址"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 系统模块 -->
      <el-form-item label="系统模块" prop="title">
        <el-input
          v-model="queryParams.title"
          style="width: 240px"
          placeholder="请输入系统模块"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 操作人员 -->
      <el-form-item label="操作人员" prop="operName">
        <el-input
          v-model="queryParams.operName"
          style="width: 240px"
          placeholder="请输入操作人员"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 类型 -->
      <el-form-item label="类型" prop="businessType">
        <el-select
          v-model="queryParams.businessType"
          style="width: 240px"
          placeholder="操作类型"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysOperType"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <!-- 状态 -->
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 240px"
          placeholder="操作状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysCommonStatus"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <!-- 操作时间 -->
      <el-form-item style="width: 308px" label="操作时间">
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
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          v-hasPermi="['monitor:operlog:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          v-hasPermi="['monitor:operlog:remove']"
          @click="handleClean">清空</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['monitor:operlog:export']"
          @click="handleExport">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      ref="operlogRef"
      v-loading="loading"
      :data="operlogList"
      :default-sort="defaultSort"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange">
      <el-table-column
        type="selection"
        width="50"
        align="center" />
      <!-- 日志编号 -->
      <el-table-column
        label="日志编号"
        align="center"
        prop="operId" />
      <!-- 系统模块 -->
      <el-table-column
        label="系统模块"
        align="center"
        prop="title"
        :show-overflow-tooltip="true" />
      <!-- 操作类型 -->
      <el-table-column
        label="操作类型"
        align="center"
        prop="businessType">
        <template #default="scope">
          <dict-tag :options="sysOperType" :value="scope.row.businessType" />
        </template>
      </el-table-column>
      <!-- 操作人员 -->
      <el-table-column
        label="操作人员"
        align="center"
        width="110"
        prop="operName"
        :show-overflow-tooltip="true"
        sortable="custom"
        :sort-orders="['descending', 'ascending']" />
      <!-- 操作地址 -->
      <el-table-column
        label="操作地址"
        align="center"
        prop="operIp"
        width="130"
        :show-overflow-tooltip="true" />
      <!-- 操作状态 -->
      <el-table-column
        label="操作状态"
        align="center"
        prop="status">
        <template #default="scope">
          <dict-tag :options="sysCommonStatus" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 操作日期 -->
      <el-table-column
        label="操作日期"
        align="center"
        prop="operTime"
        width="180"
        sortable="custom"
        :sort-orders="['descending', 'ascending']">
        <template #default="scope">
          <span>{{ parseTime(scope.row.operTime) }}</span>
        </template>
      </el-table-column>
      <!-- 消耗时间 -->
      <el-table-column
        label="消耗时间"
        align="center"
        prop="costTime"
        width="110"
        :show-overflow-tooltip="true"
        sortable="custom"
        :sort-orders="['descending', 'ascending']">
        <template #default="scope">
          <span>{{ scope.row.costTime }}毫秒</span>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="View"
            v-hasPermi="['monitor:operlog:query']"
            @click="handleDetail(scope.row, scope.index)">详细</el-button>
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

    <operlog-detail v-model:visible="detailVisible" :row="detailRow" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / 操作日志 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    sysOperType        - 操作类型字典
 * @data {Array}    sysCommonStatus    - 通用成功与失败状态字典
 * @data {Array}    operlogList        - 操作日志列表
 * @data {Boolean}  detailVisible      - 详情显示状态
 * @data {Boolean}  loading            - 加载状态
 * @data {Object}   detailRow          - 详情行
 * @data {Boolean}  showSearch         - 显示搜索
 * @data {Array}    ids                - 标识集合
 * @data {Boolean}  single             - 单选状态
 * @data {Boolean}  multiple           - 多选状态
 * @data {Number}   total              - 总数
 * @data {String}   title              - 标题
 * @data {Array}    dateRange          - 日期范围
 * @data {Object}   defaultSort        - 默认排序
 * @data {Object}   data               - 数据
 * @data {Function} getDisplayTimezone - 读取当前用户的显示时区
 *
 * 事件说明：
 * @event getList               - 查询登录日志
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据
 * @event handleSortChange      - 排序触发事件
 * @event handleDetail          - 详细按钮操作
 * @event handleDelete          - 删除按钮操作
 * @event handleClean           - 清空按钮操作
 * @event handleExport          - 导出按钮操作
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getDisplayTimezone } from '@/utils/time'
import OperlogDetail from './detail'
import { list, delOperlog, cleanOperlog } from '@/api/monitor/operlog'
export default
{
  name: 'Operlog',
  components:
  {
    OperlogDetail,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_oper_type: sysOperType, sys_common_status: sysCommonStatus } = this.useDict(
      'sys_oper_type',
      'sys_common_status'
    )
    componentData.sysOperType = sysOperType
    componentData.sysCommonStatus = sysCommonStatus
    componentData.operlogList = []
    componentData.detailVisible = false
    componentData.loading = true
    componentData.detailRow = {}
    componentData.showSearch = true
    componentData.ids = []
    componentData.single = true
    componentData.multiple = true
    componentData.total = 0
    componentData.title = ''
    componentData.dateRange = []
    componentData.defaultSort = {
      prop: 'operTime',
      order: 'descending',
    }
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        operIp: undefined,
        title: undefined,
        operName: undefined,
        businessType: undefined,
        status: undefined,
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
     * 查询登录日志
     */
    getList()
    {
      this.loading = true
      list(this.addDateRange(this.queryParams, this.dateRange)).then((response) =>
      {
        this.operlogList = response.rows
        this.total = response.total
        this.loading = false
      })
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
      this.queryParams.pageNum = 1
      this.$refs['operlogRef'].sort(this.defaultSort.prop, this.defaultSort.order)
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.ids = selection.map((item) => item.operId)
      this.multiple = !selection.length
    },
    /**
     * 排序触发事件
     * @param {unknown} column - Column
     * @param {unknown} prop - 属性
     * @param {unknown} order - 顺序
     */
    handleSortChange(column, prop, order)
    {
      this.queryParams.orderByColumn = column.prop
      this.queryParams.isAsc = column.order
      this.getList()
    },
    /**
     * 详细按钮操作
     * @param {Object} row - 行
     */
    handleDetail(row)
    {
      this.detailRow = row
      this.detailVisible = true
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      const operIds = row.operId || this.ids
      this.$modal
        .confirm(`是否确认删除日志编号为"${operIds}"的数据项?`)
        .then(function ()
        {
          return delOperlog(operIds)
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
     * 清空按钮操作
     */
    handleClean()
    {
      this.$modal
        .confirm('是否确认清空所有操作日志数据项?')
        .then(function ()
        {
          return cleanOperlog()
        })
        .then(() =>
        {
          this.getList()
          this.$modal.msgSuccess('清空成功')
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
        'monitor/operlog/export',
        {
          ...this.queryParams,
        },
        `config_${new Date().getTime()}.xlsx`
      )
    },
  },
}
</script>
