<template>
  <ManagementList>
    <template #filters>
      <el-form
        :model="queryParams"
        ref="queryRef"
        :inline="true"
        v-show="showSearch"
        label-width="68px"
        class="plugin-query-form"
      >
        <el-form-item
          :label="$t('components:pluginID')"
          prop="pluginId"
        >
          <el-input
            v-model="queryParams.pluginId"
            :placeholder="$t('plugins:enterAPluginID')"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('components:pluginName')"
          prop="pluginName"
        >
          <el-input
            v-model="queryParams.pluginName"
            :placeholder="$t('plugins:enterAPluginName')"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item
          :label="$t('components:enableSettings')"
          prop="enabled"
        >
          <el-select
            v-model="queryParams.enabled"
            :placeholder="$t('components:enableSettings')"
            clearable
          >
            <el-option
              :label="$t('system:enable')"
              value="0"
            />
            <el-option
              :label="$t('system:disabled')"
              value="1"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('components:pluginStatus')"
          prop="status"
        >
          <el-select
            v-model="queryParams.status"
            :placeholder="$t('components:pluginStatus')"
            clearable
          >
            <el-option
              v-for="item in pluginStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button
            icon="Refresh"
            @click="resetQuery"
            >{{ $t('system:reset') }}</el-button
          >
          <el-button
            type="primary"
            icon="Search"
            @click="handleQuery"
            >{{ $t('system:search') }}</el-button
          >
        </el-form-item>
      </el-form>
    </template>

    <template #actions>
      <el-row
        :gutter="10"
        class="mb8"
      >
        <el-col :span="1.5">
          <el-button
            type="primary"
            icon="Share"
            :disabled="!selectedPluginIds.length"
            @click="handlePlan('install')"
            v-hasPermi="['system:plugin:query']"
            >{{ $t('plugins:installationPlan') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="success"
            plain
            icon="Connection"
            :disabled="!selectedPluginIds.length"
            @click="handlePlan('enable')"
            v-hasPermi="['system:plugin:query']"
            >{{ $t('plugins:enablementPlan') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="warning"
            plain
            icon="Upload"
            :disabled="!selectedPluginIds.length"
            @click="handlePlan('upgrade')"
            v-hasPermi="['system:plugin:query']"
            >{{ $t('plugins:upgradePlan') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-button
            type="primary"
            plain
            icon="Tickets"
            @click="handleOperationLog"
            v-hasPermi="['system:plugin:query']"
            >{{ $t('plugins:auditRecords') }}</el-button
          >
        </el-col>
        <el-col :span="1.5">
          <el-tooltip
            :content="formatPluginIdsForDisplay(selectedPluginIds)"
            :disabled="!selectedPluginIds.length"
            placement="top"
          >
            <el-tag
              :type="selectedPluginIds.length ? 'success' : 'info'"
              :closable="!!selectedPluginIds.length"
              :disable-transitions="true"
              class="plugin-selection-tag"
              @close="clearSelectedPlugins"
              >{{ planTargetSummary }}</el-tag
            >
          </el-tooltip>
        </el-col>
        <right-toolbar
          v-model:showSearch="showSearch"
          @queryTable="getList"
        ></right-toolbar>
      </el-row>
    </template>

    <el-table
      ref="pluginTableRef"
      v-loading="loading"
      :data="pluginList"
      row-key="pluginId"
      @selection-change="handleSelectionChange"
    >
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        type="selection"
        width="55"
        align="center"
        :selectable="canSelectForBatch"
      />
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('components:pluginID')"
        align="center"
        prop="pluginId"
        width="120"
        :show-overflow-tooltip="true"
      />
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('components:pluginName')"
        align="center"
        prop="pluginName"
        min-width="140"
        :show-overflow-tooltip="true"
      />
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('plugins:codeVersion')"
        align="center"
        prop="version"
        width="100"
      />
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('plugins:installedVersion')"
        align="center"
        prop="installedVersion"
        width="110"
      >
        <template #default="scope">
          <span>{{ scope.row.installedVersion || '-' }}</span>
        </template>
      </el-table-column>
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('components:enableSettings')"
        align="center"
        width="90"
      >
        <template #default="scope">
          <el-tooltip
            :content="getEnabledSwitchTooltip(scope.row)"
            :disabled="!isEnabledSwitchBlocked(scope.row)"
            placement="top"
          >
            <span class="plugin-switch-tooltip-target">
              <el-switch
                :model-value="scope.row.enabled ?? '1'"
                :aria-label="scope.row.pluginName + '启用设置'"
                active-value="0"
                inactive-value="1"
                :disabled="isEnabledSwitchBlocked(scope.row)"
                @change="handleEnabledChange(scope.row, $event)"
                v-hasPermi="['system:plugin:edit']"
              />
            </span>
          </el-tooltip>
        </template>
      </el-table-column>
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('components:pluginStatus')"
        align="center"
        prop="status"
        width="110"
      >
        <template #default="scope">
          <el-tag :type="getStatusTagType(scope.row.status)">{{
            getStatusLabel(scope.row.status)
          }}</el-tag>
        </template>
      </el-table-column>
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('plugins:artifactRelease')"
        align="center"
        min-width="220"
      >
        <template #default="scope">
          <plugin-release-status
            v-if="scope.row.source === 'artifact'"
            :plugin="scope.row"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('monitor:source')"
        align="center"
        prop="source"
        width="80"
      />
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('monitor:updatedAt')"
        align="center"
        prop="updateTime"
        width="165"
      >
        <template #default="scope">
          <span>{{ formatPluginTime(scope.row.updateTime) }}</span>
        </template>
      </el-table-column>
      <!-- @vue-generic {Plugin} -->
      <el-table-column
        :label="$t('system:actions')"
        align="center"
        width="260"
        fixed="right"
        class-name="small-padding fixed-width"
      >
        <template #default="scope">
          <div class="plugin-action-buttons">
            <el-tooltip
              :trigger-keys="[]"
              :content="$t('components:details')"
              placement="top"
            >
              <el-button
                link
                type="primary"
                icon="View"
                :aria-label="$t('components:details')"
                @click="handleDetail(scope.row)"
                v-hasPermi="['system:plugin:query']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="$t('plugins:configuration')"
              placement="top"
              v-if="!isOrphanPlugin(scope.row)"
            >
              <el-button
                link
                type="primary"
                icon="Setting"
                :aria-label="$t('plugins:configuration')"
                @click="handleConfig(scope.row)"
                v-hasPermi="['system:plugin:query']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="$t('components:dependencies')"
              placement="top"
              v-if="!isOrphanPlugin(scope.row)"
            >
              <el-button
                link
                type="primary"
                icon="Connection"
                :aria-label="$t('components:dependencies')"
                @click="handleDependencies(scope.row)"
                v-hasPermi="['system:plugin:query']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="$t('plugins:check')"
              placement="top"
              v-if="!isOrphanPlugin(scope.row)"
            >
              <el-button
                link
                type="primary"
                icon="CircleCheck"
                :aria-label="$t('plugins:check')"
                @click="handleCheck(scope.row)"
                v-hasPermi="['system:plugin:query']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="$t('plugins:healthCheck')"
              placement="top"
              v-if="!isOrphanPlugin(scope.row)"
            >
              <el-button
                link
                type="primary"
                icon="FirstAidKit"
                :aria-label="$t('plugins:healthCheck')"
                @click="handleHealth(scope.row)"
                v-hasPermi="['system:plugin:query']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="$t('plugins:diagnosticBundle')"
              placement="top"
              v-if="!isOrphanPlugin(scope.row)"
            >
              <el-button
                link
                type="primary"
                icon="DocumentChecked"
                :aria-label="$t('plugins:diagnosticBundle')"
                @click="handleDiagnose(scope.row)"
                v-hasPermi="['system:plugin:query']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="getOperationTooltip(scope.row, 'install', $t('plugins:install'))"
              placement="top"
              v-if="canInstall(scope.row)"
            >
              <el-button
                link
                type="success"
                icon="Download"
                :aria-label="$t('plugins:install')"
                :disabled="isOperationBlocked(scope.row, 'install')"
                @click="handleInstallDryRun(scope.row)"
                v-hasPermi="['system:plugin:edit']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="getOperationTooltip(scope.row, 'upgrade', $t('plugins:upgrade'))"
              placement="top"
              v-if="canUpgrade(scope.row)"
            >
              <el-button
                link
                type="warning"
                icon="Upload"
                :aria-label="$t('plugins:upgrade')"
                :disabled="isOperationBlocked(scope.row, 'upgrade')"
                @click="handleUpgradeDryRun(scope.row)"
                v-hasPermi="['system:plugin:edit']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="getOperationTooltip(scope.row, 'uninstall', $t('plugins:uninstall'))"
              placement="top"
              v-if="canUninstall(scope.row)"
            >
              <el-button
                link
                type="danger"
                icon="SwitchButton"
                :aria-label="$t('plugins:uninstall')"
                :disabled="isOperationBlocked(scope.row, 'uninstall')"
                @click="handleUninstallDryRun(scope.row)"
                v-hasPermi="['system:plugin:edit']"
              />
            </el-tooltip>
            <el-tooltip
              :trigger-keys="[]"
              :content="$t('plugins:cleanUpOrphanedMetadata')"
              placement="top"
              v-if="isOrphanPlugin(scope.row)"
            >
              <el-button
                link
                type="danger"
                icon="Delete"
                :aria-label="$t('plugins:cleanUpOrphanedMetadata')"
                @click="handlePurgeDryRun(scope.row)"
                v-hasPermi="['system:plugin:remove']"
              />
            </el-tooltip>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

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
      @mark-migration-failed="handleMarkMigrationFailed"
    />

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
      @install="handleDependencyInstall"
    />

    <plugin-diagnostic-dialog
      v-model="diagnosticOpen"
      :title="diagnosticTitle"
      :result="diagnosticResult"
      :loading="diagnosticLoading"
      :format-json="formatJson"
      :format-boolean="formatBoolean"
      :get-validation-level-label="getValidationLevelLabel"
      :get-validation-level-tag-type="getValidationLevelTagType"
    />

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
      @execute="handleExecuteBatch(false)"
    />

    <el-drawer
      :title="$t('plugins:pluginOperationAudit')"
      v-model="operationLogOpen"
      size="max(50vw, min(600px, 100vw))"
      append-to-body
    >
      <div class="plugin-audit-drawer">
        <div
          class="plugin-audit-search"
          v-show="operationLogShowSearch"
        >
          <el-form
            :model="operationLogQueryParams"
            :inline="true"
            label-width="68px"
            class="plugin-query-form plugin-log-toolbar"
          >
            <el-form-item :label="$t('components:pluginID')">
              <el-input
                v-model="operationLogQueryParams.pluginId"
                :placeholder="$t('plugins:enterAPluginID')"
                clearable
                @keyup.enter="handleOperationLogQuery"
              />
            </el-form-item>
            <el-form-item :label="$t('system:actions')">
              <el-select
                v-model="operationLogQueryParams.operation"
                :placeholder="$t('monitor:operationType')"
                clearable
              >
                <el-option
                  v-for="item in plugin_operation_type"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('system:status')">
              <el-select
                v-model="operationLogQueryParams.status"
                :placeholder="$t('monitor:executionStatus')"
                clearable
              >
                <el-option
                  v-for="item in operationLogStatusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              :label="$t('system:createdAt')"
              class="plugin-audit-date-range"
            >
              <el-date-picker
                v-model="operationLogDateRange"
                value-format="YYYY-MM-DD"
                type="daterange"
                range-separator="-"
                :start-placeholder="$t('system:startDate')"
                :end-placeholder="$t('system:endDate')"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                icon="Search"
                @click="handleOperationLogQuery"
                >{{ $t('system:search') }}</el-button
              >
              <el-button
                icon="Refresh"
                @click="resetOperationLogQuery"
                >{{ $t('system:reset') }}</el-button
              >
            </el-form-item>
          </el-form>
        </div>

        <el-collapse
          v-model="operationLogMaintenanceActive"
          class="plugin-audit-maintenance"
        >
          <el-collapse-item name="retention">
            <template #title>
              <span class="plugin-audit-maintenance-title">{{
                $t('plugins:auditRetentionPolicy')
              }}</span>
              <el-tag
                size="small"
                type="info"
                >{{ $t('layout:size.default') }}{{ operationLogRetentionDefaultDays }}
                {{ $t('plugins:days') }}</el-tag
              >
            </template>
            <el-form
              :model="operationLogRetentionForm"
              :inline="true"
              label-width="84px"
              class="plugin-log-toolbar"
            >
              <el-form-item :label="$t('files:retentionDays')">
                <el-input-number
                  :model-value="operationLogRetentionForm.retentionDays"
                  @update:model-value="
                    (value) => {
                      if (value !== undefined) operationLogRetentionForm.retentionDays = value
                    }
                  "
                  :min="0"
                  :max="3650"
                  controls-position="right"
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item class="management-actions">
                <el-button
                  type="primary"
                  icon="DocumentChecked"
                  :loading="operationLogRetentionLoading"
                  @click="handleOperationLogRetentionPreview"
                  >{{ $t('plugins:previewCleanup') }}</el-button
                >
                <el-button
                  type="danger"
                  plain
                  icon="Delete"
                  :loading="operationLogRetentionLoading"
                  @click="handleOperationLogRetentionClean"
                  v-hasPermi="['system:plugin:edit']"
                  >{{ $t('plugins:confirmCleanup') }}</el-button
                >
              </el-form-item>
            </el-form>
            <el-alert
              v-if="operationLogRetentionResult"
              :title="formatRetentionMessage(operationLogRetentionResult)"
              :type="operationLogRetentionResult.deletedCount ? 'success' : 'info'"
              show-icon
              :closable="false"
            />
          </el-collapse-item>
        </el-collapse>

        <div class="plugin-audit-table">
          <div class="plugin-audit-table-toolbar">
            <el-row
              :gutter="10"
              class="plugin-audit-table-actions management-actions"
            >
              <el-col :span="1.5">
                <el-button
                  type="warning"
                  plain
                  icon="Download"
                  :loading="operationLogExportLoading"
                  @click="handleOperationLogExport"
                  v-hasPermi="['system:plugin:export']"
                  >{{ $t('system:export') }}</el-button
                >
              </el-col>
            </el-row>
            <right-toolbar
              v-model:showSearch="operationLogShowSearch"
              @queryTable="getOperationLogList"
            ></right-toolbar>
          </div>
          <el-table
            v-loading="operationLogLoading"
            :data="operationLogList"
            size="small"
            border
          >
            <el-table-column
              :label="$t('plugins:logID')"
              prop="operationId"
              width="90"
              align="center"
            />
            <el-table-column
              :label="$t('system:actions')"
              width="90"
              align="center"
            >
              <template #default="scope">{{ formatPluginOperation(scope.row.operation) }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('system:status')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getOperationLogStatusTagType(scope.row.status)">{{
                  getOperationLogStatusLabel(scope.row.status)
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('plugins:pluginLabel')"
              min-width="180"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">{{
                formatPlanDependencies(scope.row.pluginIds)
              }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('system:success')"
              width="70"
              align="center"
            >
              <template #default="scope">{{ scope.row.summary?.succeeded ?? 0 }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('monitor:failed')"
              width="70"
              align="center"
            >
              <template #default="scope">{{ scope.row.summary?.failed ?? 0 }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('system:createdAt')"
              width="170"
              align="center"
            >
              <template #default="scope">{{ parseTime(scope.row.createTime) }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('system:actions')"
              width="70"
              align="center"
            >
              <template #default="scope">
                <el-tooltip
                  :trigger-keys="[]"
                  :content="$t('components:details')"
                  placement="top"
                >
                  <el-button
                    link
                    type="primary"
                    icon="View"
                    :aria-label="$t('files:auditDetails')"
                    @click="handleOperationLogDetail(scope.row)"
                  />
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
          <pagination
            v-show="operationLogTotal > 0"
            :total="operationLogTotal"
            v-model:page="operationLogQueryParams.pageNum"
            v-model:limit="operationLogQueryParams.pageSize"
            @pagination="getOperationLogList"
          />
        </div>

        <div class="drawer-footer">
          <el-button @click="operationLogOpen = false">{{ $t('monitor:close') }}</el-button>
        </div>
      </div>
    </el-drawer>

    <el-dialog
      :title="$t('files:auditDetails')"
      v-model="operationLogDetailOpen"
      width="min(920px, calc(100vw - 32px))"
      append-to-body
    >
      <el-descriptions
        :column="3"
        border
        class="mb16"
      >
        <el-descriptions-item :label="$t('plugins:logID')">{{
          operationLogDetail.operationId || '-'
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('system:actions')">{{
          formatPluginOperation(operationLogDetail.operation)
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('system:status')">{{
          getOperationLogStatusLabel(operationLogDetail.status)
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('plugins:dryRun')">{{
          operationLogDetail.dryRun ? $t('system:yes') : $t('system:no')
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('plugins:continueAfterFailure')">{{
          operationLogDetail.continueOnError ? $t('system:yes') : $t('system:no')
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('system:createdAt')">{{
          parseTime(operationLogDetail.createTime) || '-'
        }}</el-descriptions-item>
        <el-descriptions-item
          :label="$t('plugins:pluginLabel')"
          :span="3"
          >{{ formatPlanDependencies(operationLogDetail.pluginIds) }}</el-descriptions-item
        >
        <el-descriptions-item
          :label="$t('system:remarks')"
          :span="3"
          >{{ operationLogDetail.remark || '-' }}</el-descriptions-item
        >
      </el-descriptions>
      <el-tabs>
        <el-tab-pane :label="$t('plugins:summary')">
          <el-descriptions
            :column="3"
            border
            class="mb16"
          >
            <el-descriptions-item :label="$t('plugins:successCount')">{{
              operationLogDetail.summary?.succeeded ?? 0
            }}</el-descriptions-item>
            <el-descriptions-item :label="$t('plugins:failureCount')">{{
              operationLogDetail.summary?.failed ?? 0
            }}</el-descriptions-item>
            <el-descriptions-item :label="$t('plugins:skippedCount')">{{
              operationLogDetail.summary?.skipped ?? 0
            }}</el-descriptions-item>
            <el-descriptions-item
              :label="$t('plugins:configurationChanges')"
              :span="3"
            >
              {{ formatPlanDependencies(operationLogDetail.summary?.changedKeys) }}
            </el-descriptions-item>
            <el-descriptions-item
              :label="$t('plugins:failureSuggestions')"
              :span="3"
            >
              {{ operationLogDetail.failedSuggestion || $t('plugins:none') }}
            </el-descriptions-item>
            <el-descriptions-item
              :label="$t('plugins:failedStep')"
              :span="3"
            >
              {{
                operationLogDetail.result?.failedStep ||
                operationLogDetail.result?.failed?.result?.failedStep ||
                $t('plugins:none')
              }}
            </el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:checkResults')">
          <el-table
            :data="operationLogDetail.validationItems || []"
            size="small"
            border
            :empty-text="$t('plugins:noCheckResults')"
          >
            <el-table-column
              :label="$t('plugins:category')"
              prop="category"
              width="120"
              align="center"
            />
            <el-table-column
              :label="$t('components:level')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">{{
                  getValidationLevelLabel(scope.row.level)
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('system:type')"
              prop="kind"
              width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('plugins:object')"
              prop="value"
              min-width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('components:description')"
              prop="message"
              min-width="220"
              :show-overflow-tooltip="true"
            />
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:actionPlan')">
          <el-table
            :data="operationLogDetail.actionItems || []"
            size="small"
            border
            :empty-text="$t('plugins:noActionPlan')"
          >
            <el-table-column
              :label="$t('plugins:action')"
              prop="label"
              min-width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('system:enable')"
              width="80"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="scope.row.enabled ? 'success' : 'info'">{{
                  scope.row.enabled ? $t('system:yes') : $t('system:no')
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('components:count')"
              prop="count"
              width="80"
              align="center"
            >
              <template #default="scope">{{ scope.row.count ?? '-' }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('system:status')"
              min-width="160"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">{{ formatActionPlanState(scope.row) }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:dependencyPlan')">
          <el-table
            :data="operationLogDetail.planItems || []"
            size="small"
            border
            :empty-text="$t('plugins:noDependencyPlan')"
          >
            <el-table-column
              :label="$t('components:pluginID')"
              prop="pluginId"
              width="150"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('plugins:version')"
              prop="version"
              width="110"
              align="center"
            />
            <el-table-column
              :label="$t('plugins:readyLabel')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getPlanReadyTagType(scope.row.ready)">{{
                  scope.row.ready ? $t('system:yes') : $t('system:no')
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('components:dependencies')"
              min-width="200"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">{{
                formatPlanDependencies(scope.row.dependencies)
              }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('monitor:executionHistory')">
          <el-table
            :data="operationLogDetail.result?.executed || []"
            size="small"
            border
            :empty-text="$t('plugins:noExecutionRecords')"
          >
            <el-table-column
              :label="$t('components:pluginID')"
              prop="pluginId"
              width="140"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('system:actions')"
              width="90"
              align="center"
            >
              <template #default="scope">{{ formatPluginOperation(scope.row.operation) }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('system:status')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="scope.row.ok ? 'success' : 'danger'">{{
                  scope.row.status || '-'
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('monitor:duration')"
              prop="durationMs"
              width="90"
              align="center"
            >
              <template #default="scope">{{ scope.row.durationMs ?? '-' }}ms</template>
            </el-table-column>
            <el-table-column
              :label="$t('plugins:failedStep')"
              prop="failedStep"
              width="150"
              :show-overflow-tooltip="true"
            >
              <template #default="scope">{{
                scope.row.failedStep || scope.row.result?.failedStep || '-'
              }}</template>
            </el-table-column>
            <el-table-column
              :label="$t('components:description')"
              prop="message"
              min-width="220"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('components:suggestion')"
              prop="suggestion"
              min-width="260"
              :show-overflow-tooltip="true"
            />
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:configurationChangesLabel')">
          <el-table
            :data="operationLogDetail.configChanges || []"
            size="small"
            border
            :empty-text="$t('plugins:noConfigurationChanges')"
          >
            <el-table-column
              :label="$t('plugins:configurationKey')"
              prop="key"
              width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('components:name')"
              prop="label"
              width="160"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('plugins:sensitive')"
              width="80"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="scope.row.secret ? 'warning' : 'info'">{{
                  scope.row.secret ? $t('system:yes') : $t('system:no')
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('plugins:before')"
              prop="before"
              min-width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('plugins:after')"
              prop="after"
              min-width="180"
              :show-overflow-tooltip="true"
            />
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:rawResult')">
          <el-input
            :model-value="formatJson(operationLogDetail.result)"
            type="textarea"
            :rows="14"
            readonly
          />
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="operationLogDetailOpen = false">{{ $t('monitor:close') }}</el-button>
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
      @save="submitConfig"
    />

    <el-dialog
      :title="actionTitle"
      v-model="actionOpen"
      width="min(860px, calc(100vw - 32px))"
      append-to-body
    >
      <el-alert
        v-if="actionResult.message"
        :title="actionResult.message"
        :type="actionResult.ok ? 'success' : 'warning'"
        show-icon
        :closable="false"
        class="mb16"
      />
      <el-descriptions
        :column="3"
        border
        class="mb16"
      >
        <el-descriptions-item :label="$t('components:pluginID')">{{
          actionResult.pluginId || '-'
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('plugins:dependencyCheck')">{{
          formatBoolean(actionResult.dependencyOk)
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('plugins:structureCheck')">{{
          formatBoolean(actionResult.structureOk)
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('components:menuConflicts')">{{
          formatBoolean(actionResult.menuConflictOk)
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('plugins:dryRunMode')">{{
          actionResult.dryRun ? $t('system:yes') : $t('system:no')
        }}</el-descriptions-item>
        <el-descriptions-item :label="$t('plugins:upgradeRequired')">{{
          formatBoolean(actionResult.needsUpgrade)
        }}</el-descriptions-item>
      </el-descriptions>

      <el-tabs>
        <el-tab-pane
          v-if="actionResult.error"
          :label="$t('plugins:errorDetails')"
        >
          <el-alert
            :title="actionResult.error.message || $t('plugins:pluginOperationFailed')"
            type="error"
            show-icon
            :closable="false"
            class="mb16"
          />
          <el-descriptions
            :column="2"
            border
            class="mb16"
          >
            <el-descriptions-item :label="$t('components:pluginID')">{{
              actionResult.pluginId || pendingAction?.pluginId || '-'
            }}</el-descriptions-item>
            <el-descriptions-item :label="$t('system:actions')">{{
              actionResult.operation
                ? formatPluginOperation(actionResult.operation)
                : pendingAction?.label || '-'
            }}</el-descriptions-item>
            <el-descriptions-item :label="$t('plugins:failedStep')">{{
              actionResult.failedStep || actionResult.error.failedStep || '-'
            }}</el-descriptions-item>
            <el-descriptions-item
              v-if="actionResult.migrationRecovery"
              label="Migration"
            >
              {{ actionResult.migrationRecovery.migrationPath || '-' }}
            </el-descriptions-item>
            <el-descriptions-item
              v-if="actionResult.migrationRecovery"
              :label="$t('plugins:migrationStatus')"
            >
              {{ actionResult.migrationRecovery.status || '-' }}
            </el-descriptions-item>
            <el-descriptions-item
              :label="$t('components:suggestion')"
              :span="2"
              >{{
                actionResult.error.suggestion ||
                $t('plugins:checkTheBackendLogsOrRunTheChecksAgain')
              }}</el-descriptions-item
            >
          </el-descriptions>
          <el-input
            :model-value="formatJson(actionResult.error.raw)"
            type="textarea"
            :rows="10"
            readonly
          />
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:actionPlan')">
          <el-table
            :data="actionResult.actions || []"
            size="small"
            border
            :empty-text="$t('plugins:noActionPlan')"
          >
            <el-table-column
              :label="$t('plugins:action')"
              prop="label"
              min-width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('system:enable')"
              width="80"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="scope.row.enabled ? 'success' : 'info'">{{
                  scope.row.enabled ? $t('system:yes') : $t('system:no')
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('system:status')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag
                  v-if="scope.row.ok !== undefined"
                  :type="scope.row.ok ? 'success' : 'danger'"
                >
                  {{ scope.row.ok ? $t('plugins:passed') : $t('monitor:error') }}
                </el-tag>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('components:count')"
              prop="count"
              width="80"
              align="center"
            >
              <template #default="scope">{{ scope.row.count ?? '-' }}</template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('components:dependencies')">
          <el-table
            :data="actionResult.dependencies || []"
            size="small"
            border
            :empty-text="$t('plugins:noDependencyDeclarations')"
          >
            <el-table-column
              :label="$t('components:level')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('system:type')"
              prop="kind"
              width="90"
              align="center"
            />
            <el-table-column
              :label="$t('components:dependencies')"
              prop="requirement"
              min-width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('plugins:installed')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getDependencyTagType(scope.row)">{{
                  formatDependencyInstalled(scope.row)
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('plugins:versionRequirementMet')"
              width="100"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getDependencyTagType(scope.row)">{{
                  formatDependencyVersionSatisfied(scope.row)
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('components:description')"
              prop="message"
              min-width="220"
              :show-overflow-tooltip="true"
            />
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:manifestNotices')">
          <el-table
            :data="actionResult.manifestIssues || []"
            size="small"
            border
            :empty-text="$t('plugins:noManifestNotices')"
          >
            <el-table-column
              :label="$t('components:level')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('system:type')"
              prop="kind"
              width="170"
              align="center"
            />
            <el-table-column
              :label="$t('plugins:path')"
              prop="path"
              min-width="220"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('components:description')"
              prop="message"
              min-width="240"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('components:suggestion')"
              prop="suggestion"
              min-width="240"
              :show-overflow-tooltip="true"
            />
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('plugins:structureErrors')">
          <el-table
            :data="actionResult.structureErrors || []"
            size="small"
            border
            :empty-text="$t('plugins:noStructureErrors')"
          >
            <el-table-column
              :label="$t('components:level')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('system:type')"
              prop="kind"
              width="120"
              align="center"
            />
            <el-table-column
              :label="$t('plugins:path')"
              prop="path"
              min-width="220"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('components:description')"
              prop="message"
              min-width="240"
              :show-overflow-tooltip="true"
            />
          </el-table>
        </el-tab-pane>
        <el-tab-pane :label="$t('components:menuConflicts')">
          <el-table
            :data="actionResult.menuConflicts || []"
            size="small"
            border
            :empty-text="$t('plugins:noMenuConflicts')"
          >
            <el-table-column
              :label="$t('components:level')"
              width="90"
              align="center"
            >
              <template #default="scope">
                <el-tag :type="getValidationLevelTagType(scope.row.level)">
                  {{ getValidationLevelLabel(scope.row.level) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('system:type')"
              prop="kind"
              width="150"
              align="center"
            />
            <el-table-column
              :label="$t('plugins:conflictingValue')"
              prop="value"
              min-width="160"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('components:description')"
              prop="message"
              min-width="280"
              :show-overflow-tooltip="true"
            />
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            v-if="pendingAction?.type && pendingAction?.type !== 'purge'"
            type="primary"
            :loading="actionLoading"
            @click="handleExecutePendingAction"
            v-hasPermi="['system:plugin:edit']"
            >{{ $t('plugins:execute') }}{{ pendingAction?.label }}</el-button
          >
          <el-button
            v-if="pendingAction?.type === 'purge'"
            type="danger"
            :loading="actionLoading"
            @click="handleExecutePendingAction"
            v-hasPermi="['system:plugin:remove']"
            >{{ $t('plugins:execute') }}{{ pendingAction?.label }}</el-button
          >
          <el-button @click="actionOpen = false">{{ $t('monitor:close') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </ManagementList>
</template>

<script setup lang="ts" name="Plugin">
import { isAxiosError } from 'axios'
import type { DatePickerProps, FormInstance, TableInstance } from 'element-plus'
import type { ApiResponse, JsonValue } from '@/types/api/contracts'
import type {
  Plugin,
  PluginOperationLogDetail,
  PluginOperationLogPageQuery,
  PluginOperationLogRetentionResult,
  PluginPageQuery,
} from '@/types/api/system/plugin.types'
import type {
  PluginActionItem,
  PluginActionPayload,
  PluginBatchOperation,
  PluginBatchPayload,
  PluginCapability,
  PluginConfigItem,
  PluginConfigOption,
  PluginDependencyItem,
  PluginDependencyPayload,
  PluginDependencyPolicy,
  PluginDiagnosticPayload,
  PluginMigrationEntry,
} from '@/types/api/system/plugin.operations'
import modal from '@/plugins/modal'
import { addDateRange, parseTime } from '@/utils/ruoyi'
import { useDict } from '@/utils/dict'
import { download } from '@/utils/request'
import { t } from '@/i18n/adapter'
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

interface PendingAction {
  type: 'install' | 'upgrade' | 'uninstall' | 'purge'
  pluginId: string
  pluginName?: string | null
  label: string
}
type ActionResult = ReturnType<typeof normalizeActionResult>
type OperationLogView = ReturnType<typeof normalizePluginOperationLogDetail>
type Paged<T> = T & { pageNum: number; pageSize: number }

const { plugin_operation_type } = useDict('plugin_operation_type')
const INVALID_PLUGIN_TIME_VALUES = new Set(['', '-', '0', '0-0-0 0:0:0', '0000-00-00 00:00:00'])
const OPERATION_LOG_RETENTION_CONFIG_KEY = 'sys.plugin.operationLogRetentionDays'

const pluginTableRef = ref<TableInstance>()
const queryRef = ref<FormInstance>()
const pluginList = ref<Plugin[]>([])
const selectedPluginIds = ref<string[]>([])
const loading = ref(true)
const showSearch = ref(true)
const total = ref(0)
const detailOpen = ref(false)
const detail = ref<Plugin>()
const migrationLoading = ref(false)
const migrationHistory = ref<PluginMigrationEntry[]>([])
const actionOpen = ref(false)
const actionLoading = ref(false)
const actionTitle = ref(t('plugins:pluginOperationResult'))
const actionResult = ref<ActionResult>(normalizeActionResult({}))
const pendingAction = ref<PendingAction>()
const configOpen = ref(false)
const configLoading = ref(false)
const configTitle = ref(t('plugins:pluginConfiguration'))
const configPluginId = ref('')
const configItems = ref<PluginConfigItem[]>([])
const configStatusRevision = ref(0)
let configRequestRevision = 0
const dependencyOpen = ref(false)
const dependencyLoading = ref(false)
const dependencyPluginId = ref('')
const dependencyResult = ref<PluginDependencyPayload>({})
const diagnosticOpen = ref(false)
const diagnosticLoading = ref(false)
const diagnosticTitle = ref(t('plugins:pluginDiagnostics'))
const diagnosticResult = ref<PluginDiagnosticPayload & { error?: unknown }>({})
const planOpen = ref(false)
const planLoading = ref(false)
const planTitle = ref(t('plugins:pluginDependencyPlan'))
const planResult = ref(normalizePluginPlanResponse({}))
const batchContinueOnError = ref(false)
const batchResult = ref(normalizePluginBatchResponse({}))
const operationLogOpen = ref(false)
const operationLogShowSearch = ref(true)
const operationLogLoading = ref(false)
const operationLogExportLoading = ref(false)
const operationLogList = ref<PluginOperationLogDetail[]>([])
const operationLogTotal = ref(0)
const operationLogDateRange = ref<DatePickerProps['modelValue']>([])
const operationLogDetailOpen = ref(false)
const operationLogDetail = ref<OperationLogView>(normalizePluginOperationLogDetail({}))
const operationLogRetentionLoading = ref(false)
const operationLogRetentionResult = ref<PluginOperationLogRetentionResult>()
const operationLogRetentionDefaultDays = ref(180)
const operationLogMaintenanceActive = ref<string | number | (string | number)[]>([])
const operationLogRetentionForm = reactive({
  retentionDays: 180,
})

function formatPluginTime(value: unknown) {
  if (value === null || value === undefined) {
    return '-'
  }
  if (typeof value === 'string' && INVALID_PLUGIN_TIME_VALUES.has(value.trim())) {
    return '-'
  }

  const formatted = parseTime(value)
  if (!formatted || INVALID_PLUGIN_TIME_VALUES.has(String(formatted).trim())) {
    return '-'
  }

  return formatted
}

const pluginStatusOptions = [
  {
    get label() {
      return t('plugins:discovered')
    },
    value: 'discovered',
    tagType: 'info',
  },
  {
    get label() {
      return t('plugins:installed')
    },
    value: 'installed',
    tagType: 'success',
  },
  {
    get label() {
      return t('plugins:upgradeAvailable')
    },
    value: 'pending_upgrade',
    tagType: 'warning',
  },
  {
    get label() {
      return t('monitor:error')
    },
    value: 'error',
    tagType: 'danger',
  },
] as const

const operationLogStatusOptions = [
  {
    get label() {
      return t('system:success')
    },
    value: 'success',
    tagType: 'success',
  },
  {
    get label() {
      return t('monitor:failed')
    },
    value: 'failed',
    tagType: 'danger',
  },
  {
    get label() {
      return t('plugins:blocked')
    },
    value: 'blocked',
    tagType: 'warning',
  },
  {
    get label() {
      return t('plugins:dryRun')
    },
    value: 'dry_run',
    tagType: 'info',
  },
] as const

const data = reactive<{
  queryParams: Paged<PluginPageQuery>
  operationLogQueryParams: Paged<PluginOperationLogPageQuery>
}>({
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
})

const { queryParams, operationLogQueryParams } = toRefs(data)

const planTargetSummary = computed(() => {
  return selectedPluginIds.value.length
    ? t('plugins:valuePluginsSelected', { length: selectedPluginIds.value.length })
    : t('plugins:selectAPlugin')
})

/** 查询插件列表 */
function getList() {
  loading.value = true
  listPlugin(queryParams.value)
    .then((response) => {
      pluginList.value = response.rows
      total.value = response.total
    })
    .catch((error) => {
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      loading.value = false
    })
}

/** 多选框选中数据 */
function handleSelectionChange(selection: Plugin[]) {
  selectedPluginIds.value = selection.map((item) => item.pluginId).filter(Boolean)
}

function canSelectForBatch(row: Plugin) {
  return !isOrphanPlugin(row) && row?.source !== 'artifact'
}

/** 清空当前选择 */
function clearSelectedPlugins() {
  selectedPluginIds.value = []
  pluginTableRef.value?.clearSelection?.()
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1
  clearSelectedPlugins()
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  queryRef.value?.resetFields()
  handleQuery()
}

/** 插件启停状态修改 */
function handleEnabledChange(row: Plugin, next: unknown) {
  if (next !== '0' && next !== '1') return
  const previous = row.enabled
  const enabled = next === '0'
  const operation = enabled ? 'enable' : 'disable'
  if (isOperationBlocked(row, operation)) {
    modal.msgWarning(getCapabilityReason(row.capability))
    return
  }
  row.enabled = next
  const text = enabled ? t('system:enable') : t('system:disabled')
  modal
    .confirm('确认要"' + text + '""' + row.pluginName + '"插件吗?')
    .then(function () {
      return enabled ? enablePlugin(row.pluginId) : disablePlugin(row.pluginId)
    })
    .then(() => {
      modal.msgSuccess(text + '成功')
      getList()
    })
    .catch(function (error) {
      row.enabled = previous
      if (isUserCancel(error)) {
        return
      }
      showActionResult(
        '插件' + text + '失败',
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation,
        })
      )
    })
}

function getEnabledSwitchOperation(row: Plugin) {
  return row?.enabled === '0' ? 'disable' : 'enable'
}

function isEnabledSwitchBlocked(row: Plugin) {
  const triesToEnableErrorPlugin = row?.status === 'error' && row?.enabled !== '0'
  return triesToEnableErrorPlugin || isOperationBlocked(row, getEnabledSwitchOperation(row))
}

function getEnabledSwitchTooltip(row: Plugin) {
  if (row?.source === 'artifact') {
    return t('plugins:forSignedArtifactsChangeTheEnabledStateWithReleaseEnable')
  }
  if (row?.status === 'error') {
    return row?.enabled === '0'
      ? t('plugins:thePluginIsIsolatedDueToAnErrorTurnIt')
      : t('plugins:thePluginIsInAnErrorStateReinstallOrUpgrade')
  }
  if (isOperationBlocked(row, getEnabledSwitchOperation(row))) {
    return getCapabilityReason(row.capability)
  }
  return ''
}

/** 打开详情 */
function handleDetail(row: Plugin) {
  loading.value = true
  migrationHistory.value = []
  getPlugin(row.pluginId)
    .then((response) => {
      detail.value = response.data
      detailOpen.value = true
      loadPluginMigrationHistory(row.pluginId)
    })
    .catch((error) => {
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      loading.value = false
    })
}

/** 查询插件 migration 历史 */
function loadPluginMigrationHistory(pluginId: string) {
  if (!pluginId) {
    migrationHistory.value = []
    return Promise.resolve()
  }
  migrationLoading.value = true
  return listPluginMigrations(pluginId)
    .then((response) => {
      migrationHistory.value = response.data?.migrations || []
    })
    .catch((error) => {
      migrationHistory.value = []
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      migrationLoading.value = false
    })
}

/** 人工标记 migration 成功 */
function handleMarkMigrationSuccess(row: PluginMigrationEntry) {
  const pluginId = detail.value?.pluginId
  const migrationPath = row?.migrationPath
  if (!pluginId || !migrationPath) {
    return
  }
  modal
    .confirm('确认要将"' + migrationPath + '"标记为执行成功吗?')
    .then(function () {
      migrationLoading.value = true
      return markPluginMigrationSuccess(pluginId, {
        migrationPath,
        get note() {
          return t('plugins:manuallyMarkedSuccessfulInTheManagementConsole')
        },
      })
    })
    .then((response) => {
      modal.msgSuccess(response.data?.message || t('plugins:migrationMarkedSuccessful'))
      return loadPluginMigrationHistory(pluginId)
    })
    .then(() => {
      getList()
    })
    .catch((error) => {
      if (!isUserCancel(error)) {
        modal.msgError(getErrorMessage(error))
      }
    })
    .finally(() => {
      migrationLoading.value = false
    })
}

/** 人工标记 migration 失败 */
function handleMarkMigrationFailed(row: PluginMigrationEntry) {
  const pluginId = detail.value?.pluginId
  const migrationPath = row?.migrationPath
  if (!pluginId || !migrationPath) {
    return
  }
  modal
    .confirm('确认要将"' + migrationPath + '"标记为失败并允许后续重试吗?')
    .then(function () {
      migrationLoading.value = true
      return markPluginMigrationFailed(pluginId, {
        migrationPath,
        get note() {
          return t('plugins:manuallyMarkedFailedInTheManagementConsole')
        },
      })
    })
    .then((response) => {
      modal.msgSuccess(response.data?.message || t('plugins:migrationMarkedFailed'))
      return loadPluginMigrationHistory(pluginId)
    })
    .then(() => {
      getList()
    })
    .catch((error) => {
      if (!isUserCancel(error)) {
        modal.msgError(getErrorMessage(error))
      }
    })
    .finally(() => {
      migrationLoading.value = false
    })
}

/** 打开插件配置 */
function handleConfig(row: Plugin) {
  const revision = ++configRequestRevision
  configLoading.value = true
  configPluginId.value = row.pluginId
  configTitle.value = row.pluginName + '配置'
  getPluginConfig(row.pluginId)
    .then((response) => {
      if (revision !== configRequestRevision) return
      const configs = response.data?.configs || []
      configItems.value = configs
      configOpen.value = true
      configStatusRevision.value++
    })
    .catch((error) => {
      if (revision !== configRequestRevision) return
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      if (revision === configRequestRevision) configLoading.value = false
    })
}

/** 保存插件配置 */
function submitConfig(values: Record<string, JsonValue>) {
  const revision = ++configRequestRevision
  configLoading.value = true
  updatePluginConfig(configPluginId.value, { values })
    .then((response) => {
      if (revision !== configRequestRevision) return
      modal.msgSuccess(t('plugins:pluginConfigurationSaved'))
      configItems.value = response.data?.configs || configItems.value
      configStatusRevision.value++
    })
    .catch((error) => {
      if (revision !== configRequestRevision) return
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      if (revision === configRequestRevision) configLoading.value = false
    })
}

/** 检查插件 */
function handleCheck(row: Plugin) {
  actionLoading.value = true
  checkPlugin(row.pluginId)
    .then((response) => {
      showActionResult(t('plugins:pluginCheckResults'), response.data)
    })
    .catch((error) => {
      showActionResult(
        t('plugins:pluginCheckFailed'),
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation: 'check',
        })
      )
    })
    .finally(() => {
      actionLoading.value = false
    })
}

/** 执行插件健康检查 */
function handleHealth(row: Plugin) {
  diagnosticLoading.value = true
  diagnosticTitle.value = row.pluginName + '健康检查'
  diagnosticResult.value = {
    pluginId: row.pluginId,
    get message() {
      return t('plugins:runningPluginHealthChecks')
    },
  }
  diagnosticOpen.value = true
  healthPlugin(row.pluginId)
    .then((response) => {
      diagnosticResult.value = response.data || {}
    })
    .catch((error) => {
      diagnosticResult.value = {
        ok: false,
        pluginId: row.pluginId,
        message: getErrorMessage(error),
        error: serializeError(error),
      }
    })
    .finally(() => {
      diagnosticLoading.value = false
    })
}

/** 生成插件诊断包 */
function handleDiagnose(row: Plugin) {
  diagnosticLoading.value = true
  diagnosticTitle.value = row.pluginName + '诊断包'
  diagnosticResult.value = {
    pluginId: row.pluginId,
    get message() {
      return t('plugins:generatingPluginDiagnosticBundle')
    },
  }
  diagnosticOpen.value = true
  diagnosePlugin(row.pluginId)
    .then((response) => {
      diagnosticResult.value = response.data || {}
    })
    .catch((error) => {
      diagnosticResult.value = {
        ok: false,
        pluginId: row.pluginId,
        message: getErrorMessage(error),
        error: serializeError(error),
      }
    })
    .finally(() => {
      diagnosticLoading.value = false
    })
}

/** 检查插件依赖 */
function handleDependencies(row: Plugin) {
  dependencyLoading.value = true
  dependencyPluginId.value = row.pluginId
  checkPluginDependencies(row.pluginId)
    .then((response) => {
      dependencyResult.value = response.data || {}
      dependencyOpen.value = true
    })
    .catch((error) => {
      dependencyResult.value = {
        ok: false,
        pluginId: row.pluginId,
        message: getErrorMessage(error),
        dependencies: [],
        plan: [],
      }
      dependencyOpen.value = true
    })
    .finally(() => {
      dependencyLoading.value = false
    })
}

/** 生成插件依赖安装计划 */
function handleDependencyDryRun() {
  if (isCapabilityOperationBlocked(dependencyResult.value.capability, 'dependency_install')) {
    modal.msgWarning(getCapabilityReason(dependencyResult.value.capability))
    return
  }
  dependencyLoading.value = true
  installPluginDependencies(dependencyPluginId.value, true)
    .then((response) => {
      dependencyResult.value = response.data || {}
    })
    .catch((error) => {
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      dependencyLoading.value = false
    })
}

/** 执行插件依赖安装 */
function handleDependencyInstall() {
  if (isCapabilityOperationBlocked(dependencyResult.value.capability, 'dependency_install')) {
    modal.msgWarning(getCapabilityReason(dependencyResult.value.capability))
    return
  }
  if (dependencyResult.value.policy?.allowed === false) {
    modal.msgWarning(getDependencyPolicyReason(dependencyResult.value.policy))
    return
  }
  modal
    .confirm('确认要安装"' + dependencyPluginId.value + '"插件缺失依赖吗?')
    .then(function () {
      dependencyLoading.value = true
      return installPluginDependencies(dependencyPluginId.value, false)
    })
    .then((response) => {
      dependencyResult.value = response.data || {}
      modal.msgSuccess(t('plugins:pluginDependenciesInstalled'))
    })
    .catch((error) => {
      if (!isUserCancel(error)) {
        modal.msgError(getErrorMessage(error))
      }
    })
    .finally(() => {
      dependencyLoading.value = false
    })
}

/** 生成插件批量操作拓扑计划 */
function handlePlan(operation: PluginBatchOperation) {
  if (!selectedPluginIds.value.length) {
    modal.msgWarning(t('plugins:selectPluginsFirst'))
    return
  }
  planLoading.value = true
  planTitle.value = '插件' + formatPluginOperation(operation) + '计划'
  const pluginIds = getBatchTargetPluginIds()
  batchResult.value = normalizePluginBatchResponse({})
  planPlugins(operation, pluginIds)
    .then((response) => {
      planResult.value = normalizePluginPlanResponse(response.data)
      planOpen.value = true
    })
    .catch((error) => {
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      planLoading.value = false
    })
}

/** 获取批量目标插件ID */
function getBatchTargetPluginIds() {
  return [...selectedPluginIds.value]
}

/** 执行插件批量操作 */
function handleExecuteBatch(dryRun: boolean) {
  if (!(planResult.value.ok && planResult.value.executablePluginIds.length > 0)) {
    return
  }
  const operation = planResult.value.operation
  if (operation !== 'install' && operation !== 'enable' && operation !== 'upgrade') return
  const pluginIds = planResult.value.executablePluginIds
  modal
    .confirm(
      '确认要批量执行插件' +
        formatPluginOperation(operation) +
        '吗? 目标：' +
        formatPlanDependencies(pluginIds)
    )
    .then(function () {
      planLoading.value = true
      return batchPlugins(operation, pluginIds, dryRun, batchContinueOnError.value)
    })
    .then((response) => {
      batchResult.value = normalizePluginBatchResponse(response.data)
      planResult.value = normalizePluginPlanResponse(response.data)
      modal.msgSuccess(response.data?.message || t('plugins:batchPluginOperationCompleted'))
      getList()
    })
    .catch((error) => {
      if (isUserCancel(error)) {
        return
      }
      batchResult.value = normalizePluginBatchResponse(buildErrorBatchResult(error, operation))
    })
    .finally(() => {
      planLoading.value = false
    })
}

/** 打开插件操作审计 */
function handleOperationLog() {
  resetOperationLogSearchState()
  resetOperationLogRetentionState()
  operationLogOpen.value = true
  loadOperationLogRetentionPolicy()
  getOperationLogList()
}

/** 搜索插件操作审计 */
function handleOperationLogQuery() {
  operationLogQueryParams.value.pageNum = 1
  getOperationLogList()
}

/** 重置插件操作审计查询 */
function resetOperationLogQuery() {
  resetOperationLogSearchState()
  handleOperationLogQuery()
}

function resetOperationLogSearchState() {
  operationLogDateRange.value = []
  operationLogQueryParams.value.pageNum = 1
  operationLogQueryParams.value.pluginId = undefined
  operationLogQueryParams.value.operation = undefined
  operationLogQueryParams.value.status = undefined
}

function resetOperationLogRetentionState() {
  operationLogRetentionLoading.value = false
  operationLogRetentionResult.value = undefined
  operationLogRetentionForm.retentionDays = operationLogRetentionDefaultDays.value
}

function buildOperationLogQueryParams() {
  return addDateRange(
    { ...operationLogQueryParams.value },
    Array.isArray(operationLogDateRange.value) ? operationLogDateRange.value : []
  )
}

function loadOperationLogRetentionPolicy() {
  getConfigKey(OPERATION_LOG_RETENTION_CONFIG_KEY)
    .then((response) => {
      const retentionDays = Number(response.msg)
      if (Number.isInteger(retentionDays) && retentionDays >= 0) {
        operationLogRetentionDefaultDays.value = retentionDays
        operationLogRetentionForm.retentionDays = retentionDays
      }
    })
    .catch(() => {})
}

/** 查询插件操作审计列表 */
function getOperationLogList() {
  operationLogLoading.value = true
  listPluginOperationLog(buildOperationLogQueryParams())
    .then((response) => {
      operationLogList.value = response.rows
      operationLogTotal.value = response.total
    })
    .catch((error) => {
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      operationLogLoading.value = false
    })
}

/** 打开插件操作审计详情 */
function handleOperationLogDetail(row: Partial<PluginOperationLogDetail>) {
  if (row.operationId == null) return
  getPluginOperationLog(row.operationId)
    .then((response) => {
      operationLogDetail.value = normalizePluginOperationLogDetail(response.data || {})
      operationLogDetailOpen.value = true
    })
    .catch((error) => {
      modal.msgError(getErrorMessage(error))
    })
}

/** 导出插件操作审计 */
function handleOperationLogExport() {
  operationLogExportLoading.value = true
  download(
    'system/plugin/operation-log/export',
    {
      ...buildOperationLogQueryParams(),
      exportLimit: 5000,
    },
    `${t('common:exportFiles.pluginOperations')}_${new Date().getTime()}.xlsx`
  ).finally(() => {
    operationLogExportLoading.value = false
  })
}

/** 预览插件操作审计保留策略 */
function handleOperationLogRetentionPreview() {
  operationLogRetentionLoading.value = true
  retainPluginOperationLog({
    retentionDays: operationLogRetentionForm.retentionDays,
    dryRun: true,
  })
    .then((response) => {
      operationLogRetentionResult.value = response.data
    })
    .catch((error) => {
      modal.msgError(getErrorMessage(error))
    })
    .finally(() => {
      operationLogRetentionLoading.value = false
    })
}

/** 清理插件操作审计历史 */
function handleOperationLogRetentionClean() {
  modal
    .confirm(buildOperationLogRetentionConfirmMessage())
    .then(function () {
      operationLogRetentionLoading.value = true
      return retainPluginOperationLog({
        retentionDays: operationLogRetentionForm.retentionDays,
        dryRun: false,
      })
    })
    .then((response) => {
      operationLogRetentionResult.value = response.data
      modal.msgSuccess(t('plugins:pluginAuditLogsDeleted'))
      getOperationLogList()
    })
    .catch((error) => {
      if (!isUserCancel(error)) {
        modal.msgError(getErrorMessage(error))
      }
    })
    .finally(() => {
      operationLogRetentionLoading.value = false
    })
}

function buildOperationLogRetentionConfirmMessage() {
  if (Number(operationLogRetentionForm.retentionDays) === 0) {
    return t('plugins:deleteAllPluginOperationAuditLogsRecordedBeforeNow')
  }

  return '确认清理超过"' + operationLogRetentionForm.retentionDays + '"天的插件操作审计日志吗?'
}

/** 安装插件预演 */
function handleInstallDryRun(row: Plugin) {
  actionLoading.value = true
  installPlugin(row.pluginId, true)
    .then((response) => {
      showActionResult(t('plugins:pluginInstallationDryRun'), response.data, {
        type: 'install',
        get label() {
          return t('plugins:install')
        },
        pluginId: row.pluginId,
        pluginName: row.pluginName,
      })
    })
    .catch((error) => {
      showActionResult(
        t('plugins:pluginInstallationDryRunFailed'),
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation: 'install',
        })
      )
    })
    .finally(() => {
      actionLoading.value = false
    })
}

/** 升级插件预演 */
function handleUpgradeDryRun(row: Plugin) {
  actionLoading.value = true
  upgradePlugin(row.pluginId, true)
    .then((response) => {
      showActionResult(t('plugins:pluginUpgradeDryRun'), response.data, {
        type: 'upgrade',
        get label() {
          return t('plugins:upgrade')
        },
        pluginId: row.pluginId,
        pluginName: row.pluginName,
      })
    })
    .catch((error) => {
      showActionResult(
        t('plugins:pluginUpgradeDryRunFailed'),
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation: 'upgrade',
        })
      )
    })
    .finally(() => {
      actionLoading.value = false
    })
}

/** 安全卸载插件预演 */
function handleUninstallDryRun(row: Plugin) {
  actionLoading.value = true
  uninstallPlugin(row.pluginId, true)
    .then((response) => {
      showActionResult(t('plugins:pluginRemovalDryRun'), response.data, {
        type: 'uninstall',
        get label() {
          return t('plugins:uninstall')
        },
        pluginId: row.pluginId,
        pluginName: row.pluginName,
      })
    })
    .catch((error) => {
      showActionResult(
        t('plugins:pluginRemovalDryRunFailed'),
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation: 'uninstall',
        })
      )
    })
    .finally(() => {
      actionLoading.value = false
    })
}

/** 物理清理孤儿插件元数据预演 */
function handlePurgeDryRun(row: Plugin) {
  actionLoading.value = true
  purgePlugin(row.pluginId, true)
    .then((response) => {
      showActionResult(t('plugins:orphanedPluginCleanupDryRun'), response.data, {
        type: 'purge',
        get label() {
          return t('plugins:cleanUpOrphanedMetadata')
        },
        pluginId: row.pluginId,
        pluginName: row.pluginName,
      })
    })
    .catch((error) => {
      showActionResult(
        t('plugins:orphanedPluginCleanupDryRunFailed'),
        buildErrorActionResult(error, {
          pluginId: row.pluginId,
          operation: 'purge',
        })
      )
    })
    .finally(() => {
      actionLoading.value = false
    })
}

/** 执行预演后的插件操作 */
function handleExecutePendingAction() {
  const action = pendingAction.value
  if (!action) return
  modal
    .confirm('确认要执行"' + action.pluginName + '"插件' + action.label + '吗?')
    .then(function () {
      actionLoading.value = true
      const requestMap = {
        install: installPlugin,
        upgrade: upgradePlugin,
        uninstall: uninstallPlugin,
        purge: purgePlugin,
      }
      const request = requestMap[action.type]
      return request(action.pluginId, false)
    })
    .then((response) => {
      showActionResult('插件' + action.label + '结果', response.data)
      modal.msgSuccess('插件' + action.label + '完成')
      getList()
    })
    .catch((error) => {
      if (isUserCancel(error)) {
        return
      }
      showActionResult(
        '插件' + action.label + '失败',
        buildErrorActionResult(error, {
          pluginId: action.pluginId,
          operation: action.type,
        })
      )
    })
    .finally(() => {
      actionLoading.value = false
    })
}

/** 展示插件操作结果 */
function showActionResult(title: string, result: PluginActionPayload, nextAction?: PendingAction) {
  actionTitle.value = title
  actionResult.value = normalizeActionResult(result)
  pendingAction.value = canExecuteActionResult(actionResult.value) ? nextAction : undefined
  actionOpen.value = true
}

/** 从详情进入异常插件的重新安装修复流程 */
function handleRepairFromDetail() {
  const plugin = detail.value
  if (!plugin) return
  detailOpen.value = false
  handleInstallDryRun(plugin)
}

function getStatusLabel(status: string | null | undefined) {
  const option = pluginStatusOptions.find((item) => item.value === status)
  return option ? option.label : status || '-'
}

function getStatusTagType(status: string | null | undefined) {
  const option = pluginStatusOptions.find((item) => item.value === status)
  return option ? option.tagType : 'info'
}

function canInstall(row: Plugin) {
  return (
    !isOrphanPlugin(row) &&
    row?.source !== 'artifact' &&
    (!row.installedVersion || row.status === 'discovered' || row.status === 'error')
  )
}

function canUpgrade(row: Plugin) {
  return !isOrphanPlugin(row) && row?.source !== 'artifact' && row.status === 'pending_upgrade'
}

function canUninstall(row: Plugin) {
  return (
    !isOrphanPlugin(row) &&
    row?.source !== 'artifact' &&
    Boolean(row.installedVersion) &&
    row.enabled === '0'
  )
}

function isOrphanPlugin(row: Plugin) {
  return row?.source === 'orphan'
}

function canExecuteActionResult(result: ActionResult) {
  return (
    !result.error &&
    !isCapabilityOperationBlocked(result.capability, result.operation) &&
    result.dryRun &&
    result.structureOk !== false &&
    result.menuConflictOk !== false
  )
}

function isOperationBlocked(row: Plugin, operation: string | undefined) {
  return row?.source === 'artifact' || isCapabilityOperationBlocked(row?.capability, operation)
}

function isCapabilityOperationBlocked(
  capability: PluginCapability | null | undefined,
  operation: string | undefined
) {
  return Boolean(operation && capability?.blockedOperations?.includes(operation))
}

function getCapabilityReason(capability: PluginCapability | null | undefined) {
  return (
    capability?.primaryReason ||
    capability?.warnings?.[0] ||
    t('plugins:thisEnvironmentDoesNotPermitThisPluginOperation')
  )
}

function getDependencyPolicyReason(policy: PluginDependencyPolicy | null | undefined) {
  const messages = [
    ...(Array.isArray(policy?.reasons) ? policy.reasons : []),
    ...(Array.isArray(policy?.requirements) ? policy.requirements : []),
  ]
  return messages[0] || t('plugins:theCurrentDependencyPolicyDoesNotPermitInstallation')
}

function getOperationTooltip(row: Plugin, operation: string, label: string) {
  return isOperationBlocked(row, operation) ? getCapabilityReason(row.capability) : label
}

function getDependencyTagType(row: PluginDependencyItem) {
  if (row.status === 'skipped') {
    return 'info'
  }
  return row.ok ? 'success' : 'danger'
}

function formatDependencyInstalled(row: PluginDependencyItem) {
  if (row.status === 'skipped') {
    return t('plugins:notApplicable')
  }
  return row.installed ? t('system:yes') : t('system:no')
}

function formatDependencyVersionSatisfied(row: PluginDependencyItem) {
  if (row.status === 'skipped') {
    return t('plugins:notApplicable')
  }
  return row.versionSatisfied ? t('system:yes') : t('system:no')
}

function normalizeActionResult(result: PluginActionPayload) {
  const normalized = normalizePluginActionResult(result)
  return {
    ...normalized,
    error: typeof normalized.error === 'string' ? { message: normalized.error } : normalized.error,
  }
}

function buildErrorActionResult(
  error: unknown,
  context: Pick<PluginActionPayload, 'pluginId' | 'operation'> = {}
) {
  const message = getErrorMessage(error)
  const payload = isAxiosError<{ data?: PluginActionPayload }>(error)
    ? (error.response?.data.data ?? {})
    : {}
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
      message:
        typeof payload.error === 'string' ? payload.error : payload.error?.message || message,
      suggestion:
        migrationRecovery?.suggestion ||
        t('plugins:runPluginChecksAndResolveDirectoryDependencyMenuAndPermission'),
      raw: serializeError(error),
    },
    message,
  }
}

function buildErrorBatchResult(
  error: unknown,
  operation: PluginBatchOperation
): PluginBatchPayload {
  const message = getErrorMessage(error)
  const executablePluginIds = planResult.value.executablePluginIds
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
        get suggestion() {
          return t('plugins:reviewAuditDetailsOrBackendLogsThenTryAgain')
        },
      },
    ],
  }
}

function getErrorMessage(error: unknown) {
  if (typeof error === 'string') return error
  if (error instanceof Error && error.message) return error.message
  if (
    typeof error === 'object' &&
    error !== null &&
    'msg' in error &&
    typeof error.msg === 'string'
  ) {
    return error.msg
  }
  return (
    (isAxiosError<Partial<ApiResponse>>(error) ? error.response?.data.msg : undefined) ||
    t('plugins:pluginOperationFailed')
  )
}

function serializeError(error: unknown) {
  if (typeof error === 'string') return { message: error }
  if (!(error instanceof Error)) return {}
  return {
    message: error.message,
    name: error.name,
    ...(isAxiosError<unknown>(error)
      ? { status: error.response?.status, data: error.response?.data }
      : {}),
  }
}

function isUserCancel(error: unknown) {
  return (
    error === 'cancel' ||
    error === 'close' ||
    (error instanceof Error && error.message === 'cancel')
  )
}

function formatBoolean(value: unknown) {
  if (value === undefined || value === null) {
    return '-'
  }
  return value ? t('plugins:passed') : t('monitor:error')
}

function formatPlanDependencies(dependencies: readonly unknown[] | undefined | null) {
  return Array.isArray(dependencies) && dependencies.length ? dependencies.join(', ') : '-'
}

function formatPluginIdsForDisplay(pluginIds: readonly string[] | null | undefined) {
  const ids = Array.isArray(pluginIds) ? pluginIds.filter(Boolean) : []
  if (!ids.length) {
    return '-'
  }
  const visibleIds = ids.slice(0, 8).join(', ')
  return ids.length > 8 ? visibleIds + ' 等 ' + ids.length + ' 个插件' : visibleIds
}

function formatConfigDefaultValue(item: Partial<PluginConfigItem>) {
  const value = item.default
  if (item.secret && value !== undefined && value !== null && value !== '') {
    return '******'
  }
  if (value === undefined || value === null || value === '') {
    return '-'
  }
  if (typeof value === 'object') {
    return JSON.stringify(value)
  }
  return String(value)
}

function formatConfigConstraint(item: Partial<PluginConfigItem>) {
  const constraints = []
  if (item.min !== undefined && item.min !== null) {
    constraints.push('最小值 ' + item.min)
  }
  if (item.max !== undefined && item.max !== null) {
    constraints.push('最大值 ' + item.max)
  }
  if (item.pattern) {
    constraints.push('正则 ' + item.pattern)
  }
  if (Array.isArray(item.options) && item.options.length) {
    constraints.push('选项 ' + item.options.map(formatConfigOption).join(', '))
  }
  return constraints.length ? constraints.join('; ') : '-'
}

function formatConfigOption(option: PluginConfigOption) {
  if (!option || typeof option !== 'object') {
    return String(option)
  }
  const value = option.value === undefined || option.value === null ? '' : String(option.value)
  return option.label ? option.label + '(' + value + ')' : value
}

function formatPluginOperation(operation: string | null | undefined) {
  return getPlanOperationLabel(operation, plugin_operation_type.value)
}

function getOperationLogStatusLabel(status: string | null | undefined) {
  const option = operationLogStatusOptions.find((item) => item.value === status)

  return option ? option.label : status || '-'
}

function getOperationLogStatusTagType(status: string | null | undefined) {
  const option = operationLogStatusOptions.find((item) => item.value === status)

  return option ? option.tagType : 'info'
}

function formatRetentionMessage(result: PluginOperationLogRetentionResult) {
  const actionText = result.dryRun ? t('components:preview') : t('files:deletePermanently')
  const cutoffTime = formatPluginTime(result.cutoffTime)
  return (
    actionText +
    '完成：保留 ' +
    result.retentionDays +
    ' 天，截止 ' +
    cutoffTime +
    '，匹配 ' +
    result.matchedCount +
    ' 条，已删除 ' +
    result.deletedCount +
    ' 条'
  )
}

function formatActionPlanState(action: PluginActionItem) {
  if (action.ok === true) {
    return t('plugins:passed')
  }
  if (action.ok === false) {
    return t('monitor:error')
  }
  if (action.hook) {
    return action.hook
  }
  if (action.targetEnabled !== undefined) {
    return action.targetEnabled ? t('plugins:targetEnabled') : t('plugins:targetDisabled')
  }
  if (action.targetStatus !== undefined) {
    return action.targetStatus === '0' ? t('plugins:targetHealthy') : t('plugins:targetDisabled')
  }
  return '-'
}

function formatJson(value: unknown) {
  return JSON.stringify(value || {}, null, 2)
}

getList()
</script>

<style scoped>
.mb16 {
  margin-bottom: 16px;
}

.mr12 {
  margin-right: 12px;
}

.plugin-selection-tag {
  height: 32px;
  line-height: 30px;
}

.plugin-switch-tooltip-target {
  display: inline-flex;
  align-items: center;
}

.plugin-action-buttons {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.plugin-action-buttons :deep(.el-button) {
  margin-left: 0;
}

.plugin-query-form :deep(.el-input),
.plugin-query-form :deep(.el-select) {
  width: 220px;
}

.plugin-audit-drawer {
  display: flex;
  min-height: 100%;
  flex-direction: column;
}

.plugin-audit-search {
  padding: 12px 12px 4px;
  margin-bottom: 12px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 4px;
}

.plugin-audit-search {
  background: var(--el-bg-color);
}

.plugin-audit-maintenance {
  margin-bottom: 12px;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-light);
  border-radius: 4px;
}

.plugin-audit-maintenance :deep(.el-collapse-item__header) {
  height: 40px;
  padding: 0 12px;
  background: transparent;
  border-bottom-color: transparent;
}

.plugin-audit-maintenance :deep(.el-collapse-item__wrap) {
  background: transparent;
  border-bottom: 0;
}

.plugin-audit-maintenance :deep(.el-collapse-item__content) {
  padding: 0 12px 12px;
}

.plugin-audit-maintenance-title {
  margin-right: 8px;
  color: var(--el-text-color-regular);
  font-weight: 600;
}

.plugin-log-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.plugin-log-toolbar :deep(.el-form-item) {
  margin-bottom: 10px;
}

.plugin-audit-date-range :deep(.el-date-editor) {
  width: 220px;
}

.plugin-audit-table {
  flex: 1;
  min-height: 0;
}

.plugin-audit-table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.plugin-audit-table-actions {
  flex: 1;
}

.drawer-footer {
  margin-top: 16px;
  text-align: right;
}

@media (max-width: 768px) {
  .plugin-audit-table-toolbar {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }
}
</style>
