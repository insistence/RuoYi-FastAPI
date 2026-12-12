<style lang="scss" scoped>
.config-status { margin-bottom: 24px; color: var(--el-text-color-regular); line-height: 1.6; }
.config-status-toolbar { display: flex; margin-bottom: 10px; align-items: center; justify-content: space-between; gap: 12px; }
.config-status-help { margin: 10px 0; font-size: 13px; }
.config-revision { overflow-wrap: anywhere; font-family: monospace; font-size: 13px; }
.config-workers { padding-left: 20px; }
.config-workers li + li { margin-top: 12px; }
summary { padding: 8px 0; color: var(--el-color-primary); cursor: pointer; }
</style>

<template>
  <section
    class="config-status"
    aria-label="配置生效状态"
    :aria-busy="loading">
    <div class="config-status-toolbar">
      <strong>配置生效状态</strong>
      <el-button
        link
        type="primary"
        :loading="loading"
        @click="refresh">刷新状态</el-button>
    </div>
    <p v-if="error" role="alert">
      {{ error }}
    </p>
    <p v-else-if="loadingDataVisible" role="status">
      正在查询配置版本…
    </p>
    <template v-else-if="data">
      <el-alert
        :title="statusText"
        :type="statusType"
        :closable="false"
        show-icon />
      <p class="config-status-help">
        {{ data.scope === 'reporting_workers' ? '仅统计已上报进程' : data.scope === 'current_worker' ?
        '当前查询仅有本进程数据' : '当前尚无可用的进程数据' }}。
        启动快照在重启后更新；插件主动读取最新配置时，由插件负责应用。
        <template v-if="data.sampleIntervalSeconds">远程状态每 {{ data.sampleIntervalSeconds }} 秒上报。</template>
      </p>
      <p class="config-status-help" v-if="configStatusHelpVisible">
        部分进程版本尚不能确认：{{ data.unknownWorkers || 0 }} 个未上报配置版本， {{
        data.invalidSnapshots || 0 }} 个无效采样，{{ data.staleSnapshots || 0 }} 个过期采样。
        <template v-if="data.workerLimitReached">本次查询已达到进程采样上限。</template>
      </p>
      <details>
        <summary>查看配置版本与进程明细</summary>
        <p class="config-revision">已保存版本：{{ data.desiredRevision }}</p>
        <ul class="config-workers" v-if="data.workers?.length">
          <li :key="worker.workerId" v-for="worker in data.workers">
            <p class="config-revision">进程 {{ worker.workerId }} · 插件 {{ worker.version }}</p>
            <p>
              {{ !worker.active ? '尚未激活' : worker.matchesDesired ? '启动快照匹配' :
              '启动快照待重启更新' }}
            </p>
            <p class="config-revision">启动版本：{{ worker.startupRevision }}</p>
            <p class="config-revision" v-if="worker.lastReadRevision">
              最近按需读取：{{ worker.lastReadRevision }}（不表示业务已应用）
            </p>
          </li>
        </ul>
        <p v-else>尚未观测到支持配置版本上报的进程。</p>
      </details>
    </template>
  </section>
</template>

<script>
/**
 * 组件名称：PluginConfigStatus
 * 功能说明：页面 / 系统管理 / 插件 / 组件 / 插件配置状态组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} pluginId   - 插件标识
 * @prop {Number} refreshKey - 刷新键
 *
 * 变量说明：
 * @data {Object}  runtimeState - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {null}    data         - 数据
 * @data {Boolean} loading      - 加载状态
 * @data {String}  error        - 错误
 *
 * 事件说明：
 * @event refresh - 刷新
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getPluginConfigStatus } from '@/api/system/plugin'
export default
{
  name: 'PluginConfigStatus',
  props:
  {
    pluginId: { type: String, required: true },
    refreshKey: { type: Number, default: 0 },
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
    componentData.runtimeState.revision = 0
    componentData.runtimeState.controller = undefined
    return componentData
  },
  computed:
  {
    /**
     * 状态文本
     * @returns {String} 处理后得到的文本
     */
    statusText()
    {
      if (this.data?.state === 'restart_required')
        return `${this.data.pendingWorkers} 个已观测进程的启动配置待重启更新`
      if (this.data?.state === 'observed_match')
        return `${this.data.matchedWorkers} 个已观测进程的启动配置与保存版本匹配`
      return '尚未观测到运行中的启动配置版本，请确认插件已启用并完成启动'
    },
    /**
     * 状态类型
     * @returns {String} 处理后得到的文本
     */
    statusType()
    {
      return this.data?.state === 'restart_required' ? 'warning' : 'info'
    },
    /**
     * 提供 [$props.pluginId, $props.refreshKey] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource1()
    {
      return [this.$props.pluginId, this.$props.refreshKey]
    },
    /**
     * 计算p的显示条件
     * @returns {unknown} 模板绑定结果
     */
    loadingDataVisible()
    {
      return this.loading && !this.data
    },
    /**
     * 计算配置-状态-help的显示条件
     * @returns {unknown} 模板绑定结果
     */
    configStatusHelpVisible()
    {
      return (
        this.data.unknownWorkers ||
        this.data.invalidSnapshots ||
        this.data.staleSnapshots ||
        this.data.workerLimitReached
      )
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 [$props.pluginId, $props.refreshKey] 变化并执行对应处理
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
     * 刷新
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async refresh()
    {
      const current = ++this.runtimeState.revision
      this.runtimeState.controller?.abort()
      this.runtimeState.controller = new AbortController()
      this.error = ''
      this.loading = true
      try
      {
        const response = await getPluginConfigStatus(
          this.$props.pluginId,
          this.runtimeState.controller.signal
        )
        if (current === this.runtimeState.revision) this.data = response.data
      }
      catch
      {
        if (current === this.runtimeState.revision)
        {
          this.data = null
          this.error = '配置状态查询失败，已保存内容不受影响，可刷新重试。'
        }
      }
      finally
      {
        if (current === this.runtimeState.revision) this.loading = false
      }
    },
  },
}
</script>
