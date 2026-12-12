<style lang="scss" scoped>
.reconcile-summary { display: grid; margin-bottom: 16px; grid-template-columns: repeat(5, minmax(160px, 1fr)); gap: 12px; }
.summary-card { position: relative; overflow: hidden; min-height: 112px; padding: 16px 18px; border: 1px solid var(--el-border-color-lighter); background: var(--el-bg-color); border-radius: 8px; }
.summary-card::before { position: absolute; left: 0; top: 0; width: 4px; height: 100%; background: var(--card-color); content: ""; }
.summary-card--danger { --card-color: var(--el-color-danger); }
.summary-card--critical { --card-color: #b42318; }
.summary-card--warning { --card-color: var(--el-color-warning); }
.summary-card--quarantine { --card-color: #7f56d9; }
.summary-card--run { --card-color: var(--el-color-primary); }
.summary-card__label { font-size: 14px; color: var(--el-text-color-secondary); }
.summary-card__value { margin-top: 7px; font-size: 28px; font-weight: 600; color: var(--el-text-color-primary); line-height: 34px; }
.summary-card__status { display: flex; height: 41px; align-items: center; }
.summary-card__hint { overflow: hidden; font-size: 12px; color: var(--el-text-color-placeholder); white-space: nowrap; text-overflow: ellipsis; }
.reconcile-toolbar { display: flex; padding: 10px 14px; margin-bottom: 8px; background: var(--el-fill-color-light); border-radius: 6px; align-items: center; justify-content: space-between; }
.reconcile-toolbar__tip { font-size: 13px; color: var(--el-text-color-secondary); }
.reconcile-toolbar__actions { display: flex; white-space: nowrap; align-items: center; }
.reconcile-action-trigger { display: inline-flex; align-items: center; }
.cell-secondary { overflow: hidden; margin-top: 3px; font-size: 12px; color: var(--el-text-color-secondary); white-space: nowrap; text-overflow: ellipsis; }
@media (max-width: 1400px) {
  .reconcile-summary { grid-template-columns: repeat(3, minmax(160px, 1fr)); }
}
</style>

<template>
  <!-- 文件存储对账 -->
  <el-drawer
    v-model="visible"
    title="文件存储对账"
    size="88%"
    append-to-body
    @closed="handleClosed">
    <!-- 对账会双向检查文件信息表与公开、受保护、回收站存储区；隔离区不对外提供静态访问。修复操作仅使用异常中已校验的相对路径。 -->
    <el-alert
      class="mb12"
      title="对账会双向检查文件信息表与公开、受保护、回收站存储区；隔离区不对外提供静态访问。修复操作仅使用异常中已校验的相对路径。"
      type="info"
      :closable="false"
      show-icon />

    <div class="reconcile-summary">
      <div class="summary-card summary-card--danger">
        <div class="summary-card__label">待处理</div>
        <div class="summary-card__value">{{ stats.openCount }}</div>
        <div class="summary-card__hint">需要确认或修复的异常</div>
      </div>
      <div class="summary-card summary-card--critical">
        <div class="summary-card__label">严重异常</div>
        <div class="summary-card__value">{{ stats.criticalCount }}</div>
        <div class="summary-card__hint">文件缺失、错位或内容不一致</div>
      </div>
      <div class="summary-card summary-card--warning">
        <div class="summary-card__label">警告异常</div>
        <div class="summary-card__value">{{ stats.warningCount }}</div>
        <div class="summary-card__hint">孤立文件或回收状态异常</div>
      </div>
      <div class="summary-card summary-card--quarantine">
        <div class="summary-card__label">隔离文件</div>
        <div class="summary-card__value">{{ stats.quarantinedCount }}</div>
        <div class="summary-card__hint">仅管理员可恢复或永久删除</div>
      </div>
      <div class="summary-card summary-card--run">
        <div class="summary-card__label">最近任务</div>
        <div class="summary-card__status">
          <el-tag :type="runStatusType(stats.latestRun?.status)">
            {{ runStatusLabel(stats.latestRun?.status) }}
          </el-tag>
        </div>
        <div class="summary-card__hint">
          {{ stats.latestRun ? parseTime(stats.latestRun.startedTime) : '尚未执行' }}
        </div>
      </div>
    </div>

    <div class="reconcile-toolbar">
      <div class="reconcile-toolbar__tip">完整摘要校验会读取全部文件内容，建议在低峰期启用。</div>
      <div class="reconcile-toolbar__actions">
        <span class="mr8">校验 SHA-256</span>
        <el-switch class="mr12" v-model="checkHash" />
        <el-button
          type="primary"
          plain
          icon="Refresh"
          :loading="scanning"
          :disabled="stats.latestRun?.status === 'running'"
          @click="handleStart">
          开始对账
        </el-button>
      </div>
    </div>

    <!-- 分页签内容 -->
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <!-- 异常明细 -->
      <el-tab-pane label="异常明细" name="issues">
        <!-- 表单与查询条件 -->
        <el-form
          ref="issueQueryRef"
          :model="issueQuery"
          :inline="true"
          label-width="68px">
          <el-form-item label="关键字" prop="keyword">
            <el-input
              v-model="issueQuery.keyword"
              style="width: 200px"
              placeholder="文件名、ID或相对路径"
              clearable
              @keyup.enter="handleIssueQuery" />
          </el-form-item>
          <el-form-item label="异常类型" prop="issueType">
            <el-select
              v-model="issueQuery.issueType"
              style="width: 200px"
              placeholder="全部类型"
              clearable>
              <el-option
                :key="item.value"
                v-for="item in issueTypeOptions"
                :label="item.label"
                :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="严重级别" prop="severity">
            <el-select
              v-model="issueQuery.severity"
              style="width: 200px"
              placeholder="全部级别"
              clearable>
              <el-option label="严重" value="critical" />
              <el-option label="警告" value="warning" />
              <el-option label="提示" value="info" />
            </el-select>
          </el-form-item>
          <el-form-item label="处理状态" prop="status">
            <el-select
              v-model="issueQuery.status"
              style="width: 200px"
              placeholder="全部状态"
              clearable>
              <el-option label="待处理" value="open" />
              <el-option label="已忽略" value="ignored" />
              <el-option label="已隔离" value="quarantined" />
              <el-option label="已解决" value="resolved" />
            </el-select>
          </el-form-item>
          <el-form-item label-width="0">
            <el-button
              type="primary"
              icon="Search"
              @click="handleIssueQuery">
              搜索
            </el-button>
            <el-button icon="Refresh" @click="resetIssueQuery">重置</el-button>
          </el-form-item>
        </el-form>

        <!-- 列表与表格数据 -->
        <el-table v-loading="issueLoading" :data="issueList">
          <el-table-column
            label="级别"
            align="center"
            width="80">
            <template #default="scope">
              <el-tag :type="severityTagType(scope.row.severity)">
                {{ severityLabel(scope.row.severity) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="异常类型"
            align="center"
            prop="issueType"
            width="130">
            <template #default="scope"> {{ issueTypeLabel(scope.row.issueType) }} </template>
          </el-table-column>
          <el-table-column
            label="文件"
            align="left"
            prop="originalName"
            min-width="170"
            :show-overflow-tooltip="true">
            <template #default="scope">
              <div>{{ scope.row.originalName || '未登记文件' }}</div>
              <div class="cell-secondary">{{ scope.row.fileId || '-' }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="存储位置"
            align="left"
            min-width="230">
            <template #default="scope">
              <div :title="formatLocation(scope.row.expectedRoot, scope.row.expectedKey)">
                预期：{{ formatLocation(scope.row.expectedRoot, scope.row.expectedKey) }}
              </div>
              <div
                class="cell-secondary"
                :title="formatLocation(scope.row.actualRoot, scope.row.actualKey)">
                实际：{{ formatLocation(scope.row.actualRoot, scope.row.actualKey) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="大小"
            align="right"
            width="130">
            <template #default="scope">
              <div>预期：{{ formatOptionalSize(scope.row.expectedSize) }}</div>
              <div class="cell-secondary">实际：{{ formatOptionalSize(scope.row.actualSize) }}</div>
            </template>
          </el-table-column>
          <el-table-column
            label="状态"
            align="center"
            width="90">
            <template #default="scope">
              <el-tag :type="issueStatusType(scope.row.status)">
                {{ issueStatusLabel(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="异常说明"
            align="left"
            prop="detail"
            min-width="180"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="最近发现"
            align="center"
            width="170">
            <template #default="scope"> {{ parseTime(scope.row.lastSeenTime) }} </template>
          </el-table-column>
          <el-table-column
            label="操作"
            align="center"
            width="70"
            fixed="right">
            <template #default="scope">
              <el-tooltip
                v-if="scope.row.availableActions?.length"
                :content=" stats.latestRun?.status === 'running' ? '对账任务运行中，请等待扫描完成' : '处理异常' "
                placement="top">
                <span class="reconcile-action-trigger">
                  <el-dropdown
                    trigger="click"
                    :disabled="stats.latestRun?.status === 'running'"
                    @command="handleCommand($event, scope.row)">
                    <el-button
                      link
                      type="primary"
                      icon="Setting"
                      :disabled="stats.latestRun?.status === 'running'" />
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item
                          :key="action"
                          v-for="action in scope.row.availableActions"
                          :command="action">
                          {{ actionLabel(action) }}
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </span>
              </el-tooltip>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>
        <!-- 列表分页 -->
        <pagination
          v-model:page="issueQuery.pageNum"
          v-model:limit="issueQuery.pageSize"
          v-show="issueTotal > 0"
          :total="issueTotal"
          @pagination="getIssueList" />
      </el-tab-pane>

      <!-- 任务记录 -->
      <el-tab-pane label="任务记录" name="runs">
        <!-- 列表与表格数据 -->
        <el-table v-loading="runLoading" :data="runList">
          <el-table-column
            label="任务状态"
            align="center"
            width="100">
            <template #default="scope">
              <el-tag :type="runStatusType(scope.row.status)">
                {{ runStatusLabel(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="触发方式"
            align="center"
            width="100">
            <template #default="scope">
              {{ scope.row.triggerType === 'scheduled' ? '定时任务' : '手动' }}
            </template>
          </el-table-column>
          <el-table-column
            label="摘要校验"
            align="center"
            width="90">
            <template #default="scope">{{ scope.row.checkHash ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column
            label="文件记录"
            align="right"
            prop="scannedFileCount"
            width="100" />
          <el-table-column
            label="物理文件"
            align="right"
            prop="scannedStorageCount"
            width="100" />
          <el-table-column
            label="发现异常"
            align="right"
            prop="issueCount"
            width="100" />
          <el-table-column
            label="新增异常"
            align="right"
            prop="newIssueCount"
            width="100" />
          <el-table-column
            label="自动恢复"
            align="right"
            prop="resolvedIssueCount"
            width="100" />
          <el-table-column
            label="发起人"
            align="center"
            prop="startedBy"
            width="110"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="开始时间"
            align="center"
            width="170">
            <template #default="scope">{{ parseTime(scope.row.startedTime) }}</template>
          </el-table-column>
          <el-table-column
            label="完成时间"
            align="center"
            width="170">
            <template #default="scope">
              {{ scope.row.finishedTime ? parseTime(scope.row.finishedTime) : '-' }}
            </template>
          </el-table-column>
          <el-table-column
            label="失败原因"
            align="left"
            prop="errorMessage"
            min-width="180"
            :show-overflow-tooltip="true" />
        </el-table>
        <!-- 列表分页 -->
        <pagination
          v-model:page="runQuery.pageNum"
          v-model:limit="runQuery.pageSize"
          v-show="runTotal > 0"
          :total="runTotal"
          @pagination="getRunList" />
      </el-tab-pane>
    </el-tabs>
  </el-drawer>

  <!-- 弹窗与表单操作 -->
  <el-dialog
    v-model="handleOpen"
    :title="actionLabel(handleForm.action)"
    width="520px"
    append-to-body>
    <el-alert
      class="mb16"
      v-if="actionDescriptions[handleForm.action]"
      :title="actionDescriptions[handleForm.action]"
      :type="dangerousActions.includes(handleForm.action) ? 'warning' : 'info'"
      :closable="false"
      show-icon />
    <!-- 表单与查询条件 -->
    <el-form
      ref="handleFormRef"
      :model="handleForm"
      :rules="handleRules"
      label-width="90px">
      <!-- 原始文件名 -->
      <el-form-item
        v-if="handleForm.action === 'register_orphan'"
        label="原始文件名"
        prop="originalName">
        <el-input
          v-model="handleForm.originalName"
          placeholder="需与物理文件扩展名一致"
          maxlength="255" />
      </el-form-item>
      <!-- 处理原因 -->
      <el-form-item label="处理原因" prop="reason">
        <el-input
          v-model="handleForm.reason"
          type="textarea"
          :rows="4"
          maxlength="500"
          show-word-limit
          placeholder="请填写处理依据，内容会保留在对账记录中" />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleOpen = false">取 消</el-button>
        <el-button
          type="primary"
          :loading="handling"
          @click="submitHandle">
          确 定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：FileReconcileDrawer
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件Reconcile抽屉组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}  runtimeState       - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Boolean} visible            - 显示状态
 * @data {String}  activeTab          - 激活页签
 * @data {Boolean} issueLoading       - 问题加载状态
 * @data {Boolean} runLoading         - 执行加载状态
 * @data {Boolean} scanning           - Scanning
 * @data {Boolean} handling           - Handling
 * @data {Boolean} checkHash          - 检查Hash
 * @data {Array}   issueList          - 问题列表
 * @data {Array}   runList            - 执行列表
 * @data {Number}  issueTotal         - 问题总数
 * @data {Number}  runTotal           - 执行总数
 * @data {Boolean} handleOpen         - 处理打开状态
 * @data {unknown} currentIssueId     - 当前问题标识
 * @data {Object}  stats              - 统计
 * @data {Object}  issueQuery         - 问题查询
 * @data {Object}  runQuery           - 执行查询
 * @data {Object}  handleForm         - 处理表单
 * @data {Object}  handleRules        - 处理规则
 * @data {Array}   issueTypeOptions   - 问题类型选项
 * @data {Array}   dangerousActions   - DangerousActions
 * @data {Object}  actionDescriptions - 操作Descriptions
 *
 * 事件说明：
 * @event open               - 打开
 * @event refreshAll         - 刷新全部
 * @event getStats           - 获取统计
 * @event getIssueList       - 获取问题列表
 * @event getRunList         - 获取执行列表
 * @event handleStart        - 处理起始
 * @event handleIssueQuery   - 处理问题查询
 * @event resetIssueQuery    - 重置问题查询
 * @event handleTabChange    - 处理页签变更
 * @event handleCommand      - 处理命令
 * @event submitHandle       - 提交处理
 * @event startPolling       - 启动Polling
 * @event handleClosed       - 处理Closed
 * @event formatLocation     - 格式化位置
 * @event formatOptionalSize - 格式化可选大小
 * @event issueTypeLabel     - 问题类型标签
 * @event severityLabel      - 严重程度标签
 * @event severityTagType    - 严重程度标签类型
 * @event issueStatusLabel   - 问题状态标签
 * @event issueStatusType    - 问题状态类型
 * @event runStatusLabel     - 执行状态标签
 * @event runStatusType      - 执行状态类型
 * @event actionLabel        - 操作标签
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  getFileReconcileStats,
  handleFileReconcileIssue,
  listFileReconcileIssue,
  listFileReconcileRun,
  startFileReconcile,
} from '@/api/system/file'
import { formatFileSize } from './fileFormatters'
export default
{
  emits: ['refresh'],
  expose: ['open'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.visible = false
    componentData.activeTab = 'issues'
    componentData.issueLoading = false
    componentData.runLoading = false
    componentData.scanning = false
    componentData.handling = false
    componentData.checkHash = false
    componentData.issueList = []
    componentData.runList = []
    componentData.issueTotal = 0
    componentData.runTotal = 0
    componentData.handleOpen = false
    componentData.currentIssueId = undefined
    componentData.runtimeState.pollTimer = undefined
    componentData.stats = {
      openCount: 0,
      criticalCount: 0,
      warningCount: 0,
      ignoredCount: 0,
      quarantinedCount: 0,
      latestRun: undefined,
    }
    componentData.issueQuery = {
      pageNum: 1,
      pageSize: 10,
      keyword: undefined,
      issueType: undefined,
      severity: undefined,
      status: 'open',
    }
    componentData.runQuery = {
      pageNum: 1,
      pageSize: 10,
    }
    componentData.handleForm = {
      action: '',
      reason: '',
      originalName: '',
    }
    componentData.handleRules = markRaw({
      reason: [
        {
          required: true,
          message: '处理原因不能为空',
          trigger: 'blur',
        },
      ],
      originalName: [
        {
          /**
           * 校验器
           * @param {Object} _rule - 规则
           * @param {unknown} value - 值
           * @param {Function} callback - 回调
           */
          validator: (_rule, value, callback) =>
          {
            if (componentData.handleForm.action === 'register_orphan' && !value)
            {
              callback(new Error('登记孤立文件时必须填写原始文件名'))
              return
            }
            callback()
          },
          trigger: 'blur',
        },
      ],
    })
    componentData.issueTypeOptions = markRaw([
      {
        label: '元数据不合法',
        value: 'invalid_metadata',
      },
      {
        label: '物理文件缺失',
        value: 'missing_file',
      },
      {
        label: '有效文件位于回收站',
        value: 'unexpected_trash',
      },
      {
        label: '回收文件位于正式区',
        value: 'unexpected_source',
      },
      {
        label: '重复物理文件',
        value: 'duplicate_file',
      },
      {
        label: '存储区域错误',
        value: 'wrong_storage_root',
      },
      {
        label: '文件大小不一致',
        value: 'size_mismatch',
      },
      {
        label: '文件摘要不一致',
        value: 'hash_mismatch',
      },
      {
        label: '孤立物理文件',
        value: 'orphan_file',
      },
      {
        label: '不安全目录项',
        value: 'unsafe_entry',
      },
    ])
    componentData.dangerousActions = markRaw([
      'delete_quarantine',
      'accept_current',
      'register_orphan',
    ])
    componentData.actionDescriptions = markRaw({
      ignore: '保留异常但不再计入待处理数量，后续可重新打开。',
      reopen: '将已忽略异常重新置为待处理。',
      restore_source: '把回收区中的物理文件恢复到登记的正式存储位置。',
      move_to_trash: '把正式存储区中的回收文件移入登记的回收区位置。',
      move_to_expected_root: '把物理文件移动到文件信息表登记的存储区域。',
      quarantine_file: '把异常副本或孤立文件移入不可公开访问的隔离区。',
      restore_quarantine: '把隔离文件恢复到隔离前的位置，异常会重新打开。',
      delete_quarantine: '永久删除隔离文件，此操作不可恢复。',
      accept_current: '以当前物理文件重新计算大小和摘要并更新文件信息表。',
      register_orphan: '把孤立物理文件登记为当前管理员所有的有效文件。',
    })
    return componentData
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    clearInterval(this.runtimeState.pollTimer)
  },
  methods:
  {
    /**
     * 打开
     */
    open()
    {
      this.visible = true
      this.activeTab = 'issues'
      this.refreshAll()
      this.startPolling()
    },
    /**
     * 刷新全部
     */
    refreshAll()
    {
      this.getStats()
      this.getIssueList()
      this.getRunList()
    },
    /**
     * 获取统计
     * @returns {unknown} 当前处理结果
     */
    getStats()
    {
      return getFileReconcileStats().then((response) =>
      {
        Object.assign(this.stats, response.data)
      })
    },
    /**
     * 获取问题列表
     * @returns {unknown} 当前处理结果
     */
    getIssueList()
    {
      this.issueLoading = true
      return listFileReconcileIssue(this.issueQuery)
        .then((response) =>
        {
          this.issueList = response.rows
          this.issueTotal = response.total
        })
        .finally(() =>
        {
          this.issueLoading = false
        })
    },
    /**
     * 获取执行列表
     * @returns {unknown} 当前处理结果
     */
    getRunList()
    {
      this.runLoading = true
      return listFileReconcileRun(this.runQuery)
        .then((response) =>
        {
          this.runList = response.rows
          this.runTotal = response.total
        })
        .finally(() =>
        {
          this.runLoading = false
        })
    },
    /**
     * 处理起始
     */
    handleStart()
    {
      this.scanning = true
      startFileReconcile({
        checkHash: this.checkHash,
      })
        .then(() =>
        {
          this.$modal.msgSuccess('文件存储对账任务已启动')
          this.refreshAll()
        })
        .finally(() =>
        {
          this.scanning = false
        })
    },
    /**
     * 处理问题查询
     */
    handleIssueQuery()
    {
      this.issueQuery.pageNum = 1
      this.getIssueList()
    },
    /**
     * 重置问题查询
     */
    resetIssueQuery()
    {
      this.$refs.issueQueryRef?.resetFields()
      this.issueQuery.pageNum = 1
      this.issueQuery.status = 'open'
      this.getIssueList()
    },
    /**
     * 处理页签变更
     * @param {unknown} tabName - 页签名称
     */
    handleTabChange(tabName)
    {
      if (tabName === 'runs')
      {
        this.getRunList()
      }
    },
    /**
     * 处理命令
     * @param {unknown} action - 操作
     * @param {Object} row - 行
     */
    handleCommand(action, row)
    {
      this.currentIssueId = row.issueId
      Object.assign(this.handleForm, {
        action,
        reason: '',
        originalName: row.originalName || row.actualKey?.split('/').pop() || '',
      })
      this.handleOpen = true
      nextTick(() => this.$refs.handleFormRef?.clearValidate())
    },
    /**
     * 提交处理
     */
    submitHandle()
    {
      this.$refs.handleFormRef?.validate((valid) =>
      {
        if (!valid) return
        this.handling = true
        handleFileReconcileIssue(this.currentIssueId, {
          action: this.handleForm.action,
          reason: this.handleForm.reason,
          originalName:
            this.handleForm.action === 'register_orphan' ? this.handleForm.originalName : undefined,
        })
          .then(() =>
          {
            this.$modal.msgSuccess('文件存储异常处理成功')
            this.handleOpen = false
            this.refreshAll()
            this.$emit('refresh')
          })
          .finally(() =>
          {
            this.handling = false
          })
      })
    },
    /**
     * 启动Polling
     */
    startPolling()
    {
      clearInterval(this.runtimeState.pollTimer)
      this.runtimeState.pollTimer = setInterval(() =>
      {
        if (!this.visible || this.stats.latestRun?.status !== 'running') return
        this.refreshAll()
      }, 3000)
    },
    /**
     * 处理Closed
     */
    handleClosed()
    {
      clearInterval(this.runtimeState.pollTimer)
      this.runtimeState.pollTimer = undefined
      this.handleOpen = false
    },
    /**
     * 格式化位置
     * @param {unknown} root - Root
     * @param {String|Number} key - 键
     * @returns {String} 处理后得到的文本
     */
    formatLocation(root, key)
    {
      return root && key ? `${root}:${key}` : '-'
    },
    /**
     * 格式化可选大小
     * @param {unknown} size - 大小
     * @returns {unknown} 当前处理结果
     */
    formatOptionalSize(size)
    {
      return size === null || size === undefined ? '-' : formatFileSize(size)
    },
    /**
     * 问题类型标签
     * @param {String} type - 类型
     * @returns {unknown} 当前处理结果
     */
    issueTypeLabel(type)
    {
      return this.issueTypeOptions.find((item) => item.value === type)?.label || type
    },
    /**
     * 严重程度标签
     * @param {unknown} severity - 严重程度
     * @returns {unknown} 当前处理结果
     */
    severityLabel(severity)
    {
      return (
        {
          critical: '严重',
          warning: '警告',
          info: '提示',
        }[severity] || severity
      )
    },
    /**
     * 严重程度标签类型
     * @param {unknown} severity - 严重程度
     * @returns {unknown} 当前处理结果
     */
    severityTagType(severity)
    {
      return (
        {
          critical: 'danger',
          warning: 'warning',
          info: 'info',
        }[severity] || 'info'
      )
    },
    /**
     * 问题状态标签
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    issueStatusLabel(status)
    {
      return (
        {
          open: '待处理',
          ignored: '已忽略',
          quarantined: '已隔离',
          resolved: '已解决',
        }[status] || status
      )
    },
    /**
     * 问题状态类型
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    issueStatusType(status)
    {
      return (
        {
          open: 'danger',
          ignored: 'info',
          quarantined: 'warning',
          resolved: 'success',
        }[status] || 'info'
      )
    },
    /**
     * 执行状态标签
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    runStatusLabel(status)
    {
      return (
        {
          running: '运行中',
          completed: '已完成',
          failed: '失败',
        }[status] || '尚未执行'
      )
    },
    /**
     * 执行状态类型
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    runStatusType(status)
    {
      return (
        {
          running: 'warning',
          completed: 'success',
          failed: 'danger',
        }[status] || 'info'
      )
    },
    /**
     * 操作标签
     * @param {unknown} action - 操作
     * @returns {unknown} 当前处理结果
     */
    actionLabel(action)
    {
      return (
        {
          ignore: '忽略异常',
          reopen: '重新打开',
          restore_source: '恢复到正式区',
          move_to_trash: '移入回收区',
          move_to_expected_root: '移到预期区域',
          quarantine_file: '隔离文件',
          restore_quarantine: '恢复隔离文件',
          delete_quarantine: '永久删除隔离文件',
          accept_current: '接受当前文件',
          register_orphan: '登记孤立文件',
        }[action] || action
      )
    },
  },
}
</script>
