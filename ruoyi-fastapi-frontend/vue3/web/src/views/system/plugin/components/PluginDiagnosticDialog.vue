<style lang="scss" scoped>
.mb16 { margin-bottom: 16px; }
.diagnostic-summary { display: grid; margin-bottom: 16px; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
.diagnostic-summary-item { min-width: 0; padding: 10px 12px; border: 1px solid var(--el-border-color-light); background: var(--el-fill-color-light); border-radius: 4px; }
.diagnostic-summary-label { display: block; margin-bottom: 6px; font-size: 12px; color: var(--el-text-color-regular); }
.diagnostic-summary-value { font-size: 14px; font-weight: 600; color: var(--el-text-color-primary); word-break: break-all; }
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
      v-if="result.message"
      :title="result.message"
      :type="result.ok ? 'success' : 'warning'"
      show-icon
      :closable="false" />

    <el-skeleton
      v-if="loading"
      :rows="6"
      animated />
    <template v-else>
      <div class="diagnostic-summary">
        <div class="diagnostic-summary-item">
          <span class="diagnostic-summary-label">插件ID</span>
          <span class="diagnostic-summary-value">{{ result.pluginId || '-' }}</span>
        </div>
        <div class="diagnostic-summary-item">
          <span class="diagnostic-summary-label">结果</span>
          <el-tag :type="result.ok ? 'success' : 'danger'">{{ result.ok ? '正常' : '异常' }}</el-tag>
        </div>
        <div class="diagnostic-summary-item" v-if="health">
          <span class="diagnostic-summary-label">状态</span>
          <span class="diagnostic-summary-value">{{ health.status || '-' }}</span>
        </div>
        <div class="diagnostic-summary-item" v-if="health">
          <span class="diagnostic-summary-label">耗时</span>
          <span class="diagnostic-summary-value">{{ health.durationMs ?? '-' }}ms</span>
        </div>
      </div>

      <!-- 分页签内容 -->
      <el-tabs>
        <el-tab-pane v-if="health" label="健康状态">
          <el-descriptions
            class="mb16"
            :column="2"
            border>
            <el-descriptions-item label="检查器">{{ health.checker || '-' }}</el-descriptions-item>
            <el-descriptions-item label="状态">{{ health.status || '-' }}</el-descriptions-item>
            <el-descriptions-item label="说明" :span="2">{{ health.message || '-' }}</el-descriptions-item>
            <el-descriptions-item label="错误" :span="2">{{ health.error || '-' }}</el-descriptions-item>
          </el-descriptions>
          <el-input
            :model-value="formatJson(health.details)"
            type="textarea"
            :rows="8"
            readonly />
        </el-tab-pane>

        <el-tab-pane v-if="diagnose" label="检查摘要">
          <el-descriptions
            class="mb16"
            :column="3"
            border>
            <el-descriptions-item label="依赖">{{ formatBoolean(diagnose.check?.dependencyOk) }}</el-descriptions-item>
            <el-descriptions-item label="Manifest">{{ formatBoolean(diagnose.check?.manifestOk) }}</el-descriptions-item>
            <el-descriptions-item label="结构">{{ formatBoolean(diagnose.check?.structureOk) }}</el-descriptions-item>
            <el-descriptions-item label="插件依赖">{{ formatBoolean(diagnose.check?.pluginDependencyOk) }}</el-descriptions-item>
            <el-descriptions-item label="菜单冲突">{{ formatBoolean(diagnose.check?.menuConflictOk) }}</el-descriptions-item>
            <el-descriptions-item label="配置项">{{ diagnose.config?.summary?.total ?? '-' }}</el-descriptions-item>
          </el-descriptions>
          <!-- 列表与表格数据 -->
          <el-table
            :data="validationItems"
            size="small"
            border
            empty-text="暂无诊断问题">
            <el-table-column
              label="分类"
              prop="category"
              width="120"
              align="center" />
            <el-table-column
              label="等级"
              width="90"
              align="center">
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">{{ getValidationLevelLabel(scope.row.level) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="类型"
              prop="kind"
              width="170"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="对象"
              prop="value"
              min-width="180"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="说明"
              prop="message"
              min-width="260"
              :show-overflow-tooltip="true" />
          </el-table>
        </el-tab-pane>

        <el-tab-pane v-if="diagnose" label="菜单计划">
          <el-input
            :model-value="formatJson(diagnose.menuPlan)"
            type="textarea"
            :rows="12"
            readonly />
        </el-tab-pane>

        <el-tab-pane label="原始数据">
          <el-input
            :model-value="formatJson(result)"
            type="textarea"
            :rows="14"
            readonly />
        </el-tab-pane>
      </el-tabs>
    </template>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="$emit('update:modelValue', false)">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
/**
 * 组件名称：PluginDiagnosticDialog
 * 功能说明：页面 / 系统管理 / 插件 / 组件 / 插件诊断对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean}  modelValue                - 模型值
 * @prop {String}   title                     - 标题
 * @prop {Object}   result                    - 结果
 * @prop {Boolean}  loading                   - 加载状态
 * @prop {Function} formatJson                - 格式化JSON
 * @prop {Function} formatBoolean             - 格式化布尔值
 * @prop {Function} getValidationLevelLabel   - 获取校验级别标签
 * @prop {Function} getValidationLevelTagType - 获取校验级别标签类型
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
  name: 'PluginDiagnosticDialog',
  emits: ['update:modelValue'],
  props:
  {
    modelValue: { type: Boolean, default: false },
    title: { type: String, default: '插件诊断' },
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    result: { type: Object, default: () => ({}) },
    loading: { type: Boolean, default: false },
    formatJson: { type: Function, required: true },
    formatBoolean: { type: Function, required: true },
    getValidationLevelLabel: { type: Function, required: true },
    getValidationLevelTagType: { type: Function, required: true },
  },
  computed:
  {
    /**
     * 健康状态
     * @returns {unknown} 当前处理结果
     */
    health()
    {
      return this.$props.result.health || null
    },
    /**
     * Diagnose
     * @returns {unknown} 当前处理结果
     */
    diagnose()
    {
      return this.$props.result.info || this.$props.result.check ? this.$props.result : null
    },
    /**
     * 校验项集合
     * @returns {Array} 处理后得到的列表
     */
    validationItems()
    {
      const check = this.diagnose?.check || {}
      const groups = [
        ['依赖', check.dependencies],
        ['Manifest 错误', check.manifestIssues],
        ['Manifest 警告', check.manifestWarnings],
        ['插件依赖', check.pluginDependencyErrors],
        ['结构', check.structureErrors],
        ['菜单冲突', check.menuConflicts],
      ]
      return groups.flatMap(([category, items]) =>
        Array.isArray(items)
          ? items.map((item) => ({
              category,
              level: item.level || (category.includes('警告') ? 'warning' : 'error'),
              kind: item.kind || item.name || item.status || '-',
              value:
                item.value || item.requirement || item.path || item.pluginId || item.perms || '-',
              message: item.message || item.suggestion || item.reason || '',
            }))
          : []
      )
    },
  },
}
</script>
