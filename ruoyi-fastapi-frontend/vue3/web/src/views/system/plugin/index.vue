<style lang="scss" scoped>
.mb16 { margin-bottom: 16px; }
.mr12 { margin-right: 12px; }
.plugin-selection-tag { height: 32px; line-height: 30px; }
.plugin-switch-tooltip-target { display: inline-flex; align-items: center; }
.plugin-action-buttons { display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.plugin-action-buttons :deep(.el-button) { margin-left: 0; }
.plugin-query-form :deep(.el-input), .plugin-query-form :deep(.el-select) { width: 220px; }
.plugin-audit-drawer { display: flex; min-height: 100%; flex-direction: column; }
.plugin-audit-search { padding: 12px 12px 4px; border: 1px solid var(--el-border-color-light); margin-bottom: 12px; border-radius: 4px; }
.plugin-audit-search { background: var(--el-bg-color); }
.plugin-audit-maintenance { border: 1px solid var(--el-border-color-light); margin-bottom: 12px; background: var(--el-fill-color-light); border-radius: 4px; }
.plugin-audit-maintenance :deep(.el-collapse-item__header) { height: 40px; padding: 0 12px; border-bottom-color: transparent; background: transparent; }
.plugin-audit-maintenance :deep(.el-collapse-item__wrap) { border-bottom: 0; background: transparent; }
.plugin-audit-maintenance :deep(.el-collapse-item__content) { padding: 0 12px 12px; }
.plugin-audit-maintenance-title { margin-right: 8px; font-weight: 600; color: var(--el-text-color-regular); }
.plugin-log-toolbar { display: flex; flex-wrap: wrap; align-items: center; }
.plugin-log-toolbar :deep(.el-form-item) { margin-bottom: 10px; }
.plugin-audit-date-range :deep(.el-date-editor) { width: 220px; }
.plugin-audit-table { min-height: 0; flex: 1; }
.plugin-audit-table-toolbar { display: flex; margin-bottom: 10px; align-items: center; justify-content: space-between; }
.plugin-audit-table-actions { flex: 1; }
.drawer-footer { margin-top: 16px; text-align: right; }
@media (max-width: 768px) {
  .plugin-audit-table-toolbar { align-items: flex-start; flex-direction: column; gap: 10px; }
}
</style>

<template>
  <div class="app-container">
    <!-- 表单与查询条件 -->
    <el-form
      ref="queryRef"
      class="plugin-query-form"
      :model="queryParams"
      :inline="true"
      v-show="showSearch"
      label-width="68px">
      <!-- 插件ID -->
      <el-form-item label="插件ID" prop="pluginId">
        <el-input
          v-model="queryParams.pluginId"
          placeholder="请输入插件ID"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 插件名称 -->
      <el-form-item label="插件名称" prop="pluginName">
        <el-input
          v-model="queryParams.pluginName"
          placeholder="请输入插件名称"
          clearable
          @keyup.enter="handleQuery" />
      </el-form-item>
      <!-- 启用设置 -->
      <el-form-item label="启用设置" prop="enabled">
        <el-select
          v-model="queryParams.enabled"
          placeholder="启用设置"
          clearable>
          <el-option label="启用" value="0" />
          <el-option label="停用" value="1" />
        </el-select>
      </el-form-item>
      <!-- 插件状态 -->
      <el-form-item label="插件状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="插件状态"
          clearable>
          <el-option
            :key="item.value"
            v-for="item in pluginStatusOptions"
            :label="item.label"
            :value="item.value" />
        </el-select>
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
          type="primary"
          plain
          icon="Share"
          :disabled="!selectedPluginIds.length"
          v-hasPermi="['system:plugin:query']"
          @click="handlePlan('install')">安装计划</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Connection"
          :disabled="!selectedPluginIds.length"
          v-hasPermi="['system:plugin:query']"
          @click="handlePlan('enable')">启用计划</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Upload"
          :disabled="!selectedPluginIds.length"
          v-hasPermi="['system:plugin:query']"
          @click="handlePlan('upgrade')">升级计划</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          plain
          icon="Tickets"
          v-hasPermi="['system:plugin:query']"
          @click="handleOperationLog">审计记录</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-tooltip
          :content="formatPluginIdsForDisplay(selectedPluginIds)"
          :disabled="!selectedPluginIds.length"
          placement="top">
          <el-tag
            class="plugin-selection-tag"
            :type="selectedPluginIds.length ? 'success' : 'info'"
            :closable="!!selectedPluginIds.length"
            :disable-transitions="true"
            @close="clearSelectedPlugins">{{ planTargetSummary }}</el-tag>
        </el-tooltip>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @query-table="getList"></right-toolbar>
    </el-row>

    <!-- 列表与表格数据 -->
    <el-table
      ref="pluginTableRef"
      v-loading="loading"
      :data="pluginList"
      row-key="pluginId"
      @selection-change="handleSelectionChange">
      <el-table-column
        type="selection"
        width="55"
        align="center"
        :selectable="canSelectForBatch" />
      <!-- 插件ID -->
      <el-table-column
        label="插件ID"
        align="center"
        prop="pluginId"
        width="120"
        :show-overflow-tooltip="true" />
      <!-- 插件名称 -->
      <el-table-column
        label="插件名称"
        align="center"
        prop="pluginName"
        min-width="140"
        :show-overflow-tooltip="true" />
      <!-- 代码版本 -->
      <el-table-column
        label="代码版本"
        align="center"
        prop="version"
        width="100" />
      <!-- 已安装版本 -->
      <el-table-column
        label="已安装版本"
        align="center"
        prop="installedVersion"
        width="110">
        <template #default="scope">
          <span>{{ scope.row.installedVersion || '-' }}</span>
        </template>
      </el-table-column>
      <!-- 启用设置 -->
      <el-table-column
        label="启用设置"
        align="center"
        width="90">
        <template #default="scope">
          <el-tooltip
            :content="getEnabledSwitchTooltip(scope.row)"
            :disabled="!isEnabledSwitchBlocked(scope.row)"
            placement="top">
            <span class="plugin-switch-tooltip-target">
              <el-switch
                v-model="scope.row.enabled"
                :aria-label="scope.row.pluginName + '启用设置'"
                active-value="0"
                inactive-value="1"
                :disabled="isEnabledSwitchBlocked(scope.row)"
                v-hasPermi="['system:plugin:edit']"
                @change="handleEnabledChange(scope.row)" />
            </span>
          </el-tooltip>
        </template>
      </el-table-column>
      <!-- 插件状态 -->
      <el-table-column
        label="插件状态"
        align="center"
        prop="status"
        width="110">
        <template #default="scope">
          <el-tag :type="getStatusTagType(scope.row.status)">{{ getStatusLabel(scope.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <!-- 制品发布 -->
      <el-table-column
        label="制品发布"
        align="center"
        min-width="220">
        <template #default="scope">
          <plugin-release-status v-if="scope.row.source === 'artifact'" :plugin="scope.row" />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <!-- 来源 -->
      <el-table-column
        label="来源"
        align="center"
        prop="source"
        width="80" />
      <!-- 更新时间 -->
      <el-table-column
        label="更新时间"
        align="center"
        prop="updateTime"
        width="165">
        <template #default="scope">
          <span>{{ formatPluginTime(scope.row.updateTime) }}</span>
        </template>
      </el-table-column>
      <!-- 操作 -->
      <el-table-column
        label="操作"
        align="center"
        width="260"
        fixed="right"
        class-name="small-padding fixed-width">
        <template #default="scope">
          <div class="plugin-action-buttons">
            <el-tooltip content="详情" placement="top">
              <el-button
                link
                type="primary"
                icon="View"
                aria-label="详情"
                v-hasPermi="['system:plugin:query']"
                @click="handleDetail(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="!isOrphanPlugin(scope.row)"
              content="配置"
              placement="top">
              <el-button
                link
                type="primary"
                icon="Setting"
                aria-label="配置"
                v-hasPermi="['system:plugin:query']"
                @click="handleConfig(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="!isOrphanPlugin(scope.row)"
              content="依赖"
              placement="top">
              <el-button
                link
                type="primary"
                icon="Connection"
                aria-label="依赖"
                v-hasPermi="['system:plugin:query']"
                @click="handleDependencies(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="!isOrphanPlugin(scope.row)"
              content="检查"
              placement="top">
              <el-button
                link
                type="primary"
                icon="CircleCheck"
                aria-label="检查"
                v-hasPermi="['system:plugin:query']"
                @click="handleCheck(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="!isOrphanPlugin(scope.row)"
              content="健康检查"
              placement="top">
              <el-button
                link
                type="primary"
                icon="FirstAidKit"
                aria-label="健康检查"
                v-hasPermi="['system:plugin:query']"
                @click="handleHealth(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="!isOrphanPlugin(scope.row)"
              content="诊断包"
              placement="top">
              <el-button
                link
                type="primary"
                icon="DocumentChecked"
                aria-label="诊断包"
                v-hasPermi="['system:plugin:query']"
                @click="handleDiagnose(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="canInstall(scope.row)"
              :content="getOperationTooltip(scope.row, 'install', '安装')"
              placement="top">
              <el-button
                link
                type="success"
                icon="Download"
                aria-label="安装"
                :disabled="isOperationBlocked(scope.row, 'install')"
                v-hasPermi="['system:plugin:edit']"
                @click="handleInstallDryRun(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="canUpgrade(scope.row)"
              :content="getOperationTooltip(scope.row, 'upgrade', '升级')"
              placement="top">
              <el-button
                link
                type="warning"
                icon="Upload"
                aria-label="升级"
                :disabled="isOperationBlocked(scope.row, 'upgrade')"
                v-hasPermi="['system:plugin:edit']"
                @click="handleUpgradeDryRun(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="canUninstall(scope.row)"
              :content="getOperationTooltip(scope.row, 'uninstall', '卸载')"
              placement="top">
              <el-button
                link
                type="danger"
                icon="SwitchButton"
                aria-label="卸载"
                :disabled="isOperationBlocked(scope.row, 'uninstall')"
                v-hasPermi="['system:plugin:edit']"
                @click="handleUninstallDryRun(scope.row)" />
            </el-tooltip>
            <el-tooltip
              v-if="isOrphanPlugin(scope.row)"
              content="清理孤儿元数据"
              placement="top">
              <el-button
                link
                type="danger"
                icon="Delete"
                aria-label="清理孤儿元数据"
                v-hasPermi="['system:plugin:remove']"
                @click="handlePurgeDryRun(scope.row)" />
            </el-tooltip>
          </div>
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

    <plugin-detail-dialog
      v-model="detailOpen"
      :detail="detail"
      :get-status-label="getStatusLabel"
      :format-plugin-time="formatPluginTime"
      :format-config-default-value="formatConfigDefaultValue"
      :format-config-constraint="formatConfigConstraint"
      :migration-history="migrationHistory"
      :migration-loading="migrationLoading"
      @repair="handleRepairFromDetail"
      @mark-migration-success="handleMarkMigrationSuccess"
      @mark-migration-failed="handleMarkMigrationFailed" />

    <plugin-dependency-dialog
      v-model="dependencyOpen"
      :result="dependencyResult"
      :loading="dependencyLoading"
      :is-capability-operation-blocked="isCapabilityOperationBlocked"
      :format-boolean="formatBoolean"
      :get-dependency-tag-type="getDependencyTagType"
      :format-dependency-installed="formatDependencyInstalled"
      :format-dependency-version-satisfied="formatDependencyVersionSatisfied"
      @dry-run="handleDependencyDryRun"
      @install="handleDependencyInstall" />

    <plugin-diagnostic-dialog
      v-model="diagnosticOpen"
      :title="diagnosticTitle"
      :result="diagnosticResult"
      :loading="diagnosticLoading"
      :format-json="formatJson"
      :format-boolean="formatBoolean"
      :get-validation-level-label="getValidationLevelLabel"
      :get-validation-level-tag-type="getValidationLevelTagType" />

    <plugin-plan-dialog
      v-model="planOpen"
      v-model:continue-on-error="batchContinueOnError"
      :title="planTitle"
      :plan-result="planResult"
      :batch-result="batchResult"
      :loading="planLoading"
      :format-plugin-operation="formatPluginOperation"
      :format-plugin-ids-for-display="formatPluginIdsForDisplay"
      :format-plan-dependencies="formatPlanDependencies"
      :get-plan-ready-tag-type="getPlanReadyTagType"
      :get-plan-blocker-status-label="getPlanBlockerStatusLabel"
      @execute="handleExecuteBatch(false)" />

    <!-- 插件操作审计 -->
    <el-drawer
      v-model="operationLogOpen"
      title="插件操作审计"
      size="max(50vw, min(600px, 100vw))"
      append-to-body>
      <div class="plugin-audit-drawer">
        <div class="plugin-audit-search" v-show="operationLogShowSearch">
          <!-- 表单与查询条件 -->
          <el-form
            class="plugin-query-form plugin-log-toolbar"
            :model="operationLogQueryParams"
            :inline="true"
            label-width="68px">
            <el-form-item label="插件ID">
              <el-input
                v-model="operationLogQueryParams.pluginId"
                placeholder="请输入插件ID"
                clearable
                @keyup.enter="handleOperationLogQuery" />
            </el-form-item>
            <el-form-item label="操作">
              <el-select
                v-model="operationLogQueryParams.operation"
                placeholder="操作类型"
                clearable>
                <el-option
                  :key="item.value"
                  v-for="item in pluginOperationType"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select
                v-model="operationLogQueryParams.status"
                placeholder="执行状态"
                clearable>
                <el-option
                  :key="item.value"
                  v-for="item in operationLogStatusOptions"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item class="plugin-audit-date-range" label="创建时间">
              <el-date-picker
                v-model="operationLogDateRange"
                value-format="YYYY-MM-DD"
                type="daterange"
                range-separator="-"
                start-placeholder="开始日期"
                end-placeholder="结束日期" />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                icon="Search"
                @click="handleOperationLogQuery">搜索</el-button>
              <el-button icon="Refresh" @click="resetOperationLogQuery">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <el-collapse class="plugin-audit-maintenance" v-model="operationLogMaintenanceActive">
          <el-collapse-item name="retention">
            <template #title>
              <span class="plugin-audit-maintenance-title">审计保留策略</span>
              <el-tag size="small" type="info">默认 {{ operationLogRetentionDefaultDays }} 天</el-tag>
            </template>
            <el-form
              class="plugin-log-toolbar"
              :model="operationLogRetentionForm"
              :inline="true"
              label-width="84px">
              <el-form-item label="保留天数">
                <el-input-number
                  v-model="operationLogRetentionForm.retentionDays"
                  style="width: 150px"
                  :min="0"
                  :max="3650"
                  controls-position="right" />
              </el-form-item>
              <el-form-item>
                <el-button
                  icon="DocumentChecked"
                  :loading="operationLogRetentionLoading"
                  @click="handleOperationLogRetentionPreview">预览清理</el-button>
                <el-button
                  type="danger"
                  plain
                  icon="Delete"
                  :loading="operationLogRetentionLoading"
                  v-hasPermi="['system:plugin:edit']"
                  @click="handleOperationLogRetentionClean">确认清理</el-button>
              </el-form-item>
            </el-form>
            <el-alert
              v-if="operationLogRetentionResult.matchedCount !== undefined"
              :title="formatRetentionMessage(operationLogRetentionResult)"
              :type="operationLogRetentionResult.deletedCount ? 'success' : 'info'"
              show-icon
              :closable="false" />
          </el-collapse-item>
        </el-collapse>

        <div class="plugin-audit-table">
          <div class="plugin-audit-table-toolbar">
            <el-row class="plugin-audit-table-actions" :gutter="10">
              <el-col :span="1.5">
                <el-button
                  type="warning"
                  plain
                  icon="Download"
                  :loading="operationLogExportLoading"
                  v-hasPermi="['system:plugin:export']"
                  @click="handleOperationLogExport">导出</el-button>
              </el-col>
            </el-row>
            <right-toolbar
              v-model:showSearch="operationLogShowSearch"
              @query-table="getOperationLogList"></right-toolbar>
          </div>
          <!-- 列表与表格数据 -->
          <el-table
            v-loading="operationLogLoading"
            :data="operationLogList"
            size="small"
            border>
            <el-table-column
              label="日志ID"
              prop="operationId"
              width="90"
              align="center" />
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
                <el-tag :type="getOperationLogStatusTagType(scope.row.status)">{{ getOperationLogStatusLabel(scope.row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="插件"
              min-width="180"
              :show-overflow-tooltip="true">
              <template #default="scope">{{ formatPlanDependencies(scope.row.pluginIds) }}</template>
            </el-table-column>
            <el-table-column
              label="成功"
              width="70"
              align="center">
              <template #default="scope">{{ scope.row.summary?.succeeded ?? 0 }}</template>
            </el-table-column>
            <el-table-column
              label="失败"
              width="70"
              align="center">
              <template #default="scope">{{ scope.row.summary?.failed ?? 0 }}</template>
            </el-table-column>
            <el-table-column
              label="创建时间"
              width="170"
              align="center">
              <template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
            </el-table-column>
            <el-table-column
              label="操作"
              width="70"
              align="center">
              <template #default="scope">
                <el-tooltip content="详情" placement="top">
                  <el-button
                    link
                    type="primary"
                    icon="View"
                    aria-label="审计详情"
                    @click="handleOperationLogDetail(scope.row)" />
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
          <!-- 列表分页 -->
          <pagination
            v-model:page="operationLogQueryParams.pageNum"
            v-model:limit="operationLogQueryParams.pageSize"
            v-show="operationLogTotal > 0"
            :total="operationLogTotal"
            @pagination="getOperationLogList" />
        </div>

        <div class="drawer-footer">
          <el-button @click="operationLogOpen = false">关 闭</el-button>
        </div>
      </div>
    </el-drawer>

    <!-- 审计详情 -->
    <el-dialog
      v-model="operationLogDetailOpen"
      title="审计详情"
      width="min(920px, calc(100vw - 32px))"
      append-to-body>
      <el-descriptions
        class="mb16"
        :column="3"
        border>
        <el-descriptions-item label="日志ID">{{ operationLogDetail.operationId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="操作">{{ formatPluginOperation(operationLogDetail.operation) }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ getOperationLogStatusLabel(operationLogDetail.status) }}</el-descriptions-item>
        <el-descriptions-item label="预演">{{ operationLogDetail.dryRun ? '是' : '否' }}</el-descriptions-item>
        <el-descriptions-item label="失败后继续">{{ operationLogDetail.continueOnError ? '是' : '否' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ parseTime(operationLogDetail.createTime) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="插件" :span="3">{{ formatPlanDependencies(operationLogDetail.pluginIds) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ operationLogDetail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <!-- 分页签内容 -->
      <el-tabs>
        <el-tab-pane label="摘要">
          <el-descriptions
            class="mb16"
            :column="3"
            border>
            <el-descriptions-item label="成功数">{{ operationLogDetail.summary?.succeeded ?? 0 }}</el-descriptions-item>
            <el-descriptions-item label="失败数">{{ operationLogDetail.summary?.failed ?? 0 }}</el-descriptions-item>
            <el-descriptions-item label="跳过数">{{ operationLogDetail.summary?.skipped ?? 0 }}</el-descriptions-item>
            <el-descriptions-item label="变更配置" :span="3">
              {{ formatPlanDependencies(operationLogDetail.summary?.changedKeys) }}
            </el-descriptions-item>
            <el-descriptions-item label="失败建议" :span="3">
              {{ operationLogDetail.failedSuggestion || '暂无' }}
            </el-descriptions-item>
            <el-descriptions-item label="失败步骤" :span="3">
              {{ operationLogDetail.failedStep || operationLogDetail.result?.failedStep ||
              operationLogDetail.result?.failed?.result?.failedStep || '暂无' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="检查结果">
          <!-- 列表与表格数据 -->
          <el-table
            :data="operationLogDetail.validationItems || []"
            size="small"
            border
            empty-text="暂无检查结果">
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
              width="180"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="对象"
              prop="value"
              min-width="180"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="说明"
              prop="message"
              min-width="220"
              :show-overflow-tooltip="true" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="动作计划">
          <!-- 列表与表格数据 -->
          <el-table
            :data="operationLogDetail.actionItems || []"
            size="small"
            border
            empty-text="暂无动作计划">
            <el-table-column
              label="动作"
              prop="label"
              min-width="180"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="启用"
              width="80"
              align="center">
              <template #default="scope">
                <el-tag :type="scope.row.enabled ? 'success' : 'info'">{{ scope.row.enabled ? '是' : '否' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="数量"
              prop="count"
              width="80"
              align="center">
              <template #default="scope">{{ scope.row.count ?? '-' }}</template>
            </el-table-column>
            <el-table-column
              label="状态"
              min-width="160"
              :show-overflow-tooltip="true">
              <template #default="scope">{{ formatActionPlanState(scope.row) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="依赖计划">
          <!-- 列表与表格数据 -->
          <el-table
            :data="operationLogDetail.planItems || []"
            size="small"
            border
            empty-text="暂无依赖计划">
            <el-table-column
              label="插件ID"
              prop="pluginId"
              width="150"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="版本"
              prop="version"
              width="110"
              align="center" />
            <el-table-column
              label="就绪"
              width="90"
              align="center">
              <template #default="scope">
                <el-tag :type="getPlanReadyTagType(scope.row.ready)">{{ scope.row.ready ? '是' : '否' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="依赖"
              min-width="200"
              :show-overflow-tooltip="true">
              <template #default="scope">{{ formatPlanDependencies(scope.row.dependencies) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="执行记录">
          <!-- 列表与表格数据 -->
          <el-table
            :data="operationLogDetail.result?.executed || []"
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
              label="失败步骤"
              prop="failedStep"
              width="150"
              :show-overflow-tooltip="true">
              <template #default="scope">{{ scope.row.failedStep || scope.row.result?.failedStep || '-' }}</template>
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
        <el-tab-pane label="配置变更">
          <!-- 列表与表格数据 -->
          <el-table
            :data="operationLogDetail.configChanges || []"
            size="small"
            border
            empty-text="暂无配置变更">
            <el-table-column
              label="配置键"
              prop="key"
              width="180"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="名称"
              prop="label"
              width="160"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="敏感"
              width="80"
              align="center">
              <template #default="scope">
                <el-tag :type="scope.row.secret ? 'warning' : 'info'">{{ scope.row.secret ? '是' : '否' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="变更前"
              prop="before"
              min-width="180"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="变更后"
              prop="after"
              min-width="180"
              :show-overflow-tooltip="true" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="原始结果">
          <el-input
            :model-value="formatJson(operationLogDetail.result)"
            type="textarea"
            :rows="14"
            readonly />
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="operationLogDetailOpen = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>

    <plugin-config-dialog
      v-model="configOpen"
      :title="configTitle"
      :items="configItems"
      :plugin-id="configPluginId"
      :refresh-key="configStatusRevision"
      :loading="configLoading"
      :format-config-default-value="formatConfigDefaultValue"
      :format-config-constraint="formatConfigConstraint"
      @submit="submitConfig" />

    <!-- 弹窗与表单操作 -->
    <el-dialog
      v-model="actionOpen"
      :title="actionTitle"
      width="min(860px, calc(100vw - 32px))"
      append-to-body>
      <el-alert
        class="mb16"
        v-if="actionResult.message"
        :title="actionResult.message"
        :type="actionResult.ok ? 'success' : 'warning'"
        show-icon
        :closable="false" />
      <el-descriptions
        class="mb16"
        :column="3"
        border>
        <el-descriptions-item label="插件ID">{{ actionResult.pluginId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="依赖检查">{{ formatBoolean(actionResult.dependencyOk) }}</el-descriptions-item>
        <el-descriptions-item label="结构检查">{{ formatBoolean(actionResult.structureOk) }}</el-descriptions-item>
        <el-descriptions-item label="菜单冲突">{{ formatBoolean(actionResult.menuConflictOk) }}</el-descriptions-item>
        <el-descriptions-item label="预演模式">{{ actionResult.dryRun ? '是' : '否' }}</el-descriptions-item>
        <el-descriptions-item label="需要升级">{{ formatBoolean(actionResult.needsUpgrade) }}</el-descriptions-item>
      </el-descriptions>

      <!-- 分页签内容 -->
      <el-tabs>
        <el-tab-pane v-if="actionResult.error" label="错误详情">
          <el-alert
            class="mb16"
            :title="actionResult.error.message || '插件操作失败'"
            type="error"
            show-icon
            :closable="false" />
          <el-descriptions
            class="mb16"
            :column="2"
            border>
            <el-descriptions-item label="插件ID">{{ actionResult.pluginId || pendingAction.pluginId || '-' }}</el-descriptions-item>
            <el-descriptions-item label="操作">{{ actionResult.operation ? formatPluginOperation(actionResult.operation) :
              pendingAction.label || '-' }}</el-descriptions-item>
            <el-descriptions-item label="失败步骤">{{ actionResult.failedStep || actionResult.error.failedStep || '-'
              }}</el-descriptions-item>
            <el-descriptions-item v-if="actionResult.migrationRecovery" label="Migration">
              {{ actionResult.migrationRecovery.migrationPath || '-' }}
            </el-descriptions-item>
            <el-descriptions-item v-if="actionResult.migrationRecovery" label="Migration状态">
              {{ actionResult.migrationRecovery.status || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="建议" :span="2">{{ actionResult.error.suggestion || '请查看后端日志或重新执行检查。'
              }}</el-descriptions-item>
          </el-descriptions>
          <el-input
            :model-value="formatJson(actionResult.error.raw)"
            type="textarea"
            :rows="10"
            readonly />
        </el-tab-pane>
        <el-tab-pane label="动作计划">
          <!-- 列表与表格数据 -->
          <el-table
            :data="actionResult.actions || []"
            size="small"
            border
            empty-text="暂无动作计划">
            <el-table-column
              label="动作"
              prop="label"
              min-width="180"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="启用"
              width="80"
              align="center">
              <template #default="scope">
                <el-tag :type="scope.row.enabled ? 'success' : 'info'">{{ scope.row.enabled ? '是' : '否' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="状态"
              width="90"
              align="center">
              <template #default="scope">
                <el-tag
                  v-if="scope.row.ok !== undefined"
                  :type="scope.row.ok ? 'success' : 'danger'">
                  {{ scope.row.ok ? '通过' : '异常' }}
                </el-tag>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column
              label="数量"
              prop="count"
              width="80"
              align="center">
              <template #default="scope">{{ scope.row.count ?? '-' }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="依赖">
          <!-- 列表与表格数据 -->
          <el-table
            :data="actionResult.dependencies || []"
            size="small"
            border
            empty-text="暂无依赖声明">
            <el-table-column
              label="等级"
              width="90"
              align="center">
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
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
              label="已安装"
              width="90"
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
              min-width="220"
              :show-overflow-tooltip="true" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="Manifest 提示">
          <!-- 列表与表格数据 -->
          <el-table
            :data="actionResult.manifestIssues || []"
            size="small"
            border
            empty-text="暂无 Manifest 提示">
            <el-table-column
              label="等级"
              width="90"
              align="center">
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="类型"
              prop="kind"
              width="170"
              align="center" />
            <el-table-column
              label="路径"
              prop="path"
              min-width="220"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="说明"
              prop="message"
              min-width="240"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="建议"
              prop="suggestion"
              min-width="240"
              :show-overflow-tooltip="true" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="结构错误">
          <!-- 列表与表格数据 -->
          <el-table
            :data="actionResult.structureErrors || []"
            size="small"
            border
            empty-text="暂无结构错误">
            <el-table-column
              label="等级"
              width="90"
              align="center">
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="类型"
              prop="kind"
              width="120"
              align="center" />
            <el-table-column
              label="路径"
              prop="path"
              min-width="220"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="说明"
              prop="message"
              min-width="240"
              :show-overflow-tooltip="true" />
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="菜单冲突">
          <!-- 列表与表格数据 -->
          <el-table
            :data="actionResult.menuConflicts || []"
            size="small"
            border
            empty-text="暂无菜单冲突">
            <el-table-column
              label="等级"
              width="90"
              align="center">
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="类型"
              prop="kind"
              width="150"
              align="center" />
            <el-table-column
              label="冲突值"
              prop="value"
              min-width="160"
              :show-overflow-tooltip="true" />
            <el-table-column
              label="说明"
              prop="message"
              min-width="280"
              :show-overflow-tooltip="true" />
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            v-if="pendingActionVisible"
            type="primary"
            :loading="actionLoading"
            v-hasPermi="['system:plugin:edit']"
            @click="handleExecutePendingAction">执行{{ pendingAction.label }}</el-button>
          <el-button
            v-if="pendingAction.type === 'purge'"
            type="danger"
            :loading="actionLoading"
            v-hasPermi="['system:plugin:remove']"
            @click="handleExecutePendingAction">执行{{ pendingAction.label }}</el-button>
          <el-button @click="actionOpen = false">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 系统管理 / 插件 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}   runtimeState                       - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Array}    pluginOperationType                - 插件操作类型字典
 * @data {unknown}  parseTime                          - 解析时间
 * @data {Set}      INVALID_PLUGIN_TIME_VALUES         - INVALIDPLUGINTIMEVALUES
 * @data {String}   OPERATION_LOG_RETENTION_CONFIG_KEY - OPERATIONLOGRETENTIONCONFIGKEY
 * @data {Array}    pluginList                         - 插件列表
 * @data {Array}    selectedPluginIds                  - 选中插件标识集合
 * @data {Boolean}  loading                            - 加载状态
 * @data {Boolean}  showSearch                         - 显示搜索
 * @data {Number}   total                              - 总数
 * @data {Boolean}  detailOpen                         - 详情打开状态
 * @data {Object}   detail                             - 详情
 * @data {Boolean}  migrationLoading                   - 迁移加载状态
 * @data {Array}    migrationHistory                   - 迁移History
 * @data {Boolean}  actionOpen                         - 操作打开状态
 * @data {Boolean}  actionLoading                      - 操作加载状态
 * @data {String}   actionTitle                        - 操作标题
 * @data {Object}   actionResult                       - 操作结果
 * @data {Object}   pendingAction                      - 待处理操作
 * @data {Boolean}  configOpen                         - 配置打开状态
 * @data {Boolean}  configLoading                      - 配置加载状态
 * @data {String}   configTitle                        - 配置标题
 * @data {String}   configPluginId                     - 配置插件标识
 * @data {Array}    configItems                        - 配置项集合
 * @data {Number}   configStatusRevision               - 配置状态请求版本
 * @data {Boolean}  dependencyOpen                     - 依赖打开状态
 * @data {Boolean}  dependencyLoading                  - 依赖加载状态
 * @data {String}   dependencyPluginId                 - 依赖插件标识
 * @data {Object}   dependencyResult                   - 依赖结果
 * @data {Boolean}  diagnosticOpen                     - 诊断打开状态
 * @data {Boolean}  diagnosticLoading                  - 诊断加载状态
 * @data {String}   diagnosticTitle                    - 诊断标题
 * @data {Object}   diagnosticResult                   - 诊断结果
 * @data {Boolean}  planOpen                           - 计划打开状态
 * @data {Boolean}  planLoading                        - 计划加载状态
 * @data {String}   planTitle                          - 计划标题
 * @data {unknown}  planResult                         - 计划结果
 * @data {Boolean}  batchContinueOnError               - 批量Continue响应错误
 * @data {unknown}  batchResult                        - 批量结果
 * @data {Boolean}  operationLogOpen                   - 操作日志打开状态
 * @data {Boolean}  operationLogShowSearch             - 操作日志显示搜索
 * @data {Boolean}  operationLogLoading                - 操作日志加载状态
 * @data {Boolean}  operationLogExportLoading          - 操作日志导出加载状态
 * @data {Array}    operationLogList                   - 操作日志列表
 * @data {Number}   operationLogTotal                  - 操作日志总数
 * @data {Array}    operationLogDateRange              - 操作日志日期范围
 * @data {Boolean}  operationLogDetailOpen             - 操作日志详情打开状态
 * @data {Object}   operationLogDetail                 - 操作日志详情
 * @data {Boolean}  operationLogRetentionLoading       - 操作日志保留策略加载状态
 * @data {Object}   operationLogRetentionResult        - 操作日志保留策略结果
 * @data {Number}   operationLogRetentionDefaultDays   - 操作日志保留策略默认Days
 * @data {Array}    operationLogMaintenanceActive      - 操作日志Maintenance激活
 * @data {Object}   operationLogRetentionForm          - 操作日志保留策略表单
 * @data {Array}    pluginStatusOptions                - 插件状态选项
 * @data {Array}    operationLogStatusOptions          - 操作日志状态选项
 * @data {Object}   data                               - 数据
 * @data {Function} getPlanBlockerStatusLabel          - 模板使用的获取计划Blocker状态标签
 * @data {Function} getPlanReadyTagType                - 模板使用的获取计划就绪标签类型
 * @data {Function} getValidationLevelLabel            - 模板使用的获取校验级别标签
 * @data {Function} getValidationLevelTagType          - 模板使用的获取校验级别标签类型
 *
 * 事件说明：
 * @event formatPluginTime                         - 格式化插件时间
 * @event getList                                  - 查询插件列表
 * @event handleSelectionChange                    - 多选框选中数据
 * @event canSelectForBatch                        - 判断选择用于批量
 * @event clearSelectedPlugins                     - 清空当前选择
 * @event handleQuery                              - 搜索按钮操作
 * @event resetQuery                               - 重置按钮操作
 * @event handleEnabledChange                      - 插件启停状态修改
 * @event getEnabledSwitchOperation                - 获取启用开关操作
 * @event isEnabledSwitchBlocked                   - 判断启用开关已阻止
 * @event getEnabledSwitchTooltip                  - 获取启用开关Tooltip
 * @event handleDetail                             - 打开详情
 * @event loadPluginMigrationHistory               - 查询插件 迁移 历史
 * @event handleMarkMigrationSuccess               - 人工标记 迁移 成功
 * @event handleMarkMigrationFailed                - 人工标记 迁移 失败
 * @event handleConfig                             - 打开插件配置
 * @event submitConfig                             - 保存插件配置
 * @event handleCheck                              - 检查插件
 * @event handleHealth                             - 执行插件健康检查
 * @event handleDiagnose                           - 生成插件诊断包
 * @event handleDependencies                       - 检查插件依赖
 * @event handleDependencyDryRun                   - 生成插件依赖安装计划
 * @event handleDependencyInstall                  - 执行插件依赖安装
 * @event handlePlan                               - 生成插件批量操作拓扑计划
 * @event getBatchTargetPluginIds                  - 获取批量目标插件ID
 * @event handleExecuteBatch                       - 执行插件批量操作
 * @event handleOperationLog                       - 打开插件操作审计
 * @event handleOperationLogQuery                  - 搜索插件操作审计
 * @event resetOperationLogQuery                   - 重置插件操作审计查询
 * @event resetOperationLogSearchState             - 重置操作日志搜索状态
 * @event resetOperationLogRetentionState          - 重置操作日志保留策略状态
 * @event buildOperationLogQueryParams             - 构建操作日志查询参数
 * @event loadOperationLogRetentionPolicy          - 加载操作日志保留策略策略
 * @event getOperationLogList                      - 查询插件操作审计列表
 * @event handleOperationLogDetail                 - 打开插件操作审计详情
 * @event handleOperationLogExport                 - 导出插件操作审计
 * @event handleOperationLogRetentionPreview       - 预览插件操作审计保留策略
 * @event handleOperationLogRetentionClean         - 清理插件操作审计历史
 * @event buildOperationLogRetentionConfirmMessage - 构建操作日志保留策略确认消息
 * @event handleInstallDryRun                      - 安装插件预演
 * @event handleUpgradeDryRun                      - 升级插件预演
 * @event handleUninstallDryRun                    - 安全卸载插件预演
 * @event handlePurgeDryRun                        - 物理清理孤儿插件元数据预演
 * @event handleExecutePendingAction               - 执行预演后的插件操作
 * @event showActionResult                         - 展示插件操作结果
 * @event handleRepairFromDetail                   - 从详情进入异常插件的重新安装修复流程
 * @event getStatusLabel                           - 获取状态标签
 * @event getStatusTagType                         - 获取状态标签类型
 * @event canInstall                               - 判断安装
 * @event canUpgrade                               - 判断升级
 * @event canUninstall                             - 判断卸载
 * @event isOrphanPlugin                           - 判断Orphan插件
 * @event canExecuteActionResult                   - 判断Execute操作结果
 * @event isOperationBlocked                       - 判断操作已阻止
 * @event isCapabilityOperationBlocked             - 判断能力操作已阻止
 * @event getCapabilityReason                      - 获取能力原因
 * @event getDependencyPolicyReason                - 获取依赖策略原因
 * @event getOperationTooltip                      - 获取操作Tooltip
 * @event getDependencyTagType                     - 获取依赖标签类型
 * @event formatDependencyInstalled                - 格式化依赖Installed
 * @event formatDependencyVersionSatisfied         - 格式化依赖版本满足
 * @event normalizeActionResult                    - 规范化操作结果
 * @event buildErrorActionResult                   - 构建错误操作结果
 * @event buildErrorBatchResult                    - 构建错误批量结果
 * @event getErrorMessage                          - 获取错误消息
 * @event serializeError                           - Serialize错误
 * @event isUserCancel                             - 判断用户取消
 * @event formatBoolean                            - 格式化布尔值
 * @event formatPlanDependencies                   - 格式化计划Dependencies
 * @event formatPluginIdsForDisplay                - 格式化插件标识集合用于显示
 * @event formatConfigDefaultValue                 - 格式化配置默认值
 * @event formatConfigConstraint                   - 格式化配置约束
 * @event formatConfigOption                       - 格式化配置选项
 * @event formatPluginOperation                    - 格式化插件操作
 * @event getOperationLogStatusLabel               - 获取操作日志状态标签
 * @event getOperationLogStatusTagType             - 获取操作日志状态标签类型
 * @event formatRetentionMessage                   - 格式化保留策略消息
 * @event formatActionPlanState                    - 格式化操作计划状态
 * @event formatJson                               - 格式化JSON
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  batchPlugins,
  checkPlugin,
  checkPluginDependencies,
  diagnosePlugin,
  disablePlugin,
  enablePlugin,
  getPlugin,
  getPluginConfig,
  getPluginOperationLog,
  healthPlugin,
  installPluginDependencies,
  installPlugin,
  listPlugin,
  listPluginMigrations,
  listPluginOperationLog,
  markPluginMigrationFailed,
  markPluginMigrationSuccess,
  planPlugins,
  purgePlugin,
  retainPluginOperationLog,
  uninstallPlugin,
  updatePluginConfig,
  upgradePlugin,
} from '@/api/system/plugin'
import { getConfigKey } from '@/api/system/config'
import PluginConfigDialog from './components/PluginConfigDialog.vue'
import PluginDependencyDialog from './components/PluginDependencyDialog.vue'
import PluginDiagnosticDialog from './components/PluginDiagnosticDialog.vue'
import PluginDetailDialog from './components/PluginDetailDialog.vue'
import PluginPlanDialog from './components/PluginPlanDialog.vue'
import PluginReleaseStatus from './components/PluginReleaseStatus.vue'
import {
  getPlanBlockerStatusLabel,
  getPlanOperationLabel,
  getPlanReadyTagType,
  getValidationLevelLabel,
  getValidationLevelTagType,
  normalizePluginActionResult,
  normalizePluginBatchResponse,
  normalizePluginOperationLogDetail,
  normalizePluginPlanResponse,
} from '@/utils/pluginPlanFormatter'
export default
{
  name: 'Plugin',
  components:
  {
    PluginConfigDialog,
    PluginDependencyDialog,
    PluginDiagnosticDialog,
    PluginDetailDialog,
    PluginPlanDialog,
    PluginReleaseStatus,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    const { plugin_operation_type: pluginOperationType } = this.useDict('plugin_operation_type')
    componentData.pluginOperationType = pluginOperationType
    componentData.parseTime = this.parseTime
    componentData.INVALID_PLUGIN_TIME_VALUES = markRaw(
      new Set(['', '-', '0', '0-0-0 0:0:0', '0000-00-00 00:00:00'])
    )
    componentData.OPERATION_LOG_RETENTION_CONFIG_KEY = 'sys.plugin.operationLogRetentionDays'
    componentData.pluginList = []
    componentData.selectedPluginIds = []
    componentData.loading = true
    componentData.showSearch = true
    componentData.total = 0
    componentData.detailOpen = false
    componentData.detail = {}
    componentData.migrationLoading = false
    componentData.migrationHistory = []
    componentData.actionOpen = false
    componentData.actionLoading = false
    componentData.actionTitle = '插件操作结果'
    componentData.actionResult = {}
    componentData.pendingAction = {}
    componentData.configOpen = false
    componentData.configLoading = false
    componentData.configTitle = '插件配置'
    componentData.configPluginId = ''
    componentData.configItems = []
    componentData.configStatusRevision = 0
    componentData.runtimeState.configRequestRevision = 0
    componentData.dependencyOpen = false
    componentData.dependencyLoading = false
    componentData.dependencyPluginId = ''
    componentData.dependencyResult = {}
    componentData.diagnosticOpen = false
    componentData.diagnosticLoading = false
    componentData.diagnosticTitle = '插件诊断'
    componentData.diagnosticResult = {}
    componentData.planOpen = false
    componentData.planLoading = false
    componentData.planTitle = '插件依赖计划'
    componentData.planResult = normalizePluginPlanResponse({})
    componentData.batchContinueOnError = false
    componentData.batchResult = normalizePluginBatchResponse({})
    componentData.operationLogOpen = false
    componentData.operationLogShowSearch = true
    componentData.operationLogLoading = false
    componentData.operationLogExportLoading = false
    componentData.operationLogList = []
    componentData.operationLogTotal = 0
    componentData.operationLogDateRange = []
    componentData.operationLogDetailOpen = false
    componentData.operationLogDetail = {}
    componentData.operationLogRetentionLoading = false
    componentData.operationLogRetentionResult = {}
    componentData.operationLogRetentionDefaultDays = 180
    componentData.operationLogMaintenanceActive = []
    componentData.operationLogRetentionForm = {
      retentionDays: 180,
    }
    componentData.pluginStatusOptions = markRaw([
      {
        label: '已发现',
        value: 'discovered',
        tagType: 'info',
      },
      {
        label: '已安装',
        value: 'installed',
        tagType: 'success',
      },
      {
        label: '待升级',
        value: 'pending_upgrade',
        tagType: 'warning',
      },
      {
        label: '异常',
        value: 'error',
        tagType: 'danger',
      },
    ])
    componentData.operationLogStatusOptions = markRaw([
      {
        label: '成功',
        value: 'success',
        tagType: 'success',
      },
      {
        label: '失败',
        value: 'failed',
        tagType: 'danger',
      },
      {
        label: '阻塞',
        value: 'blocked',
        tagType: 'warning',
      },
      {
        label: '预演',
        value: 'dry_run',
        tagType: 'info',
      },
    ])
    componentData.data = {
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        pluginId: undefined,
        pluginName: undefined,
        enabled: undefined,
        status: undefined,
        source: undefined,
      },
      operationLogQueryParams: {
        pageNum: 1,
        pageSize: 10,
        pluginId: undefined,
        operation: undefined,
        status: undefined,
      },
    }
    componentData.getPlanBlockerStatusLabel = getPlanBlockerStatusLabel
    componentData.getPlanReadyTagType = getPlanReadyTagType
    componentData.getValidationLevelLabel = getValidationLevelLabel
    componentData.getValidationLevelTagType = getValidationLevelTagType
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
    operationLogQueryParams:
    {
      /**
       * 读取 operationLogQueryParams 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.data.operationLogQueryParams
      },
      /**
       * 更新 operationLogQueryParams 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.data.operationLogQueryParams = value
      },
    },
    /**
     * 计划目标摘要
     * @returns {String} 处理后得到的文本
     */
    planTargetSummary()
    {
      return this.selectedPluginIds.length
        ? `已选 ${this.selectedPluginIds.length} 个插件`
        : '请选择插件'
    },
    /**
     * 计算组件-button的显示条件
     * @returns {unknown} 模板绑定结果
     */
    pendingActionVisible()
    {
      return this.pendingAction.type && this.pendingAction.type !== 'purge'
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getList()
  },
  methods:
  {
    /**
     * 格式化插件时间
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    formatPluginTime(value)
    {
      if (value === null || value === undefined)
      {
        return '-'
      }
      if (typeof value === 'string' && this.INVALID_PLUGIN_TIME_VALUES.has(value.trim()))
      {
        return '-'
      }
      const formatted = this.parseTime(value)
      if (!formatted || this.INVALID_PLUGIN_TIME_VALUES.has(String(formatted).trim()))
      {
        return '-'
      }
      return formatted
    },
    /**
     * 查询插件列表
     */
    getList()
    {
      this.loading = true
      listPlugin(this.queryParams)
        .then((response) =>
        {
          this.pluginList = response.rows
          this.total = response.total
        })
        .catch((error) =>
        {
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 多选框选中数据
     * @param {unknown} selection - 选择
     */
    handleSelectionChange(selection)
    {
      this.selectedPluginIds = selection.map((item) => item.pluginId).filter(Boolean)
    },
    /**
     * 判断选择用于批量
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    canSelectForBatch(row)
    {
      return !this.isOrphanPlugin(row) && row?.source !== 'artifact'
    },
    /**
     * 清空当前选择
     */
    clearSelectedPlugins()
    {
      this.selectedPluginIds = []
      this.$refs.pluginTableRef?.clearSelection?.()
    },
    /**
     * 搜索按钮操作
     */
    handleQuery()
    {
      this.queryParams.pageNum = 1
      this.clearSelectedPlugins()
      this.getList()
    },
    /**
     * 重置按钮操作
     */
    resetQuery()
    {
      this.resetForm('queryRef')
      this.handleQuery()
    },
    /**
     * 插件启停状态修改
     * @param {Object} row - 行
     */
    handleEnabledChange(row)
    {
      const enabled = row.enabled === '0'
      const operation = this.getEnabledSwitchOperation(row)
      if (this.isOperationBlocked(row, operation))
      {
        row.enabled = row.enabled === '0' ? '1' : '0'
        this.$modal.msgWarning(this.getCapabilityReason(row.capability))
        return
      }
      const text = enabled ? '启用' : '停用'
      this.$modal
        .confirm(`确认要"${text}""${row.pluginName}"插件吗?`)
        .then(function ()
        {
          return enabled ? enablePlugin(row.pluginId) : disablePlugin(row.pluginId)
        })
        .then(() =>
        {
          this.$modal.msgSuccess(`${text}成功`)
          this.getList()
        })
        .catch(
          function (error)
          {
            row.enabled = row.enabled === '0' ? '1' : '0'
            if (this.isUserCancel(error))
            {
              return
            }
            this.showActionResult(
              `插件${text}失败`,
              this.buildErrorActionResult(error, {
                pluginId: row.pluginId,
                operation: enabled ? 'enable' : 'disable',
              }),
              {}
            )
          }.bind(this)
        )
    },
    /**
     * 获取启用开关操作
     * @param {Object} row - 行
     * @returns {String} 处理后得到的文本
     */
    getEnabledSwitchOperation(row)
    {
      return row?.enabled === '0' ? 'disable' : 'enable'
    },
    /**
     * 判断启用开关已阻止
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    isEnabledSwitchBlocked(row)
    {
      const triesToEnableErrorPlugin = row?.status === 'error' && row?.enabled !== '0'
      return (
        triesToEnableErrorPlugin ||
        this.isOperationBlocked(row, this.getEnabledSwitchOperation(row))
      )
    },
    /**
     * 获取启用开关Tooltip
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    getEnabledSwitchTooltip(row)
    {
      if (row?.source === 'artifact')
      {
        return '签名制品须在停机维护窗口通过 release enable/disable 修改启停设置，再启动全部 worker'
      }
      if (row?.status === 'error')
      {
        return row?.enabled === '0'
          ? '插件当前被异常状态隔离；关闭开关可取消自动恢复意图'
          : '插件处于异常状态，请重新安装或升级修复，不能直接启用'
      }
      if (this.isOperationBlocked(row, this.getEnabledSwitchOperation(row)))
      {
        return this.getCapabilityReason(row.capability)
      }
      return ''
    },
    /**
     * 打开详情
     * @param {Object} row - 行
     */
    handleDetail(row)
    {
      this.loading = true
      this.migrationHistory = []
      getPlugin(row.pluginId)
        .then((response) =>
        {
          this.detail = response.data
          this.detailOpen = true
          this.loadPluginMigrationHistory(row.pluginId)
        })
        .catch((error) =>
        {
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 查询插件 迁移 历史
     * @param {String} pluginId - 插件标识
     * @returns {unknown} 当前处理结果
     */
    loadPluginMigrationHistory(pluginId)
    {
      if (!pluginId)
      {
        this.migrationHistory = []
        return Promise.resolve()
      }
      this.migrationLoading = true
      return listPluginMigrations(pluginId)
        .then((response) =>
        {
          this.migrationHistory = response.data?.migrations || []
        })
        .catch((error) =>
        {
          this.migrationHistory = []
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          this.migrationLoading = false
        })
    },
    /**
     * 人工标记 迁移 成功
     * @param {Object} row - 行
     */
    handleMarkMigrationSuccess(row)
    {
      const pluginId = this.detail.pluginId
      const migrationPath = row?.migrationPath
      if (!pluginId || !migrationPath)
      {
        return
      }
      this.$modal
        .confirm(`确认要将"${migrationPath}"标记为执行成功吗?`)
        .then(
          function ()
          {
            this.migrationLoading = true
            return markPluginMigrationSuccess(pluginId, {
              migrationPath,
              note: '管理页人工标记为成功',
            })
          }.bind(this)
        )
        .then((response) =>
        {
          this.$modal.msgSuccess(response.data?.message || 'migration 已标记为成功')
          return this.loadPluginMigrationHistory(pluginId)
        })
        .then(() =>
        {
          this.getList()
        })
        .catch((error) =>
        {
          if (!this.isUserCancel(error))
          {
            this.$modal.msgError(this.getErrorMessage(error))
          }
        })
        .finally(() =>
        {
          this.migrationLoading = false
        })
    },
    /**
     * 人工标记 迁移 失败
     * @param {Object} row - 行
     */
    handleMarkMigrationFailed(row)
    {
      const pluginId = this.detail.pluginId
      const migrationPath = row?.migrationPath
      if (!pluginId || !migrationPath)
      {
        return
      }
      this.$modal
        .confirm(`确认要将"${migrationPath}"标记为失败并允许后续重试吗?`)
        .then(
          function ()
          {
            this.migrationLoading = true
            return markPluginMigrationFailed(pluginId, {
              migrationPath,
              note: '管理页人工标记为失败',
            })
          }.bind(this)
        )
        .then((response) =>
        {
          this.$modal.msgSuccess(response.data?.message || 'migration 已标记为失败')
          return this.loadPluginMigrationHistory(pluginId)
        })
        .then(() =>
        {
          this.getList()
        })
        .catch((error) =>
        {
          if (!this.isUserCancel(error))
          {
            this.$modal.msgError(this.getErrorMessage(error))
          }
        })
        .finally(() =>
        {
          this.migrationLoading = false
        })
    },
    /**
     * 打开插件配置
     * @param {Object} row - 行
     */
    handleConfig(row)
    {
      const revision = ++this.runtimeState.configRequestRevision
      this.configLoading = true
      this.configPluginId = row.pluginId
      this.configTitle = `${row.pluginName}配置`
      getPluginConfig(row.pluginId)
        .then((response) =>
        {
          if (revision !== this.runtimeState.configRequestRevision) return
          const configs = response.data?.configs || []
          this.configItems = configs
          this.configOpen = true
          this.configStatusRevision++
        })
        .catch((error) =>
        {
          if (revision !== this.runtimeState.configRequestRevision) return
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          if (revision === this.runtimeState.configRequestRevision) this.configLoading = false
        })
    },
    /**
     * 保存插件配置
     * @param {Array} values - 值集合
     */
    submitConfig(values)
    {
      const revision = ++this.runtimeState.configRequestRevision
      this.configLoading = true
      updatePluginConfig(this.configPluginId, {
        values,
      })
        .then((response) =>
        {
          if (revision !== this.runtimeState.configRequestRevision) return
          this.$modal.msgSuccess('插件配置已保存')
          this.configItems = response.data?.configs || this.configItems
          this.configStatusRevision++
        })
        .catch((error) =>
        {
          if (revision !== this.runtimeState.configRequestRevision) return
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          if (revision === this.runtimeState.configRequestRevision) this.configLoading = false
        })
    },
    /**
     * 检查插件
     * @param {Object} row - 行
     */
    handleCheck(row)
    {
      this.actionLoading = true
      checkPlugin(row.pluginId)
        .then((response) =>
        {
          this.showActionResult('插件检查结果', response.data, {})
        })
        .catch((error) =>
        {
          this.showActionResult(
            '插件检查失败',
            this.buildErrorActionResult(error, {
              pluginId: row.pluginId,
              operation: 'check',
            }),
            {}
          )
        })
        .finally(() =>
        {
          this.actionLoading = false
        })
    },
    /**
     * 执行插件健康检查
     * @param {Object} row - 行
     */
    handleHealth(row)
    {
      this.diagnosticLoading = true
      this.diagnosticTitle = `${row.pluginName}健康检查`
      this.diagnosticResult = {
        pluginId: row.pluginId,
        message: '正在执行插件健康检查...',
      }
      this.diagnosticOpen = true
      healthPlugin(row.pluginId)
        .then((response) =>
        {
          this.diagnosticResult = response.data || {}
        })
        .catch((error) =>
        {
          this.diagnosticResult = {
            ok: false,
            pluginId: row.pluginId,
            message: this.getErrorMessage(error),
            error: this.serializeError(error),
          }
        })
        .finally(() =>
        {
          this.diagnosticLoading = false
        })
    },
    /**
     * 生成插件诊断包
     * @param {Object} row - 行
     */
    handleDiagnose(row)
    {
      this.diagnosticLoading = true
      this.diagnosticTitle = `${row.pluginName}诊断包`
      this.diagnosticResult = {
        pluginId: row.pluginId,
        message: '正在生成插件诊断包...',
      }
      this.diagnosticOpen = true
      diagnosePlugin(row.pluginId)
        .then((response) =>
        {
          this.diagnosticResult = response.data || {}
        })
        .catch((error) =>
        {
          this.diagnosticResult = {
            ok: false,
            pluginId: row.pluginId,
            message: this.getErrorMessage(error),
            error: this.serializeError(error),
          }
        })
        .finally(() =>
        {
          this.diagnosticLoading = false
        })
    },
    /**
     * 检查插件依赖
     * @param {Object} row - 行
     */
    handleDependencies(row)
    {
      this.dependencyLoading = true
      this.dependencyPluginId = row.pluginId
      checkPluginDependencies(row.pluginId)
        .then((response) =>
        {
          this.dependencyResult = response.data || {}
          this.dependencyOpen = true
        })
        .catch((error) =>
        {
          this.dependencyResult = {
            ok: false,
            pluginId: row.pluginId,
            message: this.getErrorMessage(error),
            dependencies: [],
            plan: [],
          }
          this.dependencyOpen = true
        })
        .finally(() =>
        {
          this.dependencyLoading = false
        })
    },
    /**
     * 生成插件依赖安装计划
     */
    handleDependencyDryRun()
    {
      if (
        this.isCapabilityOperationBlocked(this.dependencyResult.capability, 'dependency_install')
      )
      {
        this.$modal.msgWarning(this.getCapabilityReason(this.dependencyResult.capability))
        return
      }
      this.dependencyLoading = true
      installPluginDependencies(this.dependencyPluginId, true)
        .then((response) =>
        {
          this.dependencyResult = response.data || {}
        })
        .catch((error) =>
        {
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          this.dependencyLoading = false
        })
    },
    /**
     * 执行插件依赖安装
     */
    handleDependencyInstall()
    {
      if (
        this.isCapabilityOperationBlocked(this.dependencyResult.capability, 'dependency_install')
      )
      {
        this.$modal.msgWarning(this.getCapabilityReason(this.dependencyResult.capability))
        return
      }
      if (this.dependencyResult.policy?.allowed === false)
      {
        this.$modal.msgWarning(this.getDependencyPolicyReason(this.dependencyResult.policy))
        return
      }
      this.$modal
        .confirm(`确认要安装"${this.dependencyPluginId}"插件缺失依赖吗?`)
        .then(
          function ()
          {
            this.dependencyLoading = true
            return installPluginDependencies(this.dependencyPluginId, false)
          }.bind(this)
        )
        .then((response) =>
        {
          this.dependencyResult = response.data || {}
          this.$modal.msgSuccess('插件依赖安装完成')
        })
        .catch((error) =>
        {
          if (!this.isUserCancel(error))
          {
            this.$modal.msgError(this.getErrorMessage(error))
          }
        })
        .finally(() =>
        {
          this.dependencyLoading = false
        })
    },
    /**
     * 生成插件批量操作拓扑计划
     * @param {unknown} operation - 操作
     */
    handlePlan(operation)
    {
      if (!this.selectedPluginIds.length)
      {
        this.$modal.msgWarning('请先选择要操作的插件')
        return
      }
      this.planLoading = true
      this.planTitle = `插件${this.formatPluginOperation(operation)}计划`
      const pluginIds = this.getBatchTargetPluginIds()
      this.batchResult = normalizePluginBatchResponse({})
      planPlugins(operation, pluginIds)
        .then((response) =>
        {
          this.planResult = normalizePluginPlanResponse(response.data)
          this.planOpen = true
        })
        .catch((error) =>
        {
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          this.planLoading = false
        })
    },
    /**
     * 获取批量目标插件ID
     * @returns {Array} 处理后得到的列表
     */
    getBatchTargetPluginIds()
    {
      return [...this.selectedPluginIds]
    },
    /**
     * 执行插件批量操作
     * @param {Boolean} dryRun - Dry执行
     */
    handleExecuteBatch(dryRun)
    {
      if (!(this.planResult.ok && this.planResult.executablePluginIds.length > 0))
      {
        return
      }
      const operation = this.planResult.operation
      const pluginIds = this.planResult.executablePluginIds
      this.$modal
        .confirm(
          `确认要批量执行插件${this.formatPluginOperation(operation)}吗? 目标：${this.formatPlanDependencies(pluginIds)}`
        )
        .then(
          function ()
          {
            this.planLoading = true
            return batchPlugins(operation, pluginIds, dryRun, this.batchContinueOnError)
          }.bind(this)
        )
        .then((response) =>
        {
          this.batchResult = normalizePluginBatchResponse(response.data)
          this.planResult = normalizePluginPlanResponse(response.data)
          this.$modal.msgSuccess(response.data?.message || '插件批量操作完成')
          this.getList()
        })
        .catch((error) =>
        {
          if (this.isUserCancel(error))
          {
            return
          }
          this.batchResult = normalizePluginBatchResponse(
            this.buildErrorBatchResult(error, operation)
          )
        })
        .finally(() =>
        {
          this.planLoading = false
        })
    },
    /**
     * 打开插件操作审计
     */
    handleOperationLog()
    {
      this.resetOperationLogSearchState()
      this.resetOperationLogRetentionState()
      this.operationLogOpen = true
      this.loadOperationLogRetentionPolicy()
      this.getOperationLogList()
    },
    /**
     * 搜索插件操作审计
     */
    handleOperationLogQuery()
    {
      this.operationLogQueryParams.pageNum = 1
      this.getOperationLogList()
    },
    /**
     * 重置插件操作审计查询
     */
    resetOperationLogQuery()
    {
      this.resetOperationLogSearchState()
      this.handleOperationLogQuery()
    },
    /**
     * 重置操作日志搜索状态
     */
    resetOperationLogSearchState()
    {
      this.operationLogDateRange = []
      this.operationLogQueryParams.pageNum = 1
      this.operationLogQueryParams.pluginId = undefined
      this.operationLogQueryParams.operation = undefined
      this.operationLogQueryParams.status = undefined
    },
    /**
     * 重置操作日志保留策略状态
     */
    resetOperationLogRetentionState()
    {
      this.operationLogRetentionLoading = false
      this.operationLogRetentionResult = {}
      this.operationLogRetentionForm.retentionDays = this.operationLogRetentionDefaultDays
    },
    /**
     * 构建操作日志查询参数
     * @returns {unknown} 当前处理结果
     */
    buildOperationLogQueryParams()
    {
      return this.addDateRange(
        {
          ...this.operationLogQueryParams,
        },
        this.operationLogDateRange
      )
    },
    /**
     * 加载操作日志保留策略策略
     */
    loadOperationLogRetentionPolicy()
    {
      getConfigKey(this.OPERATION_LOG_RETENTION_CONFIG_KEY)
        .then((response) =>
        {
          const retentionDays = Number(response.msg)
          if (Number.isInteger(retentionDays) && retentionDays >= 0)
          {
            this.operationLogRetentionDefaultDays = retentionDays
            this.operationLogRetentionForm.retentionDays = retentionDays
          }
        })
        .catch(() =>
        {
        })
    },
    /**
     * 查询插件操作审计列表
     */
    getOperationLogList()
    {
      this.operationLogLoading = true
      listPluginOperationLog(this.buildOperationLogQueryParams())
        .then((response) =>
        {
          this.operationLogList = response.rows
          this.operationLogTotal = response.total
        })
        .catch((error) =>
        {
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          this.operationLogLoading = false
        })
    },
    /**
     * 打开插件操作审计详情
     * @param {Object} row - 行
     */
    handleOperationLogDetail(row)
    {
      getPluginOperationLog(row.operationId)
        .then((response) =>
        {
          this.operationLogDetail = normalizePluginOperationLogDetail(response.data || {})
          this.operationLogDetailOpen = true
        })
        .catch((error) =>
        {
          this.$modal.msgError(this.getErrorMessage(error))
        })
    },
    /**
     * 导出插件操作审计
     */
    handleOperationLogExport()
    {
      this.operationLogExportLoading = true
      this.download(
        'system/plugin/operation-log/export',
        {
          ...this.buildOperationLogQueryParams(),
          exportLimit: 5000,
        },
        `plugin_operation_log_${new Date().getTime()}.xlsx`
      ).finally(() =>
      {
        this.operationLogExportLoading = false
      })
    },
    /**
     * 预览插件操作审计保留策略
     */
    handleOperationLogRetentionPreview()
    {
      this.operationLogRetentionLoading = true
      retainPluginOperationLog({
        retentionDays: this.operationLogRetentionForm.retentionDays,
        dryRun: true,
      })
        .then((response) =>
        {
          this.operationLogRetentionResult = response.data || {}
        })
        .catch((error) =>
        {
          this.$modal.msgError(this.getErrorMessage(error))
        })
        .finally(() =>
        {
          this.operationLogRetentionLoading = false
        })
    },
    /**
     * 清理插件操作审计历史
     */
    handleOperationLogRetentionClean()
    {
      this.$modal
        .confirm(this.buildOperationLogRetentionConfirmMessage())
        .then(
          function ()
          {
            this.operationLogRetentionLoading = true
            return retainPluginOperationLog({
              retentionDays: this.operationLogRetentionForm.retentionDays,
              dryRun: false,
            })
          }.bind(this)
        )
        .then((response) =>
        {
          this.operationLogRetentionResult = response.data || {}
          this.$modal.msgSuccess('插件操作审计清理完成')
          this.getOperationLogList()
        })
        .catch((error) =>
        {
          if (!this.isUserCancel(error))
          {
            this.$modal.msgError(this.getErrorMessage(error))
          }
        })
        .finally(() =>
        {
          this.operationLogRetentionLoading = false
        })
    },
    /**
     * 构建操作日志保留策略确认消息
     * @returns {String} 处理后得到的文本
     */
    buildOperationLogRetentionConfirmMessage()
    {
      if (Number(this.operationLogRetentionForm.retentionDays) === 0)
      {
        return '确认清理当前时间之前的全部插件操作审计日志吗?'
      }
      return `确认清理超过"${this.operationLogRetentionForm.retentionDays}"天的插件操作审计日志吗?`
    },
    /**
     * 安装插件预演
     * @param {Object} row - 行
     */
    handleInstallDryRun(row)
    {
      this.actionLoading = true
      installPlugin(row.pluginId, true)
        .then((response) =>
        {
          this.showActionResult('插件安装预演', response.data, {
            type: 'install',
            label: '安装',
            pluginId: row.pluginId,
            pluginName: row.pluginName,
          })
        })
        .catch((error) =>
        {
          this.showActionResult(
            '插件安装预演失败',
            this.buildErrorActionResult(error, {
              pluginId: row.pluginId,
              operation: 'install',
            }),
            {}
          )
        })
        .finally(() =>
        {
          this.actionLoading = false
        })
    },
    /**
     * 升级插件预演
     * @param {Object} row - 行
     */
    handleUpgradeDryRun(row)
    {
      this.actionLoading = true
      upgradePlugin(row.pluginId, true)
        .then((response) =>
        {
          this.showActionResult('插件升级预演', response.data, {
            type: 'upgrade',
            label: '升级',
            pluginId: row.pluginId,
            pluginName: row.pluginName,
          })
        })
        .catch((error) =>
        {
          this.showActionResult(
            '插件升级预演失败',
            this.buildErrorActionResult(error, {
              pluginId: row.pluginId,
              operation: 'upgrade',
            }),
            {}
          )
        })
        .finally(() =>
        {
          this.actionLoading = false
        })
    },
    /**
     * 安全卸载插件预演
     * @param {Object} row - 行
     */
    handleUninstallDryRun(row)
    {
      this.actionLoading = true
      uninstallPlugin(row.pluginId, true)
        .then((response) =>
        {
          this.showActionResult('插件卸载预演', response.data, {
            type: 'uninstall',
            label: '卸载',
            pluginId: row.pluginId,
            pluginName: row.pluginName,
          })
        })
        .catch((error) =>
        {
          this.showActionResult(
            '插件卸载预演失败',
            this.buildErrorActionResult(error, {
              pluginId: row.pluginId,
              operation: 'uninstall',
            }),
            {}
          )
        })
        .finally(() =>
        {
          this.actionLoading = false
        })
    },
    /**
     * 物理清理孤儿插件元数据预演
     * @param {Object} row - 行
     */
    handlePurgeDryRun(row)
    {
      this.actionLoading = true
      purgePlugin(row.pluginId, true)
        .then((response) =>
        {
          this.showActionResult('孤儿插件清理预演', response.data, {
            type: 'purge',
            label: '清理孤儿元数据',
            pluginId: row.pluginId,
            pluginName: row.pluginName,
          })
        })
        .catch((error) =>
        {
          this.showActionResult(
            '孤儿插件清理预演失败',
            this.buildErrorActionResult(error, {
              pluginId: row.pluginId,
              operation: 'purge',
            }),
            {}
          )
        })
        .finally(() =>
        {
          this.actionLoading = false
        })
    },
    /**
     * 执行预演后的插件操作
     */
    handleExecutePendingAction()
    {
      if (!this.pendingAction.type)
      {
        return
      }
      const action = this.pendingAction
      this.$modal
        .confirm(`确认要执行"${action.pluginName}"插件${action.label}吗?`)
        .then(
          function ()
          {
            this.actionLoading = true
            const requestMap = {
              install: installPlugin,
              upgrade: upgradePlugin,
              uninstall: uninstallPlugin,
              purge: purgePlugin,
            }
            const request = requestMap[action.type]
            return request(action.pluginId, false)
          }.bind(this)
        )
        .then((response) =>
        {
          this.showActionResult(`插件${action.label}结果`, response.data, {})
          this.$modal.msgSuccess(`插件${action.label}完成`)
          this.getList()
        })
        .catch((error) =>
        {
          if (this.isUserCancel(error))
          {
            return
          }
          this.showActionResult(
            `插件${action.label}失败`,
            this.buildErrorActionResult(error, {
              pluginId: action.pluginId,
              operation: action.type,
            }),
            {}
          )
        })
        .finally(() =>
        {
          this.actionLoading = false
        })
    },
    /**
     * 展示插件操作结果
     * @param {unknown} title - 标题
     * @param {unknown} result - 结果
     * @param {unknown} nextAction - 下一项操作
     */
    showActionResult(title, result, nextAction)
    {
      this.actionTitle = title
      this.actionResult = this.normalizeActionResult(result)
      this.pendingAction = this.canExecuteActionResult(this.actionResult) ? nextAction : {}
      this.actionOpen = true
    },
    /**
     * 从详情进入异常插件的重新安装修复流程
     */
    handleRepairFromDetail()
    {
      const plugin = {
        ...this.detail,
      }
      this.detailOpen = false
      this.handleInstallDryRun(plugin)
    },
    /**
     * 获取状态标签
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    getStatusLabel(status)
    {
      const option = this.pluginStatusOptions.find((item) => item.value === status)
      return option ? option.label : status || '-'
    },
    /**
     * 获取状态标签类型
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    getStatusTagType(status)
    {
      const option = this.pluginStatusOptions.find((item) => item.value === status)
      return option ? option.tagType : 'info'
    },
    /**
     * 判断安装
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    canInstall(row)
    {
      return (
        !this.isOrphanPlugin(row) &&
        row?.source !== 'artifact' &&
        (!row.installedVersion || row.status === 'discovered' || row.status === 'error')
      )
    },
    /**
     * 判断升级
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    canUpgrade(row)
    {
      return (
        !this.isOrphanPlugin(row) && row?.source !== 'artifact' && row.status === 'pending_upgrade'
      )
    },
    /**
     * 判断卸载
     * @param {Object} row - 行
     * @returns {unknown} 当前处理结果
     */
    canUninstall(row)
    {
      return (
        !this.isOrphanPlugin(row) &&
        row?.source !== 'artifact' &&
        row.installedVersion &&
        row.enabled === '0'
      )
    },
    /**
     * 判断Orphan插件
     * @param {Object} row - 行
     * @returns {Boolean} 是否满足对应条件
     */
    isOrphanPlugin(row)
    {
      return row?.source === 'orphan'
    },
    /**
     * 判断Execute操作结果
     * @param {unknown} result - 结果
     * @returns {unknown} 当前处理结果
     */
    canExecuteActionResult(result)
    {
      return (
        !result.error &&
        !this.isCapabilityOperationBlocked(result.capability, result.operation) &&
        result.dryRun &&
        result.structureOk !== false &&
        result.menuConflictOk !== false
      )
    },
    /**
     * 判断操作已阻止
     * @param {Object} row - 行
     * @param {unknown} operation - 操作
     * @returns {unknown} 当前处理结果
     */
    isOperationBlocked(row, operation)
    {
      return (
        row?.source === 'artifact' || this.isCapabilityOperationBlocked(row?.capability, operation)
      )
    },
    /**
     * 判断能力操作已阻止
     * @param {unknown} capability - 能力
     * @param {unknown} operation - 操作
     * @returns {unknown} 当前处理结果
     */
    isCapabilityOperationBlocked(capability, operation)
    {
      return (
        Array.isArray(capability?.blockedOperations) &&
        capability.blockedOperations.includes(operation)
      )
    },
    /**
     * 获取能力原因
     * @param {unknown} capability - 能力
     * @returns {unknown} 当前处理结果
     */
    getCapabilityReason(capability)
    {
      return (
        capability?.primaryReason || capability?.warnings?.[0] || '当前环境不允许执行该插件操作'
      )
    },
    /**
     * 获取依赖策略原因
     * @param {unknown} policy - 策略
     * @returns {unknown} 当前处理结果
     */
    getDependencyPolicyReason(policy)
    {
      const messages = [
        ...(Array.isArray(policy?.reasons) ? policy.reasons : []),
        ...(Array.isArray(policy?.requirements) ? policy.requirements : []),
      ]
      return messages[0] || '当前依赖安装策略不允许执行真实安装'
    },
    /**
     * 获取操作Tooltip
     * @param {Object} row - 行
     * @param {unknown} operation - 操作
     * @param {String} label - 标签
     * @returns {unknown} 当前处理结果
     */
    getOperationTooltip(row, operation, label)
    {
      return this.isOperationBlocked(row, operation)
        ? this.getCapabilityReason(row.capability)
        : label
    },
    /**
     * 获取依赖标签类型
     * @param {Object} row - 行
     * @returns {String} 处理后得到的文本
     */
    getDependencyTagType(row)
    {
      if (row.status === 'skipped')
      {
        return 'info'
      }
      return row.ok ? 'success' : 'danger'
    },
    /**
     * 格式化依赖Installed
     * @param {Object} row - 行
     * @returns {String} 处理后得到的文本
     */
    formatDependencyInstalled(row)
    {
      if (row.status === 'skipped')
      {
        return '不适用'
      }
      return row.installed ? '是' : '否'
    },
    /**
     * 格式化依赖版本满足
     * @param {Object} row - 行
     * @returns {String} 处理后得到的文本
     */
    formatDependencyVersionSatisfied(row)
    {
      if (row.status === 'skipped')
      {
        return '不适用'
      }
      return row.versionSatisfied ? '是' : '否'
    },
    /**
     * 规范化操作结果
     * @param {unknown} result - 结果
     * @returns {unknown} 当前处理结果
     */
    normalizeActionResult(result)
    {
      return normalizePluginActionResult(result)
    },
    /**
     * 构建错误操作结果
     * @param {unknown} error - 错误
     * @param {Object} context - 上下文
     * @returns {Object} 处理后得到的对象
     */
    buildErrorActionResult(error, context = {})
    {
      const message = this.getErrorMessage(error)
      const payload = error?.response?.data?.data || {}
      const migrationRecovery = payload.migrationRecovery
      return {
        ok: false,
        pluginId: payload.pluginId || context.pluginId,
        operation: payload.operation || context.operation,
        dependencyOk: false,
        structureOk: undefined,
        menuConflictOk: undefined,
        failedStep: payload.failedStep,
        migrationRecovery,
        error: {
          message: payload.error || message,
          suggestion:
            migrationRecovery?.suggestion ||
            '请先执行插件检查，确认目录结构、依赖和菜单权限冲突后再重试。',
          raw: this.serializeError(error),
        },
        message,
      }
    },
    /**
     * 构建错误批量结果
     * @param {unknown} error - 错误
     * @param {unknown} operation - 操作
     * @returns {Object} 处理后得到的对象
     */
    buildErrorBatchResult(error, operation)
    {
      const message = this.getErrorMessage(error)
      const executablePluginIds = this.planResult.executablePluginIds
      return {
        ok: false,
        operation,
        message,
        summary: {
          total: executablePluginIds.length,
          succeeded: 0,
          failed: 1,
          skipped: Math.max(executablePluginIds.length - 1, 0),
        },
        executed: [
          {
            pluginId: executablePluginIds[0] || '-',
            operation,
            ok: false,
            status: 'failed',
            message,
            suggestion: '请查看审计详情或后端日志后重试。',
          },
        ],
      }
    },
    /**
     * 获取错误消息
     * @param {unknown} error - 错误
     * @returns {unknown} 当前处理结果
     */
    getErrorMessage(error)
    {
      if (!error)
      {
        return '插件操作失败'
      }
      if (typeof error === 'string')
      {
        return error
      }
      return error.message || error.msg || error.response?.data?.msg || '插件操作失败'
    },
    /**
     * Serialize错误
     * @param {unknown} error - 错误
     * @returns {Object} 处理后得到的对象
     */
    serializeError(error)
    {
      if (!error)
      {
        return {}
      }
      if (typeof error === 'string')
      {
        return {
          message: error,
        }
      }
      return {
        message: error.message,
        name: error.name,
        status: error.response?.status,
        data: error.response?.data,
      }
    },
    /**
     * 判断用户取消
     * @param {unknown} error - 错误
     * @returns {unknown} 当前处理结果
     */
    isUserCancel(error)
    {
      return error === 'cancel' || error === 'close' || error?.message === 'cancel'
    },
    /**
     * 格式化布尔值
     * @param {unknown} value - 值
     * @returns {String} 处理后得到的文本
     */
    formatBoolean(value)
    {
      if (value === undefined || value === null)
      {
        return '-'
      }
      return value ? '通过' : '异常'
    },
    /**
     * 格式化计划Dependencies
     * @param {unknown} dependencies - Dependencies
     * @returns {String} 处理后得到的文本
     */
    formatPlanDependencies(dependencies)
    {
      return Array.isArray(dependencies) && dependencies.length ? dependencies.join(', ') : '-'
    },
    /**
     * 格式化插件标识集合用于显示
     * @param {Array} pluginIds - 插件标识集合
     * @returns {String} 处理后得到的文本
     */
    formatPluginIdsForDisplay(pluginIds)
    {
      const ids = Array.isArray(pluginIds) ? pluginIds.filter(Boolean) : []
      if (!ids.length)
      {
        return '-'
      }
      const visibleIds = ids.slice(0, 8).join(', ')
      return ids.length > 8 ? `${visibleIds} 等 ${ids.length} 个插件` : visibleIds
    },
    /**
     * 格式化配置默认值
     * @param {unknown} item - 项
     * @returns {String} 处理后得到的文本
     */
    formatConfigDefaultValue(item)
    {
      const value = item.default
      if (item.secret && value !== undefined && value !== null && value !== '')
      {
        return '******'
      }
      if (value === undefined || value === null || value === '')
      {
        return '-'
      }
      if (typeof value === 'object')
      {
        return JSON.stringify(value)
      }
      return String(value)
    },
    /**
     * 格式化配置约束
     * @param {unknown} item - 项
     * @returns {String} 处理后得到的文本
     */
    formatConfigConstraint(item)
    {
      const constraints = []
      if (item.min !== undefined && item.min !== null)
      {
        constraints.push(`最小值 ${item.min}`)
      }
      if (item.max !== undefined && item.max !== null)
      {
        constraints.push(`最大值 ${item.max}`)
      }
      if (item.pattern)
      {
        constraints.push(`正则 ${item.pattern}`)
      }
      if (Array.isArray(item.options) && item.options.length)
      {
        constraints.push(`选项 ${item.options.map(this.formatConfigOption).join(', ')}`)
      }
      return constraints.length ? constraints.join('; ') : '-'
    },
    /**
     * 格式化配置选项
     * @param {unknown} option - 选项
     * @returns {String} 处理后得到的文本
     */
    formatConfigOption(option)
    {
      if (!option || typeof option !== 'object')
      {
        return String(option)
      }
      const value = option.value === undefined || option.value === null ? '' : String(option.value)
      return option.label ? `${option.label}(${value})` : value
    },
    /**
     * 格式化插件操作
     * @param {unknown} operation - 操作
     * @returns {unknown} 当前处理结果
     */
    formatPluginOperation(operation)
    {
      return getPlanOperationLabel(operation, this.pluginOperationType)
    },
    /**
     * 获取操作日志状态标签
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    getOperationLogStatusLabel(status)
    {
      const option = this.operationLogStatusOptions.find((item) => item.value === status)
      return option ? option.label : status || '-'
    },
    /**
     * 获取操作日志状态标签类型
     * @param {unknown} status - 状态
     * @returns {unknown} 当前处理结果
     */
    getOperationLogStatusTagType(status)
    {
      const option = this.operationLogStatusOptions.find((item) => item.value === status)
      return option ? option.tagType : 'info'
    },
    /**
     * 格式化保留策略消息
     * @param {unknown} result - 结果
     * @returns {String} 处理后得到的文本
     */
    formatRetentionMessage(result)
    {
      const actionText = result.dryRun ? '预览' : '清理'
      const cutoffTime = this.formatPluginTime(result.cutoffTime)
      return `${actionText}完成：保留 ${result.retentionDays} 天，截止 ${cutoffTime}，匹配 ${result.matchedCount} 条，已删除 ${result.deletedCount} 条`
    },
    /**
     * 格式化操作计划状态
     * @param {unknown} action - 操作
     * @returns {unknown} 当前处理结果
     */
    formatActionPlanState(action)
    {
      if (action.ok === true)
      {
        return '通过'
      }
      if (action.ok === false)
      {
        return '异常'
      }
      if (action.hook)
      {
        return action.hook
      }
      if (action.targetEnabled !== undefined)
      {
        return action.targetEnabled ? '目标启用' : '目标停用'
      }
      if (action.targetStatus !== undefined)
      {
        return action.targetStatus === '0' ? '目标正常' : '目标停用'
      }
      return '-'
    },
    /**
     * 格式化JSON
     * @param {unknown} value - 值
     * @returns {String} 处理后得到的文本
     */
    formatJson(value)
    {
      return JSON.stringify(value || {}, null, 2)
    },
  },
}
</script>
