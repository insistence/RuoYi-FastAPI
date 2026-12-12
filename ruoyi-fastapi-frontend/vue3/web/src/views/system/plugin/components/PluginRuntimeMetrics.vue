<style lang="scss" scoped>
.plugin-metrics { min-height: 160px; }
.metrics-toolbar, .metrics-record-title { display: flex; margin-bottom: 16px; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.metrics-hint { color: var(--el-text-color-regular); line-height: 1.6; }
.metrics-record { padding: 16px; border: 1px solid var(--el-border-color-light); margin-top: 16px; border-radius: 4px; }
.metrics-record-title { justify-content: flex-start; }
.metrics-values { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 16px; }
.metrics-values dt { font-size: 13px; color: var(--el-text-color-regular); }
.metrics-values dd { margin: 4px 0 0; font-size: 18px; font-variant-numeric: tabular-nums; }
summary { padding: 8px 0; color: var(--el-color-primary); cursor: pointer; }
.metrics-identities { display: grid; grid-template-columns: 80px minmax(0, 1fr); gap: 8px; }
.metrics-identities dd { overflow-wrap: anywhere; margin: 0; font-family: monospace; }
</style>

<template>
  <section
    class="plugin-metrics"
    v-loading="loading"
    aria-label="插件运行观测"
    :aria-busy="loading">
    <div class="metrics-toolbar">
      <span role="status">{{ updatedAt ? `查询时间：${updatedAt}` : '查询实际运行进程的累计指标' }}</span>
      <el-button
        icon="Refresh"
        :loading="loading"
        @click="refresh">刷新指标</el-button>
    </div>
    <el-alert
      v-if="error"
      :title="error"
      type="error"
      show-icon
      :closable="false" />
    <template v-else-if="data">
      <el-alert
        v-if="data.supported !== false"
        :title=" data.scope === 'reporting_workers' ? `已上报进程：${data.observedWorkers} 个` : '当前仅显示接收本次请求的进程' "
        :type="data.scope === 'reporting_workers' ? 'info' : 'warning'"
        description="指标从进程启动后累计，重启会归零；已上报进程不代表全部预期进程。"
        show-icon
        :closable="false" />
      <p class="metrics-hint" v-if="data.supported !== false">
        采样间隔 {{ data.sampleIntervalSeconds || '-' }} 秒，有效期 {{ data.sampleTtlSeconds || '-' }}
        秒。 耗时包含完整请求或任务，P95 为直方图估算上界。
      </p>
      <el-alert
        v-if="dataDroppedSeriesVisible"
        title="部分采样未纳入统计"
        :description="`无效 ${data.invalidSnapshots || 0}，过期 ${data.staleSnapshots || 0}，超出指标容量 ${droppedSeries}；进程读取上限${data.workerLimitReached ? '已达到' : '未达到'}。`"
        type="warning"
        :closable="false"
        show-icon />
      <el-empty
        v-if="!data.series?.length"
        :description=" data.supported === false ? '当前进程未启用运行观测' : '暂无该插件的运行指标，仅支持已加载的 v2 插件' " />
      <article
        class="metrics-record"
        :key="[row.version, row.digest, row.generation, row.operation].join(':')"
        v-for="row in data.series || []">
        <div class="metrics-record-title">
          <strong>{{ row.operation }}</strong><el-tag effect="plain">{{ row.version }}</el-tag>
        </div>
        <dl class="metrics-values">
          <div :key="item.label" v-for="item in counters(row)">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        </dl>
        <details>
          <summary>版本身份与最近异常</summary>
          <dl class="metrics-identities">
            <dt>制品摘要</dt>
            <dd>{{ row.digest || '源码插件' }}</dd>
            <dt>发布代际</dt>
            <dd>{{ row.generation || '-' }}</dd>
            <dt>最近异常</dt>
            <dd>{{ row.lastErrorType || '-' }}</dd>
            <dt>追踪标识</dt>
            <dd>{{ row.lastErrorRequestId || '-' }}</dd>
          </dl>
        </details>
      </article>
    </template>
  </section>
</template>

<script>
/**
 * 组件名称：PluginRuntimeMetrics
 * 功能说明：页面 / 系统管理 / 插件 / 组件 / 插件运行时Metrics组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} pluginId - 插件标识
 *
 * 变量说明：
 * @data {Object}  runtimeState - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {null}    data         - 数据
 * @data {Boolean} loading      - 加载状态
 * @data {String}  error        - 错误
 * @data {String}  updatedAt    - UpdatedAt
 *
 * 事件说明：
 * @event refresh  - 查询当前插件，取消旧请求并丢弃迟到响应。
 * @event counters - 将同一版本的调用计数与耗时展示为带文字标签的指标。
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getPluginRuntimeMetrics } from '@/api/system/plugin'
export default
{
  props:
  {
    pluginId: { type: String, default: '' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.data = null
    componentData.loading = false
    componentData.error = ''
    componentData.updatedAt = ''
    componentData.runtimeState.controller = undefined
    componentData.runtimeState.revision = 0
    return componentData
  },
  computed:
  {
    /**
     * DroppedSeries
     * @returns {unknown} 当前处理结果
     */
    droppedSeries()
    {
      return (this.data?.workers || []).reduce(
        (total, worker) => total + (worker.droppedSeries || 0),
        0
      )
    },
    /**
     * 提供 $props.pluginId 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.pluginId
    },
    /**
     * 计算组件-alert的显示条件
     * @returns {unknown} 模板绑定结果
     */
    dataDroppedSeriesVisible()
    {
      return (
        this.data.workerLimitReached ||
        this.data.invalidSnapshots ||
        this.data.staleSnapshots ||
        this.droppedSeries
      )
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.pluginId 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          this.data = null
          this.updatedAt = ''
          this.refresh()
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.runtimeState.revision++
    this.runtimeState.controller?.abort()
  },
  methods:
  {
    /**
     * 查询当前插件，取消旧请求并丢弃迟到响应。
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async refresh()
    {
      this.runtimeState.controller?.abort()
      const current = ++this.runtimeState.revision
      this.loading = false
      this.error = ''
      if (!this.$props.pluginId) return
      this.runtimeState.controller = new AbortController()
      this.loading = true
      try
      {
        const response = await getPluginRuntimeMetrics(
          this.$props.pluginId,
          this.runtimeState.controller.signal
        )
        if (current !== this.runtimeState.revision) return
        this.data = response.data
        this.updatedAt = new Date().toLocaleTimeString()
      }
      catch
      {
        if (current === this.runtimeState.revision) this.error = '运行指标查询失败，请重试。'
      }
      finally
      {
        if (current === this.runtimeState.revision) this.loading = false
      }
    },
    /**
     * 将同一版本的调用计数与耗时展示为带文字标签的指标。
     * @param {Object} row - 行
     * @returns {Array} 处理后得到的列表
     */
    counters(row)
    {
      return [
        {
          label: '调用',
          value: row.started,
        },
        {
          label: '在途',
          value: row.active,
        },
        {
          label: '成功',
          value: row.succeeded,
        },
        {
          label: '拒绝',
          value: row.rejected,
        },
        {
          label: '失败 / 失败率',
          value: `${row.failed} / ${row.failureRatePercent}%`,
        },
        {
          label: '取消',
          value: row.cancelled,
        },
        {
          label: '超时（计入失败）',
          value: row.timedOut,
        },
        {
          label: '平均耗时',
          value: `${row.averageDurationMs} ms`,
        },
        {
          label: 'P95 估算上界',
          value: `${row.p95UpperBoundMs} ms`,
        },
        {
          label: '最大耗时',
          value: `${Number(row.durationMaxMs).toFixed(1)} ms`,
        },
      ]
    },
  },
}
</script>
