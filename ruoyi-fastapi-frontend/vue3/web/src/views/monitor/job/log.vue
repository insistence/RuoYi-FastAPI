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
      <!-- 任务名称 -->
      <el-form-item label="任务名称" prop="jobName">
        <el-input
          v-model="queryParams.jobName"
          style="width: 240px"
          placeholder="请输入任务名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 业务分组 -->
      <el-form-item label="业务分组" prop="jobGroup">
        <el-input
          v-model="queryParams.jobGroup"
          style="width: 240px"
          placeholder="请输入业务分组"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 任务编号 -->
      <el-form-item label="任务编号" prop="jobId">
        <el-input
          v-model="queryParams.jobId"
          style="width: 240px"
          placeholder="精确匹配任务ID"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 执行编号 -->
      <el-form-item label="执行编号" prop="executionId">
        <el-input
          v-model="queryParams.executionId"
          style="width: 240px"
          placeholder="精确匹配执行ID"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 执行状态 -->
      <el-form-item label="执行状态" prop="status">
        <el-select
          v-model="queryParams.status"
          style="width: 240px"
          placeholder="请选择执行状态"
          clearable>
          <el-option
            :key="dict.value"
            v-for="dict in sysCommonStatus"
            :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <!-- 执行时间 -->
      <el-form-item style="width: 308px" label="执行时间">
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
          v-hasPermi="['monitor:job:remove']"
          @click="handleDelete">删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          v-hasPermi="['monitor:job:remove']"
          @click="handleClean">清空</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          v-hasPermi="['monitor:job:export']"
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
      :data="jobLogList"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center" />
      <!-- 日志编号 -->
      <el-table-column
        label="日志编号"
        width="80"
        align="center"
        prop="jobLogId" />
      <!-- 任务编号 -->
      <el-table-column
        label="任务编号"
        width="90"
        align="center"
        prop="jobId" />
      <!-- 任务名称 -->
      <el-table-column
        label="任务名称"
        align="center"
        prop="jobName"
        :show-overflow-tooltip="true" />
      <!-- 业务分组 -->
      <el-table-column
        label="业务分组"
        align="center"
        prop="jobGroup"
        :show-overflow-tooltip="true">
        <template #default="scope"> {{ scope.row.jobGroup }} </template>
      </el-table-column>
      <!-- 调用目标字符串 -->
      <el-table-column
        label="调用目标字符串"
        align="center"
        prop="invokeTarget"
        :show-overflow-tooltip="true" />
      <!-- 日志信息 -->
      <el-table-column
        label="日志信息"
        align="center"
        prop="jobMessage"
        :show-overflow-tooltip="true" />
      <!-- 执行状态 -->
      <el-table-column
        label="执行状态"
        align="center"
        prop="status">
        <template #default="scope">
          <dict-tag :options="sysCommonStatus" :value="scope.row.status" />
        </template>
      </el-table-column>
      <!-- 执行时间 -->
      <el-table-column
        label="执行时间"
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
        class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button
            link
            type="primary"
            icon="View"
            v-hasPermi="['monitor:job:query']"
            @click="handleView(scope.row)">详细</el-button>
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

    <!-- 调度日志详细 -->
    <job-detail
      v-model:visible="open"
      :row="form"
      type="log" />
  </div>
</template>

<script>
/**
 * 组件名称：log
 * 功能说明：页面 / 监控管理 / 任务 / 日志组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Array}    sysCommonStatus    - 通用成功与失败状态字典
 * @data {Array}    jobLogList         - 任务日志列表
 * @data {Boolean}  open               - 打开状态
 * @data {Boolean}  loading            - 加载状态
 * @data {Boolean}  showSearch         - 显示搜索
 * @data {Array}    ids                - 标识集合
 * @data {Boolean}  multiple           - 多选状态
 * @data {Number}   total              - 总数
 * @data {Array}    dateRange          - 日期范围
 * @data {Object}   data               - 数据
 * @data {Function} getDisplayTimezone - 读取当前用户的显示时区
 *
 * 事件说明：
 * @event getList               - 查询调度日志列表
 * @event handleClose           - 返回按钮 返回按钮
 * @event handleQuery           - 搜索按钮操作
 * @event resetQuery            - 重置按钮操作
 * @event handleSelectionChange - 多选框选中数据 多选框选中数据
 * @event handleView            - 详细按钮操作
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
import JobDetail from './detail'
import { listJobLog, delJobLog, cleanJobLog } from '@/api/monitor/jobLog'
export default
{
  name: 'JobLog',
  components:
  {
    JobDetail,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { sys_common_status: sysCommonStatus } = this.useDict('sys_common_status')
    componentData.sysCommonStatus = sysCommonStatus
    componentData.jobLogList = []
    componentData.open = false
    componentData.loading = true
    componentData.showSearch = true
    componentData.ids = []
    componentData.multiple = true
    componentData.total = 0
    componentData.dateRange = []
    componentData.data = {
      form: {},
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        jobId: undefined,
        executionId: undefined,
        jobName: undefined,
        jobGroup: undefined,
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
     * 提供 [$route.params.jobId, $route.query.executionId] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource1()
    {
      return [this.$route.params.jobId, this.$route.query.executionId]
    },
    /**
     * 提供 getDisplayTimezone() 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource2()
    {
      return getDisplayTimezone()
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 [$route.params.jobId, $route.query.executionId] 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (([jobId, executionId]) =>
        {
          this.queryParams.jobId = jobId && jobId != 0 ? jobId : undefined
          this.queryParams.executionId = executionId || undefined
          this.queryParams.jobName = undefined
          this.queryParams.jobGroup = undefined
          this.handleQuery()
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
    watchSource2:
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
  methods:
  {
    /**
     * 查询调度日志列表
     */
    getList()
    {
      this.loading = true
      const query = {
        ...this.queryParams,
        jobId: this.queryParams.jobId || undefined,
        executionId: this.queryParams.executionId || undefined,
      }
      listJobLog(this.addDateRange(query, this.dateRange))
        .then((response) =>
        {
          this.jobLogList = response.rows
          this.total = response.total
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 返回按钮
     */
    handleClose()
    {
      const obj = {
        path: '/monitor/job',
      }
      this.$tab.closeOpenPage(obj)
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
      this.ids = selection.map((item) => item.jobLogId)
      this.multiple = !selection.length
    },
    /**
     * 详细按钮操作
     * @param {Object} row - 行
     */
    handleView(row)
    {
      this.open = true
      this.form = row
    },
    /**
     * 删除按钮操作
     * @param {Object} row - 行
     */
    handleDelete(row)
    {
      this.$modal
        .confirm(`是否确认删除调度日志编号为"${this.ids}"的数据项?`)
        .then(
          function ()
          {
            return delJobLog(this.ids)
          }.bind(this)
        )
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
        .confirm('是否确认清空所有调度日志数据项?')
        .then(function ()
        {
          return cleanJobLog()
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
        'monitor/jobLog/export',
        this.addDateRange(
          {
            ...this.queryParams,
            jobId: this.queryParams.jobId || undefined,
            executionId: this.queryParams.executionId || undefined,
          },
          this.dateRange
        ),
        `job_log_${new Date().getTime()}.xlsx`
      )
    },
  },
}
</script>
