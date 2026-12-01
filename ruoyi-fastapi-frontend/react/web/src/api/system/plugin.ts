import request from '@/utils/request'
import type { DataResponse, EntityId, PageResponse } from '@/types/api/contracts'
import type {
  Plugin,
  PluginConfigStatus,
  PluginConfigUpdate,
  PluginMigrationRecovery,
  PluginOperationLogDetail,
  PluginOperationLogPageQuery,
  PluginOperationLogRetention,
  PluginOperationLogRetentionResult,
  PluginPageQuery,
  PluginRuntimeReport,
} from '@/types/api/system/plugin.types'
import type {
  PluginActionPayload,
  PluginConfigPayload,
  PluginDiagnosticPayload,
  PluginDependencyPayload,
  PluginPlanPayload,
  PluginBatchPayload,
  PluginMigrationPayload,
  PluginBatchOperation,
} from '@/types/api/system/plugin.operations'

// 查询实际加载插件的累计运行指标
export function getPluginRuntimeMetrics(pluginId?: string, signal?: AbortSignal) {
  return request<DataResponse<PluginRuntimeReport>>({
    url: '/system/plugin/runtime/metrics',
    method: 'get',
    params: { pluginId },
    signal,
    skipErrorMessage: true,
  })
}

// 查询插件列表
export function listPlugin(query: PluginPageQuery) {
  return request<PageResponse<Plugin>>({
    url: '/system/plugin/list',
    method: 'get',
    params: query,
  })
}

// 查询插件详细
export function getPlugin(pluginId: string) {
  return request<DataResponse<Plugin>>({
    url: '/system/plugin/' + pluginId,
    method: 'get',
  })
}

// 启用插件
export function enablePlugin(pluginId: string) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/enable',
    method: 'put',
  })
}

// 停用插件
export function disablePlugin(pluginId: string) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/disable',
    method: 'put',
  })
}

// 检查插件
export function checkPlugin(pluginId: string) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/check',
    method: 'get',
  })
}

// 执行插件健康检查
export function healthPlugin(pluginId: string) {
  return request<DataResponse<PluginDiagnosticPayload>>({
    url: '/system/plugin/' + pluginId + '/health',
    method: 'get',
  })
}

// 生成插件诊断包
export function diagnosePlugin(pluginId: string) {
  return request<DataResponse<PluginDiagnosticPayload>>({
    url: '/system/plugin/' + pluginId + '/diagnose',
    method: 'get',
  })
}

// 安装插件
export function installPlugin(pluginId: string, dryRun = false) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/install',
    method: 'post',
    params: { dryRun },
  })
}

// 升级插件
export function upgradePlugin(pluginId: string, dryRun = false) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/upgrade',
    method: 'post',
    params: { dryRun },
  })
}

// 安全卸载插件
export function uninstallPlugin(pluginId: string, dryRun = false) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/uninstall',
    method: 'post',
    params: { dryRun },
  })
}

// 物理清理插件平台元数据
export function purgePlugin(pluginId: string, dryRun = false) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/purge',
    method: 'post',
    params: { dryRun },
  })
}

// 查询插件配置
export function getPluginConfig(pluginId: string) {
  return request<DataResponse<PluginConfigPayload>>({
    url: '/system/plugin/' + pluginId + '/config',
    method: 'get',
  })
}

// 查询插件 migration 历史
export function listPluginMigrations(
  pluginId: string,
  status?: 'running' | 'success' | 'failed' | 'unknown' | null
) {
  return request<DataResponse<PluginMigrationPayload>>({
    url: '/system/plugin/' + pluginId + '/migrations',
    method: 'get',
    params: { status },
  })
}

// 人工标记插件 migration 成功
export function markPluginMigrationSuccess(pluginId: string, data: PluginMigrationRecovery) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/migrations/mark-success',
    method: 'post',
    data,
  })
}

// 人工标记插件 migration 失败
export function markPluginMigrationFailed(pluginId: string, data: PluginMigrationRecovery) {
  return request<DataResponse<PluginActionPayload>>({
    url: '/system/plugin/' + pluginId + '/migrations/mark-failed',
    method: 'post',
    data,
  })
}

// 更新插件配置
export function updatePluginConfig(pluginId: string, data: PluginConfigUpdate) {
  return request<DataResponse<PluginConfigPayload>>({
    url: '/system/plugin/' + pluginId + '/config',
    method: 'put',
    data,
  })
}

// 查询配置保存版本与已观测进程的启动快照。
export function getPluginConfigStatus(pluginId: string, signal?: AbortSignal) {
  return request<DataResponse<PluginConfigStatus>>({
    url: '/system/plugin/' + pluginId + '/config/status',
    method: 'get',
    signal,
    skipErrorMessage: true,
  })
}

// 检查插件依赖
export function checkPluginDependencies(pluginId: string) {
  return request<DataResponse<PluginDependencyPayload>>({
    url: '/system/plugin/' + pluginId + '/dependencies',
    method: 'get',
  })
}

// 生成插件批量操作拓扑计划
export function planPlugins(operation: PluginBatchOperation, pluginIds: readonly string[] = []) {
  return request<DataResponse<PluginPlanPayload>>({
    url: '/system/plugin/plan',
    method: 'get',
    params: {
      operation,
      pluginIds,
    },
  })
}

// 批量执行插件操作
export function batchPlugins(
  operation: PluginBatchOperation,
  pluginIds: readonly string[] = [],
  dryRun = true,
  continueOnError = false
) {
  return request<DataResponse<PluginBatchPayload>>({
    url: '/system/plugin/batch',
    method: 'post',
    data: {
      operation,
      pluginIds,
      dryRun,
      continueOnError,
    },
  })
}

// 查询插件操作审计日志列表
export function listPluginOperationLog(query: PluginOperationLogPageQuery) {
  return request<PageResponse<PluginOperationLogDetail>>({
    url: '/system/plugin/operation-log/list',
    method: 'get',
    params: query,
  })
}

// 查询插件操作审计日志详情
export function getPluginOperationLog(operationId: EntityId) {
  return request<DataResponse<PluginOperationLogDetail>>({
    url: '/system/plugin/operation-log/' + operationId,
    method: 'get',
  })
}

// 执行插件操作审计日志保留策略
export function retainPluginOperationLog(params: PluginOperationLogRetention) {
  return request<DataResponse<PluginOperationLogRetentionResult>>({
    url: '/system/plugin/operation-log/retention',
    method: 'delete',
    params,
  })
}

// 生成插件依赖安装计划
export function installPluginDependencies(pluginId: string, dryRun = true) {
  return request<DataResponse<PluginDependencyPayload>>({
    url: '/system/plugin/' + pluginId + '/dependencies/install',
    method: 'post',
    params: { dryRun },
  })
}
