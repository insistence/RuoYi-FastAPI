<style lang="scss" scoped>
.mb16 { margin-bottom: 16px; }
.summary-card { height: 140px; }
.summary-header { display: flex; margin-bottom: 16px; align-items: center; justify-content: space-between; }
.summary-title { font-size: 14px; color: var(--el-text-color-regular); }
.summary-value { font-size: 30px; font-weight: 700; color: var(--el-text-color-primary); line-height: 1.2; }
.summary-desc { margin-top: 10px; font-size: 13px; color: var(--el-text-color-secondary); }
.card-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.card-actions { display: flex; align-items: center; gap: 12px; }
.compact-actions { justify-content: flex-end; }
.card-subtitle { font-size: 12px; color: var(--el-text-color-secondary); }
.tag-list { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-item { margin: 0; }
.health-card { height: 100%; }
.health-item { margin-bottom: 18px; }
.health-item:last-of-type { margin-bottom: 24px; }
.health-label { display: flex; margin-bottom: 8px; font-size: 13px; color: var(--el-text-color-regular); align-items: center; justify-content: space-between; }
.chart-panel { width: 100%; height: 300px; margin-bottom: 16px; }
.chart-empty { padding: 16px 0 8px; }
.table-title { margin-bottom: 12px; font-size: 12px; font-weight: 500; color: var(--el-text-color-secondary); }
:deep(.selected-table-row) { --el-table-tr-bg-color: var(--el-color-primary-light-9); }
@media (max-width: 768px) {
  .summary-card { height: auto; }
  .card-header { align-items: flex-start; flex-direction: column; }
  .card-actions { width: 100%; justify-content: space-between; }
  .compact-actions { justify-content: space-between; }
  .chart-panel { height: 260px; }
}
</style>

<template>
  <div class="app-container">
    <!-- 布局与操作区域 -->
    <el-row class="mb16" :gutter="16">
      <el-col
        :xs="24"
        :sm="12"
        :lg="6">
        <el-card class="summary-card" shadow="hover">
          <div class="summary-header">
            <span class="summary-title">传输加密状态</span>
            <el-tag :type="monitorData.transportCryptoEnabled ? 'success' : 'info'">
              {{ monitorData.transportCryptoEnabled ? '已启用' : '未启用' }}
            </el-tag>
          </div>
          <div class="summary-value">{{ modeLabel }}</div>
          <div class="summary-desc">当前模式：{{ monitorData.transportCryptoMode || '-' }}</div>
        </el-card>
      </el-col>

      <el-col
        :xs="24"
        :sm="12"
        :lg="6">
        <el-card class="summary-card" shadow="hover">
          <div class="summary-header">
            <span class="summary-title">请求总览</span>
            <el-tag type="primary">命中规则</el-tag>
          </div>
          <div class="summary-value">{{ formatCount(monitorData.requestsTotal) }}</div>
          <div class="summary-desc">
            明文 {{ formatCount(monitorData.plainRequestsTotal) }} / 加密 {{
            formatCount(monitorData.encryptedRequestsTotal) }}
          </div>
        </el-card>
      </el-col>

      <el-col
        :xs="24"
        :sm="12"
        :lg="6">
        <el-card class="summary-card" shadow="hover">
          <div class="summary-header">
            <span class="summary-title">解密成功率</span>
            <el-tag
              :type=" decryptSuccessRate >= 95 ? 'success' : decryptSuccessRate >= 80 ? 'warning' : 'danger' ">
              {{ decryptSuccessRate.toFixed(1) }}%
            </el-tag>
          </div>
          <div class="summary-value">{{ formatCount(monitorData.decryptSuccessTotal) }}</div>
          <div class="summary-desc">
            失败 {{ formatCount(monitorData.decryptFailureTotal) }} / 强制拒绝 {{
            formatCount(monitorData.requiredRejectedTotal) }}
          </div>
        </el-card>
      </el-col>

      <el-col
        :xs="24"
        :sm="12"
        :lg="6">
        <el-card class="summary-card" shadow="hover">
          <div class="summary-header">
            <span class="summary-title">响应加密</span>
            <el-tag type="warning">JSON 响应</el-tag>
          </div>
          <div class="summary-value">{{ formatCount(monitorData.encryptedResponsesTotal) }}</div>
          <div class="summary-desc">
            明文 {{ formatCount(monitorData.plainResponsesTotal) }} / 错误加密 {{
            formatCount(monitorData.encryptedErrorResponsesTotal) }}
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 布局与操作区域 -->
    <el-row class="mb16" :gutter="16">
      <el-col :xs="24" :lg="16">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>当前配置</span>
              <div class="card-actions">
                <el-switch
                  v-model="autoRefresh"
                  inline-prompt
                  active-text="自动刷新"
                  inactive-text="手动" />
                <el-button
                  type="primary"
                  icon="Refresh"
                  :loading="loading"
                  @click="loadMonitorData">
                  刷新
                </el-button>
              </div>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="统计范围"> {{ monitorScopeLabel }} </el-descriptions-item>
            <el-descriptions-item label="应用环境">
              {{ monitorData.appEnv || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="当前密钥版本">
              <el-tag>{{ monitorData.currentKid || '-' }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="监控起始时间">
              {{ formatMonitorTime(monitorData.startedAt) || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="支持的密钥版本">
              <div class="tag-list">
                <el-tag
                  class="tag-item"
                  :key="kid"
                  v-for="kid in monitorData.supportedKids || []"
                  effect="plain">
                  {{ kid }}
                </el-tag>
                <span v-if="!(monitorData.supportedKids || []).length">-</span>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="失败原因种类">
              {{ failureReasonRows.length }}
            </el-descriptions-item>
            <el-descriptions-item label="聚合说明" :span="2">
              {{ monitorScopeDescription }}
            </el-descriptions-item>
            <el-descriptions-item label="启用路径">
              <div class="tag-list">
                <el-tag
                  class="tag-item"
                  :key="path"
                  v-for="path in monitorData.enabledPaths || []"
                  type="success"
                  effect="plain">
                  {{ path }}
                </el-tag>
                <span v-if="!(monitorData.enabledPaths || []).length">全部接口</span>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="强制加密路径">
              <div class="tag-list">
                <el-tag
                  class="tag-item"
                  :key="path"
                  v-for="path in monitorData.requiredPaths || []"
                  type="warning"
                  effect="plain">
                  {{ path }}
                </el-tag>
                <span v-if="!(monitorData.requiredPaths || []).length">-</span>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="排除路径" :span="2">
              <div class="tag-list">
                <el-tag
                  class="tag-item"
                  :key="path"
                  v-for="path in monitorData.excludePaths || []"
                  type="info"
                  effect="plain">
                  {{ path }}
                </el-tag>
                <span v-if="!(monitorData.excludePaths || []).length">-</span>
              </div>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <el-card class="health-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>运行健康度</span>
              <el-tag :type="healthTagLabelType">{{ healthLabel }}</el-tag>
            </div>
          </template>

          <div class="health-item">
            <div class="health-label">
              <span>解密成功率</span>
              <span>{{ decryptSuccessRate.toFixed(1) }}%</span>
            </div>
            <el-progress
              :percentage="Number(decryptSuccessRate.toFixed(1))"
              :status="healthProgressStatus" />
          </div>

          <div class="health-item">
            <div class="health-label">
              <span>加密请求占比</span>
              <span>{{ encryptedRequestRate.toFixed(1) }}%</span>
            </div>
            <el-progress :percentage="Number(encryptedRequestRate.toFixed(1))" status="success" />
          </div>

          <div class="health-item">
            <div class="health-label">
              <span>加密响应占比</span>
              <span>{{ encryptedResponseRate.toFixed(1) }}%</span>
            </div>
            <el-progress :percentage="Number(encryptedResponseRate.toFixed(1))" />
          </div>

          <el-alert
            :title="healthMessage"
            :type="healthTagType"
            :closable="false"
            show-icon />
        </el-card>
      </el-col>
    </el-row>

    <!-- 布局与操作区域 -->
    <el-row class="mb16" :gutter="16">
      <el-col :xs="24" :lg="10">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>失败原因统计</span>
              <div class="card-actions compact-actions">
                <span class="card-subtitle">按 Redis 聚合口径统计</span>
                <el-tag
                  v-if="selectedFailureReason"
                  type="danger"
                  effect="plain"
                  closable
                  @close="clearFailureReasonSelection">
                  {{ selectedFailureReason }}
                </el-tag>
              </div>
            </div>
          </template>

          <div
            ref="failureReasonChartRef"
            class="chart-panel"
            v-if="failureReasonRows.length" />
          <el-empty
            class="chart-empty"
            v-else
            description="暂无失败记录"
            :image-size="88" />

          <div class="table-title">明细数据</div>
          <!-- 列表与表格数据 -->
          <el-table
            :data="displayedFailureReasonRows"
            empty-text="暂无失败记录"
            max-height="260"
            :row-class-name="getFailureReasonRowClassName"
            @row-click="handleFailureReasonRowClick">
            <el-table-column
              label="失败原因"
              prop="reason"
              min-width="180">
              <template #default="scope">
                <el-tag :type="getFailureTagType(scope.row.reason)" effect="plain">
                  {{ scope.row.reason }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="次数"
              prop="count"
              width="100"
              align="center" />
            <el-table-column
              label="占比"
              width="120"
              align="center">
              <template #default="scope">
                {{ formatPercent(scope.row.count, totalFailureReasonCount) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="14">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>密钥版本统计</span>
              <div class="card-actions compact-actions">
                <span class="card-subtitle">观察不同 kid 的运行状态</span>
                <el-tag
                  v-if="selectedKid"
                  type="success"
                  effect="plain"
                  closable
                  @close="clearKidSelection">
                  {{ selectedKid }}
                </el-tag>
              </div>
            </div>
          </template>

          <div
            ref="kidStatsChartRef"
            class="chart-panel"
            v-if="kidStatRows.length" />
          <el-empty
            class="chart-empty"
            v-else
            description="暂无密钥统计数据"
            :image-size="88" />

          <div class="table-title">明细数据</div>
          <!-- 列表与表格数据 -->
          <el-table
            :data="displayedKidStatRows"
            empty-text="暂无数据"
            max-height="260"
            :row-class-name="getKidStatRowClassName"
            @row-click="handleKidStatRowClick">
            <el-table-column
              label="密钥版本"
              prop="kid"
              min-width="140">
              <template #default="scope">
                <el-tag :type="scope.row.kid === monitorData.currentKid ? 'success' : 'info'">
                  {{ scope.row.kid || '-' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="加密请求"
              prop="encryptedRequests"
              min-width="110"
              align="center" />
            <el-table-column
              label="解密成功"
              prop="decryptSuccess"
              min-width="110"
              align="center" />
            <el-table-column
              label="解密失败"
              prop="decryptFailure"
              min-width="110"
              align="center" />
            <el-table-column
              label="加密响应"
              prop="encryptedResponses"
              min-width="110"
              align="center" />
            <el-table-column
              label="成功率"
              min-width="120"
              align="center">
              <template #default="scope">
                {{ formatRate( scope.row.decryptSuccess, scope.row.decryptSuccess +
                scope.row.decryptFailure ) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>最近失败记录</span>
          <div class="card-actions compact-actions">
            <span class="card-subtitle">最近 {{ displayedRecentFailures.length }} 条</span>
            <el-tag
              v-if="selectedFailureReasonSelectedKidVisible"
              type="info"
              effect="plain">
              已按当前选择联动筛选
            </el-tag>
          </div>
        </div>
      </template>

      <!-- 列表与表格数据 -->
      <el-table :data="displayedRecentFailures" empty-text="暂无失败记录">
        <el-table-column label="时间" min-width="170">
          <template #default="scope"> {{ formatMonitorTime(scope.row.time) || '-' }} </template>
        </el-table-column>
        <el-table-column
          label="请求方法"
          prop="method"
          width="100"
          align="center">
          <template #default="scope">
            <el-tag effect="plain">{{ scope.row.method || '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="请求路径"
          prop="path"
          min-width="260"
          :show-overflow-tooltip="true" />
        <el-table-column
          label="失败原因"
          prop="reason"
          min-width="180">
          <template #default="scope">
            <el-tag :type="getFailureTagType(scope.row.reason)" effect="plain">
              {{ scope.row.reason || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="密钥版本"
          prop="kid"
          min-width="140">
          <template #default="scope"> {{ scope.row.kid || '-' }} </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / TransportCrypto / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}  runtimeState          - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Boolean} loading               - 加载状态
 * @data {Boolean} autoRefresh           - 自动刷新
 * @data {String}  selectedFailureReason - 选中失败原因
 * @data {String}  selectedKid           - 选中密钥标识
 * @data {Object}  monitorData           - 监控管理数据
 * @data {Object}  modeLabelMap          - 模式标签映射
 * @data {Object}  monitorScopeLabelMap  - 监控管理范围标签映射
 *
 * 事件说明：
 * @event formatMonitorTime            - 格式化监控管理时间
 * @event loadMonitorData              - 加载监控管理数据
 * @event resetRefreshTimer            - 重置刷新定时器
 * @event formatCount                  - 格式化数量
 * @event formatPercent                - 格式化Percent
 * @event formatRate                   - 格式化评分
 * @event getRate                      - 获取评分
 * @event getFailureTagType            - 获取失败标签类型
 * @event getFailureChartColor         - 获取失败图表颜色
 * @event buildKidChartBarData         - 构建密钥标识图表栏数据
 * @event bindFailureReasonChartEvents - 绑定失败原因图表事件集合
 * @event bindKidStatsChartEvents      - 绑定密钥标识统计图表事件集合
 * @event initFailureReasonChart       - 初始化失败原因图表
 * @event initKidStatsChart            - 初始化密钥标识统计图表
 * @event renderFailureReasonChart     - 渲染失败原因图表
 * @event renderKidStatsChart          - 渲染密钥标识统计图表
 * @event resizeCharts                 - 调整大小Charts
 * @event destroyCharts                - DestroyCharts
 * @event clearFailureReasonSelection  - 清除失败原因选择
 * @event clearKidSelection            - 清除密钥标识选择
 * @event handleFailureReasonRowClick  - 处理失败原因行点击
 * @event handleKidStatRowClick        - 处理密钥标识统计项行点击
 * @event getFailureReasonRowClassName - 获取失败原因行类名名称
 * @event getKidStatRowClassName       - 获取密钥标识统计项行类名名称
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getTransportCryptoMonitor } from '@/api/monitor/transportCrypto'
import { parseTime } from '@/utils/ruoyi'
import * as echarts from 'echarts'
export default
{
  name: 'TransportCryptoMonitor',
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.loading = false
    componentData.autoRefresh = true
    componentData.selectedFailureReason = ''
    componentData.selectedKid = ''
    componentData.monitorData = {
      supportedKids: [],
      enabledPaths: [],
      requiredPaths: [],
      excludePaths: [],
      kidStats: [],
      recentFailures: [],
      failureReasons: {},
    }
    componentData.runtimeState.refreshTimer = null
    componentData.runtimeState.failureReasonChartInstance = null
    componentData.runtimeState.kidStatsChartInstance = null
    componentData.modeLabelMap = markRaw({
      required: '强制加密',
      optional: '可选加密',
      off: '已关闭',
    })
    componentData.monitorScopeLabelMap = markRaw({
      'redis-aggregated': 'Redis 聚合',
      'redis-aggregated+local-fallback': 'Redis 聚合 + 本地回退',
      'process-local-fallback': '本地回退',
    })
    return componentData
  },
  computed:
  {
    /**
     * 模式标签
     * @returns {unknown} 当前处理结果
     */
    modeLabel()
    {
      return this.modeLabelMap[this.monitorData.transportCryptoMode] || '未配置'
    },
    /**
     * 监控管理范围标签
     * @returns {unknown} 当前处理结果
     */
    monitorScopeLabel()
    {
      return (
        this.monitorScopeLabelMap[this.monitorData.monitorScope] ||
        this.monitorData.monitorScope ||
        '-'
      )
    },
    /**
     * 监控管理范围说明
     * @returns {String} 处理后得到的文本
     */
    monitorScopeDescription()
    {
      if (this.monitorData.monitorScope === 'redis-aggregated')
      {
        return '统计结果已聚合到 Redis，可覆盖多 worker / 多实例共享的监控口径。'
      }
      if (this.monitorData.monitorScope === 'redis-aggregated+local-fallback')
      {
        return '当前以 Redis 聚合为主，部分监控写入曾降级到本地内存，建议检查 Redis 连接稳定性。'
      }
      if (this.monitorData.monitorScope === 'process-local-fallback')
      {
        return '当前监控未写入 Redis，页面展示的是本进程本地统计，请优先检查 Redis 可用性。'
      }
      return '当前展示传输加密运行状态与统计信息。'
    },
    /**
     * 失败原因列表行
     * @returns {unknown} 当前处理结果
     */
    failureReasonRows()
    {
      const failureReasons = this.monitorData.failureReasons || {}
      return Object.keys(failureReasons)
        .map((key) => ({
          reason: key,
          count: failureReasons[key],
        }))
        .sort((a, b) => b.count - a.count)
    },
    /**
     * 总数失败原因数量
     * @returns {unknown} 当前处理结果
     */
    totalFailureReasonCount()
    {
      return this.failureReasonRows.reduce((total, item) => total + Number(item.count || 0), 0)
    },
    /**
     * 已显示失败原因列表行
     * @returns {unknown} 当前处理结果
     */
    displayedFailureReasonRows()
    {
      if (!this.selectedFailureReason)
      {
        return this.failureReasonRows
      }
      return this.failureReasonRows.filter((item) => item.reason === this.selectedFailureReason)
    },
    /**
     * 密钥标识统计项列表行
     * @returns {unknown} 当前处理结果
     */
    kidStatRows()
    {
      return [...(this.monitorData.kidStats || [])].sort((a, b) =>
      {
        const currentKid = this.monitorData.currentKid
        if (a.kid === currentKid && b.kid !== currentKid)
        {
          return -1
        }
        if (b.kid === currentKid && a.kid !== currentKid)
        {
          return 1
        }
        const aTotal =
          Number(a.encryptedRequests || 0) +
          Number(a.decryptSuccess || 0) +
          Number(a.decryptFailure || 0)
        const bTotal =
          Number(b.encryptedRequests || 0) +
          Number(b.decryptSuccess || 0) +
          Number(b.decryptFailure || 0)
        return bTotal - aTotal
      })
    },
    /**
     * 已显示密钥标识统计项列表行
     * @returns {unknown} 当前处理结果
     */
    displayedKidStatRows()
    {
      if (!this.selectedKid)
      {
        return this.kidStatRows
      }
      return this.kidStatRows.filter((item) => item.kid === this.selectedKid)
    },
    /**
     * 已显示RecentFailures
     * @returns {Array} 处理后得到的列表
     */
    displayedRecentFailures()
    {
      return (this.monitorData.recentFailures || []).filter((item) =>
      {
        const matchesReason =
          !this.selectedFailureReason || item.reason === this.selectedFailureReason
        const matchesKid = !this.selectedKid || item.kid === this.selectedKid
        return matchesReason && matchesKid
      })
    },
    /**
     * Decrypt成功评分
     * @returns {unknown} 当前处理结果
     */
    decryptSuccessRate()
    {
      return this.getRate(
        this.monitorData.decryptSuccessTotal,
        this.monitorData.decryptSuccessTotal + this.monitorData.decryptFailureTotal
      )
    },
    /**
     * 加密请求评分
     * @returns {unknown} 当前处理结果
     */
    encryptedRequestRate()
    {
      return this.getRate(this.monitorData.encryptedRequestsTotal, this.monitorData.requestsTotal)
    },
    /**
     * 加密响应评分
     * @returns {unknown} 当前处理结果
     */
    encryptedResponseRate()
    {
      return this.getRate(
        this.monitorData.encryptedResponsesTotal,
        this.monitorData.encryptedResponsesTotal + this.monitorData.plainResponsesTotal
      )
    },
    /**
     * 健康状态标签
     * @returns {String} 处理后得到的文本
     */
    healthLabel()
    {
      if ((this.monitorData.decryptFailureTotal || 0) === 0)
      {
        return '稳定'
      }
      if (this.decryptSuccessRate >= 95)
      {
        return '良好'
      }
      if (this.decryptSuccessRate >= 80)
      {
        return '关注'
      }
      return '告警'
    },
    /**
     * 健康状态标签类型
     * @returns {String} 处理后得到的文本
     */
    healthTagType()
    {
      if ((this.monitorData.decryptFailureTotal || 0) === 0)
      {
        return 'success'
      }
      if (this.decryptSuccessRate >= 95)
      {
        return 'success'
      }
      if (this.decryptSuccessRate >= 80)
      {
        return 'warning'
      }
      return 'error'
    },
    /**
     * 健康状态标签标签类型
     * @returns {unknown} 当前处理结果
     */
    healthTagLabelType()
    {
      return this.healthTagType === 'error' ? 'danger' : this.healthTagType
    },
    /**
     * 健康状态进度状态
     * @returns {String} 处理后得到的文本
     */
    healthProgressStatus()
    {
      if (this.decryptSuccessRate >= 95)
      {
        return 'success'
      }
      if (this.decryptSuccessRate >= 80)
      {
        return 'warning'
      }
      return 'exception'
    },
    /**
     * 健康状态消息
     * @returns {String} 处理后得到的文本
     */
    healthMessage()
    {
      if ((this.monitorData.decryptFailureTotal || 0) === 0)
      {
        return '当前暂无解密失败记录，链路运行稳定。'
      }
      if (this.decryptSuccessRate >= 95)
      {
        return '存在少量失败事件，建议继续观察失败原因分布。'
      }
      if (this.decryptSuccessRate >= 80)
      {
        return '近期已有一定比例的异常请求，建议优先检查失败原因与最近失败记录。'
      }
      return '异常比例偏高，建议立即排查密钥版本、AAD 绑定、时间窗与重放校验。'
    },
    /**
     * 提供 autoRefresh 的监听值
     * @returns {Boolean} 是否满足对应条件
     */
    watchSource1()
    {
      return this.autoRefresh
    },
    /**
     * 提供 selectedFailureReason 的监听值
     * @returns {String} 处理后得到的文本
     */
    watchSource2()
    {
      return this.selectedFailureReason
    },
    /**
     * 提供 selectedKid 的监听值
     * @returns {String} 处理后得到的文本
     */
    watchSource3()
    {
      return this.selectedKid
    },
    /**
     * 计算组件-标签的显示条件
     * @returns {unknown} 模板绑定结果
     */
    selectedFailureReasonSelectedKidVisible()
    {
      return this.selectedFailureReason || this.selectedKid
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 autoRefresh 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          this.resetRefreshTimer()
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource2:
    {
      /**
       * 响应 selectedFailureReason 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          nextTick(() =>
          {
            this.renderFailureReasonChart()
          })
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource3:
    {
      /**
       * 响应 selectedKid 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          nextTick(() =>
          {
            this.renderKidStatsChart()
          })
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.loadMonitorData()
    this.resetRefreshTimer()
    window.addEventListener('resize', this.resizeCharts)
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    if (this.runtimeState.refreshTimer)
    {
      clearInterval(this.runtimeState.refreshTimer)
      this.runtimeState.refreshTimer = null
    }
    window.removeEventListener('resize', this.resizeCharts)
    this.destroyCharts()
  },
  methods:
  {
    /**
     * 格式化监控管理时间
     * @param {unknown} value - 值
     * @param {String} pattern - 匹配模式
     * @returns {unknown} 当前处理结果
     */
    formatMonitorTime(value, pattern = '{y}-{m}-{d} {h}:{i}:{s}')
    {
      return parseTime(value, pattern)
    },
    /**
     * 加载监控管理数据
     * @param {Boolean} showLoading - 显示加载状态
     */
    loadMonitorData(showLoading = true)
    {
      this.loading = true
      if (showLoading)
      {
        this.$modal.loading('正在加载传输加密监控数据，请稍候！')
      }
      getTransportCryptoMonitor()
        .then((response) =>
        {
          this.monitorData = {
            supportedKids: [],
            enabledPaths: [],
            requiredPaths: [],
            excludePaths: [],
            kidStats: [],
            recentFailures: [],
            failureReasons: {},
            ...response.data,
          }
          nextTick(() =>
          {
            this.renderFailureReasonChart()
            this.renderKidStatsChart()
          })
        })
        .finally(() =>
        {
          this.loading = false
          if (showLoading)
          {
            this.$modal.closeLoading()
          }
        })
    },
    /**
     * 重置刷新定时器
     */
    resetRefreshTimer()
    {
      if (this.runtimeState.refreshTimer)
      {
        clearInterval(this.runtimeState.refreshTimer)
        this.runtimeState.refreshTimer = null
      }
      if (this.autoRefresh)
      {
        this.runtimeState.refreshTimer = setInterval(() =>
        {
          this.loadMonitorData(false)
        }, 15000)
      }
    },
    /**
     * 格式化数量
     * @param {unknown} value - 值
     * @returns {Number} 计算后得到的数值
     */
    formatCount(value)
    {
      return Number(value || 0)
    },
    /**
     * 格式化Percent
     * @param {unknown} value - 值
     * @param {unknown} total - 总数
     * @returns {String} 处理后得到的文本
     */
    formatPercent(value, total)
    {
      if (!total)
      {
        return '0.0%'
      }
      return `${((Number(value || 0) / total) * 100).toFixed(1)}%`
    },
    /**
     * 格式化评分
     * @param {unknown} success - 成功
     * @param {unknown} total - 总数
     * @returns {String} 处理后得到的文本
     */
    formatRate(success, total)
    {
      return `${this.getRate(success, total).toFixed(1)}%`
    },
    /**
     * 获取评分
     * @param {unknown} numerator - Numerator
     * @param {unknown} denominator - Denominator
     * @returns {unknown} 当前处理结果
     */
    getRate(numerator, denominator)
    {
      if (!denominator)
      {
        return 0
      }
      return (Number(numerator || 0) / Number(denominator || 0)) * 100
    },
    /**
     * 获取失败标签类型
     * @param {unknown} reason - 原因
     * @returns {String} 处理后得到的文本
     */
    getFailureTagType(reason)
    {
      const warningReasons = ['timestamp_expired', 'required_missing']
      const dangerReasons = ['decrypt_failed', 'aad_mismatch', 'replay_detected', 'kid_mismatch']
      if (dangerReasons.includes(reason))
      {
        return 'danger'
      }
      if (warningReasons.includes(reason))
      {
        return 'warning'
      }
      return 'info'
    },
    /**
     * 获取失败图表颜色
     * @param {unknown} reason - 原因
     * @returns {String} 处理后得到的文本
     */
    getFailureChartColor(reason)
    {
      const tagType = this.getFailureTagType(reason)
      if (tagType === 'danger')
      {
        return '#f56c6c'
      }
      if (tagType === 'warning')
      {
        return '#e6a23c'
      }
      return '#409eff'
    },
    /**
     * 构建密钥标识图表栏数据
     * @param {unknown} item - 项
     * @param {unknown} value - 值
     * @param {unknown} color - 颜色
     * @returns {Object} 处理后得到的对象
     */
    buildKidChartBarData(item, value, color)
    {
      const isSelected = !this.selectedKid || this.selectedKid === item.kid
      return {
        value: Number(value || 0),
        itemStyle: {
          color,
          opacity: isSelected ? 1 : 0.3,
        },
      }
    },
    /**
     * 绑定失败原因图表事件集合
     * @param {unknown} chartInstance - 图表实例
     */
    bindFailureReasonChartEvents(chartInstance)
    {
      chartInstance.off('click')
      chartInstance.on('click', (params) =>
      {
        const targetReason = this.failureReasonRows[params?.dataIndex]?.reason
        if (!targetReason)
        {
          return
        }
        this.selectedFailureReason = this.selectedFailureReason === targetReason ? '' : targetReason
      })
    },
    /**
     * 绑定密钥标识统计图表事件集合
     * @param {unknown} chartInstance - 图表实例
     */
    bindKidStatsChartEvents(chartInstance)
    {
      chartInstance.off('click')
      chartInstance.on('click', (params) =>
      {
        const targetKid = this.kidStatRows[params?.dataIndex]?.kid
        if (!targetKid)
        {
          return
        }
        this.selectedKid = this.selectedKid === targetKid ? '' : targetKid
      })
    },
    /**
     * 初始化失败原因图表
     * @returns {unknown} 当前处理结果
     */
    initFailureReasonChart()
    {
      if (!this.$refs.failureReasonChartRef)
      {
        if (this.runtimeState.failureReasonChartInstance)
        {
          this.runtimeState.failureReasonChartInstance.dispose()
          this.runtimeState.failureReasonChartInstance = null
        }
        return null
      }
      if (!this.runtimeState.failureReasonChartInstance)
      {
        this.runtimeState.failureReasonChartInstance = echarts.init(
          this.$refs.failureReasonChartRef
        )
        this.bindFailureReasonChartEvents(this.runtimeState.failureReasonChartInstance)
      }
      return this.runtimeState.failureReasonChartInstance
    },
    /**
     * 初始化密钥标识统计图表
     * @returns {unknown} 当前处理结果
     */
    initKidStatsChart()
    {
      if (!this.$refs.kidStatsChartRef)
      {
        if (this.runtimeState.kidStatsChartInstance)
        {
          this.runtimeState.kidStatsChartInstance.dispose()
          this.runtimeState.kidStatsChartInstance = null
        }
        return null
      }
      if (!this.runtimeState.kidStatsChartInstance)
      {
        this.runtimeState.kidStatsChartInstance = echarts.init(this.$refs.kidStatsChartRef)
        this.bindKidStatsChartEvents(this.runtimeState.kidStatsChartInstance)
      }
      return this.runtimeState.kidStatsChartInstance
    },
    /**
     * 渲染失败原因图表
     */
    renderFailureReasonChart()
    {
      if (!this.failureReasonRows.length)
      {
        if (this.runtimeState.failureReasonChartInstance)
        {
          this.runtimeState.failureReasonChartInstance.dispose()
          this.runtimeState.failureReasonChartInstance = null
        }
        return
      }
      const chartInstance = this.initFailureReasonChart()
      if (!chartInstance)
      {
        return
      }
      chartInstance.setOption({
        animationDuration: 400,
        color: this.failureReasonRows.map((item) => this.getFailureChartColor(item.reason)),
        grid: {
          top: 16,
          left: 120,
          right: 24,
          bottom: 16,
          containLabel: true,
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
          },
          /**
           * 格式化器
           * @param {Object} params - 参数
           * @returns {String} 处理后得到的文本
           */
          formatter(params)
          {
            const currentItem = params?.[0]
            if (!currentItem)
            {
              return ''
            }
            const currentRow = this.failureReasonRows[currentItem.dataIndex]
            return `${currentRow.reason}<br/>次数：${currentRow.count}<br/>占比：${this.formatPercent(currentRow.count, this.totalFailureReasonCount)}`
          },
        },
        xAxis: {
          type: 'value',
          splitLine: {
            lineStyle: {
              type: 'dashed',
            },
          },
        },
        yAxis: {
          type: 'category',
          data: this.failureReasonRows.map((item) => item.reason),
          axisTick: {
            show: false,
          },
        },
        series: [
          {
            name: '失败次数',
            type: 'bar',
            barMaxWidth: 22,
            data: this.failureReasonRows.map((item) => ({
              value: Number(item.count || 0),
              itemStyle: {
                color: this.getFailureChartColor(item.reason),
                opacity:
                  !this.selectedFailureReason || this.selectedFailureReason === item.reason
                    ? 1
                    : 0.35,
                borderRadius: [0, 6, 6, 0],
              },
            })),
            label: {
              show: true,
              position: 'right',
            },
          },
        ],
      })
    },
    /**
     * 渲染密钥标识统计图表
     */
    renderKidStatsChart()
    {
      if (!this.kidStatRows.length)
      {
        if (this.runtimeState.kidStatsChartInstance)
        {
          this.runtimeState.kidStatsChartInstance.dispose()
          this.runtimeState.kidStatsChartInstance = null
        }
        return
      }
      const chartInstance = this.initKidStatsChart()
      if (!chartInstance)
      {
        return
      }
      chartInstance.setOption({
        animationDuration: 400,
        color: ['#409eff', '#67c23a', '#f56c6c', '#909399'],
        legend: {
          top: 0,
        },
        grid: {
          top: 48,
          left: 24,
          right: 24,
          bottom: 32,
          containLabel: true,
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
          },
        },
        xAxis: {
          type: 'category',
          axisLabel: {
            interval: 0,
            rotate: this.kidStatRows.length > 4 ? 20 : 0,
          },
          data: this.kidStatRows.map((item) => item.kid || '-'),
        },
        yAxis: {
          type: 'value',
          splitLine: {
            lineStyle: {
              type: 'dashed',
            },
          },
        },
        series: [
          {
            name: '加密请求',
            type: 'bar',
            barMaxWidth: 18,
            data: this.kidStatRows.map((item) =>
              this.buildKidChartBarData(item, item.encryptedRequests, '#409eff')
            ),
          },
          {
            name: '解密成功',
            type: 'bar',
            barMaxWidth: 18,
            data: this.kidStatRows.map((item) =>
              this.buildKidChartBarData(item, item.decryptSuccess, '#67c23a')
            ),
          },
          {
            name: '解密失败',
            type: 'bar',
            barMaxWidth: 18,
            data: this.kidStatRows.map((item) =>
              this.buildKidChartBarData(item, item.decryptFailure, '#f56c6c')
            ),
          },
          {
            name: '加密响应',
            type: 'bar',
            barMaxWidth: 18,
            data: this.kidStatRows.map((item) =>
              this.buildKidChartBarData(item, item.encryptedResponses, '#909399')
            ),
          },
        ],
      })
    },
    /**
     * 调整大小Charts
     */
    resizeCharts()
    {
      this.runtimeState.failureReasonChartInstance?.resize()
      this.runtimeState.kidStatsChartInstance?.resize()
    },
    /**
     * DestroyCharts
     */
    destroyCharts()
    {
      if (this.runtimeState.failureReasonChartInstance)
      {
        this.runtimeState.failureReasonChartInstance.dispose()
        this.runtimeState.failureReasonChartInstance = null
      }
      if (this.runtimeState.kidStatsChartInstance)
      {
        this.runtimeState.kidStatsChartInstance.dispose()
        this.runtimeState.kidStatsChartInstance = null
      }
    },
    /**
     * 清除失败原因选择
     */
    clearFailureReasonSelection()
    {
      this.selectedFailureReason = ''
    },
    /**
     * 清除密钥标识选择
     */
    clearKidSelection()
    {
      this.selectedKid = ''
    },
    /**
     * 处理失败原因行点击
     * @param {Object} row - 行
     */
    handleFailureReasonRowClick(row)
    {
      const targetReason = row?.reason || ''
      this.selectedFailureReason = this.selectedFailureReason === targetReason ? '' : targetReason
    },
    /**
     * 处理密钥标识统计项行点击
     * @param {Object} row - 行
     */
    handleKidStatRowClick(row)
    {
      const targetKid = row?.kid || ''
      this.selectedKid = this.selectedKid === targetKid ? '' : targetKid
    },
    /**
     * 获取失败原因行类名名称
     * @param {Object} options - 选项
     * @returns {String} 处理后得到的文本
     */
    getFailureReasonRowClassName({ row })
    {
      return this.selectedFailureReason && row.reason === this.selectedFailureReason
        ? 'selected-table-row'
        : ''
    },
    /**
     * 获取密钥标识统计项行类名名称
     * @param {Object} options - 选项
     * @returns {String} 处理后得到的文本
     */
    getKidStatRowClassName({ row })
    {
      return this.selectedKid && row.kid === this.selectedKid ? 'selected-table-row' : ''
    },
  },
}
</script>
