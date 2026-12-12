<style lang="scss" scoped>
.mb16 { margin-bottom: 16px; }
.dependency-summary { display: grid; margin-bottom: 16px; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; }
.dependency-summary-item { min-width: 0; padding: 10px 12px; border: 1px solid var(--el-border-color-light); background: var(--el-fill-color-light); border-radius: 4px; }
.dependency-summary-label { display: block; margin-bottom: 6px; font-size: 12px; color: var(--el-text-color-regular); }
.dependency-summary-value { font-size: 14px; font-weight: 600; color: var(--el-text-color-primary); word-break: break-all; }
.dependency-summary-value.is-danger { color: var(--el-color-danger); }
.dependency-policy-messages { display: grid; gap: 4px; }
.dependency-policy-next { margin-top: 6px; color: var(--el-text-color-regular); }
.dependency-command-cell { display: flex; align-items: center; gap: 8px; }
.dependency-command-text { overflow: hidden; min-width: 0; font-family: monospace; color: var(--el-text-color-primary); white-space: nowrap; text-overflow: ellipsis; flex: 1; }
@media (max-width: 1200px) {
  .dependency-summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 768px) {
  .dependency-summary { grid-template-columns: 1fr; }
}
</style>

<template>
  <!-- 插件依赖 -->
  <el-dialog
    title="插件依赖"
    :model-value="modelValue"
    width="min(860px, calc(100vw - 32px))"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)">
    <el-alert
      class="mb16"
      v-if="result.message"
      :title="result.message"
      :type="result.ok ? 'success' : 'warning'"
      show-icon
      :closable="false" />
    <div class="dependency-summary">
      <div class="dependency-summary-item">
        <span class="dependency-summary-label">插件ID</span>
        <span class="dependency-summary-value">{{ result.pluginId || '-' }}</span>
      </div>
      <div class="dependency-summary-item">
        <span class="dependency-summary-label">依赖检查</span>
        <el-tag :type="result.dependencyOk ? 'success' : 'danger'">{{ formatBoolean(result.dependencyOk) }}</el-tag>
      </div>
      <div class="dependency-summary-item">
        <span class="dependency-summary-label">缺失依赖</span>
        <span class="dependency-summary-value is-danger">{{ dependencyProblemCount }}</span>
      </div>
      <div class="dependency-summary-item">
        <span class="dependency-summary-label">安装计划</span>
        <span class="dependency-summary-value">{{ result.planCount ?? (result.plan || []).length }}</span>
      </div>
      <div class="dependency-summary-item">
        <span class="dependency-summary-label">安装策略</span>
        <el-tag v-if="policy" :type="policyTagType">{{ policy.mode || '-' }}</el-tag>
        <span class="dependency-summary-value" v-else>-</span>
      </div>
    </div>
    <el-alert
      class="mb16"
      v-if="policy"
      :title="policySummaryTitle"
      :type="policyAllowed ? 'success' : 'warning'"
      show-icon
      :closable="false">
      <template #default>
        <div class="dependency-policy-messages" v-if="policyMessages.length">
          <div :key="message" v-for="message in policyMessages">
            {{ message }}
          </div>
        </div>
        <div class="dependency-policy-next" v-if="policyNextStep">
          {{ policyNextStep }}
        </div>
      </template>
    </el-alert>
    <!-- 分页签内容 -->
    <el-tabs>
      <!-- 依赖状态 -->
      <el-tab-pane label="依赖状态">
        <!-- 列表与表格数据 -->
        <el-table
          :data="result.dependencies || []"
          size="small"
          border
          empty-text="暂无依赖声明">
          <el-table-column
            label="类型"
            prop="kind"
            width="90"
            align="center" />
          <el-table-column
            label="依赖"
            prop="requirement"
            min-width="200"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="已安装版本"
            min-width="130"
            :show-overflow-tooltip="true">
            <template #default="scope">{{ scope.row.installedVersion || '-' }}</template>
          </el-table-column>
          <el-table-column
            label="安装状态"
            width="100"
            align="center">
            <template #default="scope">
              <el-tag :type="getDependencyTagType(scope.row)">{{ formatDependencyInstalled(scope.row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="版本满足"
            width="100"
            align="center">
            <template #default="scope">
              <el-tag :type="getDependencyTagType(scope.row)">{{ formatDependencyVersionSatisfied(scope.row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="说明"
            prop="message"
            min-width="240"
            :show-overflow-tooltip="true" />
        </el-table>
      </el-tab-pane>
      <!-- 安装计划 -->
      <el-tab-pane label="安装计划">
        <!-- 列表与表格数据 -->
        <el-table
          :data="result.plan || []"
          size="small"
          border
          empty-text="暂无安装计划">
          <el-table-column
            label="类型"
            prop="kind"
            width="90"
            align="center" />
          <el-table-column
            label="依赖"
            prop="requirement"
            min-width="150"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="工作目录"
            prop="workdir"
            min-width="220"
            :show-overflow-tooltip="true" />
          <el-table-column label="命令" min-width="300">
            <template #default="scope">
              <div class="dependency-command-cell">
                <span class="dependency-command-text">{{ scope.row.commandText || '-' }}</span>
                <el-tooltip content="复制命令" placement="top">
                  <el-button
                    link
                    type="primary"
                    icon="CopyDocument"
                    :disabled="!scope.row.commandText"
                    @click="copyDependencyCommand(scope.row.commandText)" />
                </el-tooltip>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <!-- 策略判定 -->
      <el-tab-pane v-if="policy" label="策略判定">
        <el-descriptions
          class="mb16"
          :column="2"
          border
          size="small">
          <el-descriptions-item label="策略模式">{{ policy.mode || '-' }}</el-descriptions-item>
          <el-descriptions-item label="允许执行">
            <el-tag :type="policyAllowed ? 'success' : 'danger'">{{ policyAllowed ? '允许' : '阻断' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="阻断原因">{{ formatPolicyList(policy.reasons) }}</el-descriptions-item>
          <el-descriptions-item label="前置要求">{{ formatPolicyList(policy.requirements) }}</el-descriptions-item>
          <el-descriptions-item label="风险提示">{{ formatPolicyList(policy.warnings) }}</el-descriptions-item>
        </el-descriptions>
        <!-- 列表与表格数据 -->
        <el-table
          :data="policy.items || []"
          size="small"
          border
          empty-text="暂无策略项">
          <el-table-column
            label="类型"
            prop="kind"
            width="90"
            align="center" />
          <el-table-column
            label="依赖"
            prop="requirement"
            min-width="180"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="判定"
            width="90"
            align="center">
            <template #default="scope">
              <el-tag :type="scope.row.allowed ? 'success' : 'danger'">{{ scope.row.allowed ? '允许' : '阻断' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="锁定版本"
            min-width="120"
            :show-overflow-tooltip="true">
            <template #default="scope">{{ scope.row.lockedVersion || '-' }}</template>
          </el-table-column>
          <el-table-column
            label="离线制品"
            min-width="220"
            :show-overflow-tooltip="true">
            <template #default="scope">{{ scope.row.artifactPath || '-' }}</template>
          </el-table-column>
          <el-table-column
            label="说明"
            min-width="260"
            :show-overflow-tooltip="true">
            <template #default="scope">{{ formatPolicyItemMessage(scope.row) }}</template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :disabled="isCapabilityOperationBlocked(result.capability, 'dependency_install')"
          :loading="loading"
          @click="$emit('dry-run')">生成安装计划</el-button>
        <el-button
          type="success"
          :disabled="!canInstall"
          :loading="loading"
          v-hasPermi="['system:plugin:edit']"
          @click="$emit('install')">执行依赖安装</el-button>
        <el-button @click="$emit('update:modelValue', false)">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：PluginDependencyDialog
 * 功能说明：页面 / 系统管理 / 插件 / 组件 / 插件依赖对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean}  modelValue                       - 模型值
 * @prop {Object}   result                           - 结果
 * @prop {Boolean}  loading                          - 加载状态
 * @prop {Function} isCapabilityOperationBlocked     - 是否能力操作已阻止
 * @prop {Function} formatBoolean                    - 格式化布尔值
 * @prop {Function} getDependencyTagType             - 获取依赖标签类型
 * @prop {Function} formatDependencyInstalled        - 格式化依赖Installed
 * @prop {Function} formatDependencyVersionSatisfied - 格式化依赖版本满足
 *
 * 事件说明：
 * @event formatPolicyList        - 格式化策略列表
 * @event formatPolicyItemMessage - 格式化策略项消息
 * @event copyDependencyCommand   - 复制依赖命令
 * @event copyText                - 复制文本
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { ElMessage } from 'element-plus'
export default
{
  name: 'PluginDependencyDialog',
  emits: ['update:modelValue', 'dry-run', 'install'],
  props:
  {
    modelValue: { type: Boolean, default: false },
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    result: { type: Object, default: () => ({}) },
    loading: { type: Boolean, default: false },
    isCapabilityOperationBlocked: { type: Function, required: true },
    formatBoolean: { type: Function, required: true },
    getDependencyTagType: { type: Function, required: true },
    formatDependencyInstalled: { type: Function, required: true },
    formatDependencyVersionSatisfied: { type: Function, required: true },
  },
  computed:
  {
    /**
     * 依赖Problem数量
     * @returns {Number} 计算后得到的数值
     */
    dependencyProblemCount()
    {
      const dependencies = Array.isArray(this.$props.result.dependencies)
        ? this.$props.result.dependencies
        : []
      return dependencies.filter((item) => item.status !== 'skipped' && !item.ok).length
    },
    /**
     * 策略
     * @returns {unknown} 当前处理结果
     */
    policy()
    {
      const policyPayload = this.$props.result.policy
      return policyPayload && typeof policyPayload === 'object' ? policyPayload : null
    },
    /**
     * 策略Allowed
     * @returns {Boolean} 是否满足对应条件
     */
    policyAllowed()
    {
      return this.policy?.allowed === true
    },
    /**
     * 策略标签类型
     * @returns {String} 处理后得到的文本
     */
    policyTagType()
    {
      return this.policyAllowed ? 'success' : 'warning'
    },
    /**
     * 策略摘要标题
     * @returns {String} 处理后得到的文本
     */
    policySummaryTitle()
    {
      return this.policyAllowed ? '策略允许执行真实安装' : '策略已阻断真实安装'
    },
    /**
     * 策略Messages
     * @returns {Array} 处理后得到的列表
     */
    policyMessages()
    {
      if (!this.policy)
      {
        return []
      }
      return [
        ...(Array.isArray(this.policy.reasons) ? this.policy.reasons : []),
        ...(Array.isArray(this.policy.requirements) ? this.policy.requirements : []),
        ...(Array.isArray(this.policy.warnings) ? this.policy.warnings : []),
      ]
    },
    /**
     * 策略下一项步骤
     * @returns {String} 处理后得到的文本
     */
    policyNextStep()
    {
      if (!this.policy || this.policyAllowed)
      {
        return ''
      }
      if (this.policy.mode === 'plan_only')
      {
        return 'Web 管理端仅生成安装计划；真实安装请使用 CLI install-deps 受控执行。'
      }
      return '请按策略要求补齐确认参数、锁文件或离线制品后重试。'
    },
    /**
     * 判断安装
     * @returns {unknown} 当前处理结果
     */
    canInstall()
    {
      return (
        !this.$props.isCapabilityOperationBlocked(
          this.$props.result.capability,
          'dependency_install'
        ) &&
        Array.isArray(this.$props.result.plan) &&
        this.$props.result.plan.length > 0 &&
        this.policy?.allowed !== false
      )
    },
  },
  methods:
  {
    /**
     * 格式化策略列表
     * @param {Array} items - 项集合
     * @returns {String} 处理后得到的文本
     */
    formatPolicyList(items)
    {
      return Array.isArray(items) && items.length ? items.join('；') : '-'
    },
    /**
     * 格式化策略项消息
     * @param {unknown} item - 项
     * @returns {unknown} 当前处理结果
     */
    formatPolicyItemMessage(item)
    {
      return this.formatPolicyList([
        ...(Array.isArray(item.reasons) ? item.reasons : []),
        ...(Array.isArray(item.requirements) ? item.requirements : []),
        ...(Array.isArray(item.warnings) ? item.warnings : []),
      ])
    },
    /**
     * 复制依赖命令
     * @param {unknown} commandText - 命令文本
     */
    copyDependencyCommand(commandText)
    {
      if (!commandText)
      {
        return
      }
      this.copyText(commandText)
        .then(() =>
        {
          ElMessage.success('命令已复制')
        })
        .catch(() =>
        {
          ElMessage.error('复制失败，请手动复制命令')
        })
    },
    /**
     * 复制文本
     * @param {String} text - 文本
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async copyText(text)
    {
      if (navigator.clipboard?.writeText)
      {
        await navigator.clipboard.writeText(text)
        return
      }
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.setAttribute('readonly', 'readonly')
      textarea.style.position = 'fixed'
      textarea.style.left = '-9999px'
      document.body.appendChild(textarea)
      textarea.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(textarea)
      if (!ok)
      {
        throw new Error('copy failed')
      }
    },
  },
}
</script>
