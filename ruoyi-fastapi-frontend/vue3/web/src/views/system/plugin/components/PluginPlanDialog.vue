<style lang="scss" scoped>
.mb16 { margin-bottom: 16px; }
.mr12 { margin-right: 12px; }
.plan-summary { display: grid; margin-bottom: 16px; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.plan-summary-item { min-width: 0; padding: 10px 12px; border: 1px solid var(--el-border-color-light); background: var(--el-fill-color-light); border-radius: 4px; }
.plan-summary-label { display: block; margin-bottom: 6px; font-size: 12px; color: var(--el-text-color-regular); }
.plan-summary-value { font-size: 14px; font-weight: 600; color: var(--el-text-color-primary); word-break: break-all; }
.plan-summary-value.is-danger { color: var(--el-color-danger); }
.plan-order-tag { margin-right: 6px; margin-bottom: 4px; }
@media (max-width: 1200px) {
  .plan-summary { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 768px) {
  .plan-summary { grid-template-columns: 1fr; }
}
</style>

<template>
  <!-- 弹窗与表单操作 -->
  <el-dialog
    :title="title"
    :model-value="modelValue"
    width="min(920px, calc(100vw - 32px))"
    append-to-body
    @update:model-value="$emit('update:modelValue', $event)">
    <el-alert
      class="mb16"
      v-if="planResult.message"
      :title="planResult.message"
      :type="planResult.ok ? 'success' : 'warning'"
      show-icon
      :closable="false" />
    <div class="plan-summary">
      <div class="plan-summary-item">
        <span class="plan-summary-label">计划操作</span>
        <span class="plan-summary-value">{{ formatPluginOperation(planResult.operation) }}</span>
      </div>
      <div class="plan-summary-item">
        <span class="plan-summary-label">目标插件</span>
        <span class="plan-summary-value">{{ planResult.requestedPluginIds.length }}</span>
      </div>
      <div class="plan-summary-item">
        <span class="plan-summary-label">可执行</span>
        <span class="plan-summary-value">{{ planResult.executablePluginIds.length }}</span>
      </div>
      <div class="plan-summary-item">
        <span class="plan-summary-label">阻塞项</span>
        <span class="plan-summary-value is-danger">{{ planResult.blockerCount }}</span>
      </div>
    </div>
    <el-descriptions
      class="mb16"
      :column="1"
      border>
      <!-- 目标范围 -->
      <el-descriptions-item label="目标范围">{{ formatPluginIdsForDisplay(planResult.requestedPluginIds) }}</el-descriptions-item>
      <!-- 执行顺序 -->
      <el-descriptions-item label="执行顺序">
        <el-tag
          class="plan-order-tag"
          :key="pluginId"
          v-for="pluginId in planResult.executablePluginIds"
          type="info">{{ pluginId }}</el-tag>
        <span v-if="!planResult.executablePluginIds.length">-</span>
      </el-descriptions-item>
    </el-descriptions>

    <!-- 分页签内容 -->
    <el-tabs>
      <!-- 计划项 -->
      <el-tab-pane label="计划项">
        <!-- 列表与表格数据 -->
        <el-table
          :data="planResult.items"
          size="small"
          border
          empty-text="暂无计划项">
          <el-table-column
            label="顺序"
            prop="order"
            width="70"
            align="center" />
          <el-table-column
            label="插件ID"
            prop="pluginId"
            width="140"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="插件名称"
            prop="name"
            min-width="150"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="版本"
            prop="version"
            width="100"
            align="center" />
          <el-table-column
            label="显式选择"
            width="90"
            align="center">
            <template #default="scope">
              <el-tag :type="scope.row.requested ? 'success' : 'info'">{{ scope.row.requested ? '是' : '依赖' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="可执行"
            width="90"
            align="center">
            <template #default="scope">
              <el-tag :type="getPlanReadyTagType(scope.row.ready)">{{ scope.row.ready ? '是' : '否' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="依赖"
            min-width="180"
            :show-overflow-tooltip="true">
            <template #default="scope">
              <span>{{ formatPlanDependencies(scope.row.dependencies) }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="阻塞项"
            width="90"
            align="center">
            <template #default="scope">
              <el-tag :type="scope.row.blockers?.length ? 'danger' : 'success'">{{ scope.row.blockers?.length || 0 }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <!-- 阻塞原因 -->
      <el-tab-pane label="阻塞原因">
        <!-- 列表与表格数据 -->
        <el-table
          :data="planResult.blockers"
          size="small"
          border
          empty-text="暂无阻塞项">
          <el-table-column
            label="插件ID"
            prop="pluginId"
            width="140"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="依赖插件"
            prop="dependencyId"
            width="140"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="状态"
            width="150"
            align="center">
            <template #default="scope">
              <el-tag type="danger">{{ getPlanBlockerStatusLabel(scope.row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="说明"
            prop="message"
            min-width="320"
            :show-overflow-tooltip="true" />
        </el-table>
      </el-tab-pane>
      <!-- 执行结果 -->
      <el-tab-pane label="执行结果">
        <el-descriptions
          class="mb16"
          :column="4"
          border>
          <el-descriptions-item label="总数">{{ batchResult.summary.total }}</el-descriptions-item>
          <el-descriptions-item label="成功">{{ batchResult.summary.succeeded }}</el-descriptions-item>
          <el-descriptions-item label="失败">{{ batchResult.summary.failed }}</el-descriptions-item>
          <el-descriptions-item label="跳过">{{ batchResult.summary.skipped }}</el-descriptions-item>
        </el-descriptions>
        <!-- 列表与表格数据 -->
        <el-table
          :data="batchResult.executed"
          size="small"
          border
          empty-text="暂无执行记录">
          <el-table-column
            label="插件ID"
            prop="pluginId"
            width="140"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="操作"
            width="90"
            align="center">
            <template #default="scope">{{ formatPluginOperation(scope.row.operation) }}</template>
          </el-table-column>
          <el-table-column
            label="状态"
            width="90"
            align="center">
            <template #default="scope">
              <el-tag :type="scope.row.ok ? 'success' : 'danger'">{{ scope.row.status || '-' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="耗时"
            prop="durationMs"
            width="90"
            align="center">
            <template #default="scope">{{ scope.row.durationMs ?? '-' }}ms</template>
          </el-table-column>
          <el-table-column
            label="说明"
            prop="message"
            min-width="220"
            :show-overflow-tooltip="true" />
          <el-table-column
            label="建议"
            prop="suggestion"
            min-width="260"
            :show-overflow-tooltip="true" />
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <div class="dialog-footer">
        <el-switch
          class="mr12"
          :model-value="continueOnError"
          active-text="失败后继续"
          inactive-text="失败即中止"
          @update:model-value="$emit('update:continueOnError', $event)" />
        <el-button
          type="primary"
          :disabled="!canExecuteBatchPlan"
          :loading="loading"
          v-hasPermi="['system:plugin:edit']"
          @click="$emit('execute')">执行计划：{{ formatPluginOperation(planResult.operation) }}</el-button>
        <el-button @click="$emit('update:modelValue', false)">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：PluginPlanDialog
 * 功能说明：页面 / 系统管理 / 插件 / 组件 / 插件计划对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean}  modelValue                - 模型值
 * @prop {String}   title                     - 标题
 * @prop {Object}   planResult                - 计划结果
 * @prop {Object}   batchResult               - 批量结果
 * @prop {Boolean}  continueOnError           - Continue响应错误
 * @prop {Boolean}  loading                   - 加载状态
 * @prop {Function} formatPluginOperation     - 格式化插件操作
 * @prop {Function} formatPluginIdsForDisplay - 格式化插件标识集合用于显示
 * @prop {Function} formatPlanDependencies    - 格式化计划Dependencies
 * @prop {Function} getPlanReadyTagType       - 获取计划就绪标签类型
 * @prop {Function} getPlanBlockerStatusLabel - 获取计划Blocker状态标签
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
export default
{
  name: 'PluginPlanDialog',
  emits: ['update:modelValue', 'update:continueOnError', 'execute'],
  props:
  {
    modelValue: { type: Boolean, default: false },
    title: { type: String, default: '插件依赖计划' },
    planResult: { type: Object, required: true },
    batchResult: { type: Object, required: true },
    continueOnError: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    formatPluginOperation: { type: Function, required: true },
    formatPluginIdsForDisplay: { type: Function, required: true },
    formatPlanDependencies: { type: Function, required: true },
    getPlanReadyTagType: { type: Function, required: true },
    getPlanBlockerStatusLabel: { type: Function, required: true },
  },
  computed:
  {
    /**
     * 判断Execute批量计划
     * @returns {unknown} 当前处理结果
     */
    canExecuteBatchPlan()
    {
      return this.$props.planResult.ok && this.$props.planResult.executablePluginIds.length > 0
    },
  },
}
</script>
