<style lang="scss" scoped>
.runtime-status { margin: 0 0 12px; color: var(--el-text-color-secondary); }
.runtime-alert { margin-bottom: 12px; }
.execution-focus { display: flex; margin-bottom: 12px; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.execution-details { overflow-wrap: anywhere; padding: 4px 24px 12px; }
.execution-details p { margin: 8px 0; white-space: pre-wrap; }
code { overflow-wrap: anywhere; font-family: ui-monospace, Consolas, monospace; }
</style>

<template>
  <!-- 任务运行记录 -->
  <el-dialog
    v-model="dialogVisible"
    title="任务运行记录"
    width="min(1140px, calc(100vw - 32px))"
    append-to-body>
    <!-- 分页签内容 -->
    <el-tabs v-model="activeTab" @tab-change="resetPage">
      <!-- 执行记录 -->
      <el-tab-pane label="执行记录" name="executions" />
      <!-- 同步状态 -->
      <el-tab-pane label="同步状态" name="sync" />
    </el-tabs>
    <!-- 表单与查询条件 -->
    <el-form inline @submit.prevent="resetPage">
      <!-- 任务编号 -->
      <el-form-item label="任务编号">
        <el-input-number
          v-model="queryJobId"
          :min="1"
          :precision="0"
          :controls="false"
          placeholder="全部任务" />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="Search"
          native-type="submit"
          :loading="loading">查询</el-button>
        <el-button
          icon="Refresh"
          :disabled="loading"
          @click="loadRecords()">刷新</el-button>
      </el-form-item>
    </el-form>
    <div class="execution-focus" v-if="executionFocusVisible">
      <span>本次执行 ID：<code>{{ focusedExecutionId }}</code></span>
      <el-button
        link
        type="primary"
        @click="showAllExecutions">查看该任务全部记录</el-button>
    </div>
    <el-alert
      class="runtime-alert"
      v-if="loadError"
      :title="loadError"
      type="error"
      :closable="false"
      show-icon />
    <p
      class="runtime-status"
      role="status"
      aria-live="polite"
      aria-atomic="true">
      {{ loading ? '正在获取记录…' : `共 ${total} 条记录${processingCount ? `，当前页
      ${processingCount} 条处理中` : ''}` }}
    </p>
    <!-- 列表与表格数据 -->
    <el-table
      v-if="activeTab === 'executions'"
      v-loading="loading"
      :data="rows"
      row-key="executionId"
      max-height="460">
      <el-table-column type="expand">
        <template #default="scope">
          <div class="execution-details">
            <p><strong>执行 ID：</strong><code>{{ scope.row.executionId }}</code></p>
            <p><strong>完整结果：</strong>{{ scope.row.message || '尚无执行结果' }}</p>
            <p><strong>提交者：</strong>{{ scope.row.requestedBy || '系统调度' }}</p>
            <p><strong>计划时间：</strong>{{ parseTime(scope.row.scheduledTime) || '等待派发' }}</p>
            <p><strong>结束时间：</strong>{{ parseTime(scope.row.endTime) || '—' }}</p>
          </div>
        </template>
      </el-table-column>
      <!-- 任务编号 -->
      <el-table-column
        prop="jobId"
        label="任务编号"
        width="90" />
      <!-- 任务名称 -->
      <el-table-column
        prop="jobName"
        label="任务名称"
        min-width="150"
        show-overflow-tooltip />
      <!-- 来源 -->
      <el-table-column label="来源" width="75">
        <template #default="scope">{{ scope.row.source === 'manual' ? '手动' : '定时' }}</template>
      </el-table-column>
      <!-- 执行状态 -->
      <el-table-column label="执行状态" width="140">
        <template #default="scope">
          <el-tag :type="executionStates[scope.row.status]?.type || 'info'">
            {{ executionStates[scope.row.status]?.label || scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 提交时间 -->
      <el-table-column label="提交时间" width="175">
        <template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
      </el-table-column>
      <!-- 耗时 -->
      <el-table-column label="耗时" width="105">
        <template #default="scope">{{ scope.row.runDurationMs == null ? '—' : `${scope.row.runDurationMs} 毫秒` }}</template>
      </el-table-column>
      <!-- 执行结果 -->
      <el-table-column
        prop="message"
        label="执行结果"
        min-width="230"
        show-overflow-tooltip />
    </el-table>
    <el-table
      v-else
      v-loading="loading"
      :data="rows"
      row-key="jobId"
      max-height="460">
      <!-- 任务编号 -->
      <el-table-column
        prop="jobId"
        label="任务编号"
        width="90" />
      <!-- 配置类型 -->
      <el-table-column label="配置类型" width="100">
        <template #default="scope">{{ scope.row.deleted ? '删除记录' : '任务配置' }}</template>
      </el-table-column>
      <!-- 最新版本 -->
      <el-table-column
        prop="configVersion"
        label="最新版本"
        width="95" />
      <!-- 已应用版本 -->
      <el-table-column
        prop="appliedVersion"
        label="已应用版本"
        width="105" />
      <!-- 同步状态 -->
      <el-table-column label="同步状态" width="115">
        <template #default="scope">
          <el-tag :type="syncStates[scope.row.syncStatus]?.type || 'info'">
            {{ syncStates[scope.row.syncStatus]?.label || '待同步' }}
          </el-tag>
        </template>
      </el-table-column>
      <!-- 最近生效时间 -->
      <el-table-column label="最近生效时间" width="175">
        <template #default="scope">{{ parseTime(scope.row.appliedTime) || '—' }}</template>
      </el-table-column>
      <!-- 同步错误 -->
      <el-table-column
        prop="syncError"
        label="同步错误"
        min-width="240"
        show-overflow-tooltip />
      <!-- 操作 -->
      <el-table-column label="操作" width="100">
        <template #default="scope">
          <el-button
            v-if="scope.row.syncStatus !== 'applied'"
            v-hasPermi="['monitor:job:edit']"
            link
            type="primary"
            :loading="retryingId === scope.row.jobId"
            :disabled="retryingId !== null && retryingId !== scope.row.jobId"
            @click="retrySync(scope.row)">重试同步</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 列表分页 -->
    <pagination
      v-model:page="pageNum"
      v-model:limit="pageSize"
      v-show="total > 0"
      :total="total"
      @pagination="loadRecords()" />
    <template #footer>
      <el-button @click="dialogVisible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：runtime
 * 功能说明：页面 / 监控管理 / 任务 / 运行时组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean}       visible     - 显示状态
 * @prop {String}        initialTab  - Initial页签
 * @prop {Number|String} jobId       - 任务标识
 * @prop {String}        executionId - 执行标识
 *
 * 变量说明：
 * @data {Object}   runtimeState       - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {String}   activeTab          - 激活页签
 * @data {unknown}  queryJobId         - 查询任务标识
 * @data {unknown}  focusedExecutionId - Focused执行标识
 * @data {Array}    rows               - 列表行
 * @data {Number}   total              - 总数
 * @data {Number}   pageNum            - 分页数量
 * @data {Number}   pageSize           - 分页大小
 * @data {Boolean}  loading            - 加载状态
 * @data {String}   loadError          - 加载错误
 * @data {null}     retryingId         - Retrying标识
 * @data {Function} executionStates    - 模板使用的执行States
 * @data {Function} syncStates         - 模板使用的同步States
 *
 * 事件说明：
 * @event stopRequests      - 停止自动刷新并取消未完成的请求
 * @event scheduleRefresh   - 根据执行和同步状态安排下一次刷新
 * @event loadRecords       - 查询任务运行记录
 * @event resetPage         - 重置分页并重新查询
 * @event showAllExecutions - 查看当前任务的全部执行记录
 * @event retrySync         - 重试任务调度同步
 * @event handleVisibility  - 处理页面显示状态变化
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { listJobExecutions, listJobSync, retryJobSync } from '@/api/monitor/job'
import { executionStates, syncStates, notifyJobMutation } from '@/utils/job'
export default
{
  name: 'JobRuntime',
  emits: ['update:visible', 'sync-updated'],
  props:
  {
    visible: Boolean,
    initialTab: { type: String, default: 'executions' },
    jobId: { type: [Number, String], default: undefined },
    executionId: { type: String, default: undefined },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.activeTab = 'executions'
    componentData.queryJobId = undefined
    componentData.focusedExecutionId = undefined
    componentData.rows = []
    componentData.total = 0
    componentData.pageNum = 1
    componentData.pageSize = 10
    componentData.loading = false
    componentData.loadError = ''
    componentData.retryingId = null
    componentData.runtimeState.timer = undefined
    componentData.runtimeState.controller = undefined
    componentData.runtimeState.requestVersion = 0
    componentData.executionStates = executionStates
    componentData.syncStates = syncStates
    return componentData
  },
  computed:
  {
    dialogVisible:
    {
      /**
       * 读取 dialogVisible 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.visible
      },
      /**
       * 更新 dialogVisible 的值
       * @param {unknown} value - 值
       * @returns {void} 操作完成，无返回值
       */
      set(value)
      {
        return this.$emit('update:visible', value)
      },
    },
    /**
     * Processing数量
     * @returns {Number} 计算后得到的数值
     */
    processingCount()
    {
      return this.rows.filter((row) =>
        this.activeTab === 'executions'
          ? ['pending', 'submitted', 'running'].includes(row.status)
          : row.syncStatus === 'pending'
      ).length
    },
    /**
     * 提供 [ $props.visible, $props.initialTab, $props.jobId, $props.executionId, ] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource1()
    {
      return [
        this.$props.visible,
        this.$props.initialTab,
        this.$props.jobId,
        this.$props.executionId,
      ]
    },
    /**
     * 计算执行-focus的显示条件
     * @returns {unknown} 模板绑定结果
     */
    executionFocusVisible()
    {
      return this.focusedExecutionId && this.activeTab === 'executions'
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 [ $props.visible, $props.initialTab, $props.jobId, $props.executionId, ] 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          this.stopRequests()
          if (!this.$props.visible) return
          this.activeTab = this.$props.initialTab
          this.queryJobId = this.$props.jobId == null ? undefined : Number(this.$props.jobId)
          this.focusedExecutionId = this.$props.executionId
          this.loadError = ''
          this.resetPage()
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    document.addEventListener('visibilitychange', this.handleVisibility)
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.stopRequests()
    document.removeEventListener('visibilitychange', this.handleVisibility)
  },
  /**
   * 暂停缓存页面
   */
  deactivated()
  {
    this.stopRequests()
    this.$emit('update:visible', false)
  },
  methods:
  {
    /**
     * 停止自动刷新并取消未完成的请求
     */
    stopRequests()
    {
      clearTimeout(this.runtimeState.timer)
      this.runtimeState.controller?.abort()
      this.runtimeState.requestVersion++
      this.loading = false
    },
    /**
     * 根据执行和同步状态安排下一次刷新
     */
    scheduleRefresh()
    {
      clearTimeout(this.runtimeState.timer)
      const needsRefresh =
        this.processingCount > 0 ||
        this.loadError ||
        (this.activeTab === 'sync' && this.rows.some((row) => row.syncStatus === 'failed'))
      if (this.$props.visible && !document.hidden && needsRefresh)
      {
        this.runtimeState.timer = setTimeout(() => this.loadRecords(true), 3000)
      }
    },
    /**
     * 查询任务运行记录
     * @param {Boolean} silent - Silent
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async loadRecords(silent = false)
    {
      if (!this.$props.visible) return
      clearTimeout(this.runtimeState.timer)
      this.runtimeState.controller?.abort()
      this.runtimeState.controller = new AbortController()
      const version = ++this.runtimeState.requestVersion
      if (!silent) this.loading = true
      const query = {
        jobId: this.queryJobId || undefined,
        pageNum: this.pageNum,
        pageSize: this.pageSize,
      }
      if (this.activeTab === 'executions' && this.focusedExecutionId)
        query.executionId = this.focusedExecutionId
      const fetchRecords = this.activeTab === 'executions' ? listJobExecutions : listJobSync
      try
      {
        const response = await fetchRecords(query, {
          signal: this.runtimeState.controller.signal,
          skipErrorMessage: true,
        })
        if (version !== this.runtimeState.requestVersion || !this.$props.visible) return
        this.rows = response.rows
        this.total = response.total
        this.loadError = ''
      }
      catch (error)
      {
        if (version === this.runtimeState.requestVersion && error.code !== 'ERR_CANCELED')
        {
          this.loadError = '获取记录失败，请刷新重试。'
        }
      }
      finally
      {
        if (version === this.runtimeState.requestVersion)
        {
          this.loading = false
          this.scheduleRefresh()
        }
      }
    },
    /**
     * 重置分页并重新查询
     */
    resetPage()
    {
      this.pageNum = 1
      this.rows = []
      this.total = 0
      this.loadRecords()
    },
    /**
     * 查看当前任务的全部执行记录
     */
    showAllExecutions()
    {
      this.focusedExecutionId = undefined
      this.resetPage()
    },
    /**
     * 重试任务调度同步
     * @param {Object} row - 行
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async retrySync(row)
    {
      this.retryingId = row.jobId
      try
      {
        const response = await retryJobSync(row.jobId)
        notifyJobMutation(this.$modal, response)
        this.$emit('sync-updated')
        await this.loadRecords(true)
      }
      catch
      {
        // 请求层已显示重试失败原因，保留当前记录。
      }
      finally
      {
        this.retryingId = null
      }
    },
    /**
     * 处理页面显示状态变化
     */
    handleVisibility()
    {
      if (document.hidden) this.stopRequests()
      else if (this.$props.visible) this.loadRecords(true)
    },
  },
}
</script>
