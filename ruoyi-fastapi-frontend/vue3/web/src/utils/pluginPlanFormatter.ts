import type {
  PluginActionPayload,
  PluginBatchPayload,
  PluginCheck,
  PluginOperationSummary,
  PluginPlanPayload,
  PluginValidationItem,
} from '@/types/api/system/plugin.operations'
import type { PluginOperationLogDetail } from '@/types/api/system/plugin.types'
import { translateMessage } from '../i18n/message.ts'
export function normalizePluginPlanResponse(result?: PluginPlanPayload | null) {
  const payload = result || {}
  const plan = payload.plan || {}
  const items = Array.isArray(plan.items) ? plan.items : []
  const blockers = Array.isArray(plan.blockers) ? plan.blockers : []
  const capabilityBlockers = Array.isArray(payload.capabilityBlockers)
    ? payload.capabilityBlockers
    : []
  const requestedPluginIds = Array.isArray(plan.requestedPluginIds) ? plan.requestedPluginIds : []
  const orderedPluginIds = Array.isArray(plan.orderedPluginIds) ? plan.orderedPluginIds : []
  const requestedPluginIdSet = new Set(requestedPluginIds)
  const executablePluginIds = requestedPluginIds.length
    ? orderedPluginIds.filter((pluginId) => requestedPluginIdSet.has(pluginId))
    : orderedPluginIds

  return {
    ok: Boolean(payload.ok),
    message: payload.message || '',
    operation: payload.operation || plan.operation || '',
    requestedPluginIds,
    orderedPluginIds,
    executablePluginIds,
    items,
    blockers,
    capabilityBlockers,
    blockerCount:
      typeof plan.blockerCount === 'number' && Number.isInteger(plan.blockerCount)
        ? plan.blockerCount + capabilityBlockers.length
        : blockers.length + capabilityBlockers.length,
  }
}

export function normalizePluginBatchResponse(result?: PluginBatchPayload | null) {
  const payload = result || {}
  const planResult = normalizePluginPlanResponse(payload)
  const summary = payload.summary || {}

  return {
    ...planResult,
    dryRun: Boolean(payload.dryRun),
    continueOnError: Boolean(payload.continueOnError),
    executed: Array.isArray(payload.executed) ? payload.executed : [],
    failed: payload.failed || null,
    summary: {
      total:
        typeof summary.total === 'number' && Number.isInteger(summary.total) ? summary.total : 0,
      succeeded:
        typeof summary.succeeded === 'number' && Number.isInteger(summary.succeeded)
          ? summary.succeeded
          : 0,
      failed:
        typeof summary.failed === 'number' && Number.isInteger(summary.failed) ? summary.failed : 0,
      skipped:
        typeof summary.skipped === 'number' && Number.isInteger(summary.skipped)
          ? summary.skipped
          : 0,
    },
  }
}

export function getPlanOperationLabel(
  operation?: string | null,
  operationOptions: readonly { value: unknown; label: string }[] = []
) {
  if (!operation) {
    return '-'
  }

  const matched = operationOptions.find((item) => String(item.value) === String(operation))
  return matched?.label || operation
}

export function getPlanReadyTagType(ready?: boolean | null) {
  return ready ? 'success' : 'danger'
}

export function getPlanBlockerStatusLabel(status?: string | null) {
  const statusMap: Record<string, string> = {
    missing: translateMessage('plugins:missingDependencies', '依赖缺失'),
    not_installed: translateMessage('plugins:notInstalled', '未安装'),
    disabled: translateMessage('plugins:notEnabled', '未启用'),
    version_unsatisfied: translateMessage('plugins:versionRequirementNotMet', '版本不满足'),
    source_version_unsatisfied: translateMessage(
      'plugins:sourceVersionRequirementNotMet',
      '源码版本不满足'
    ),
    cycle: translateMessage('plugins:circularDependency', '循环依赖'),
    unknown_operation: translateMessage('plugins:unknownOperation', '未知操作'),
  }

  return statusMap[status ?? ''] || status || '-'
}

export function getValidationLevelLabel(level?: string | null) {
  const levelMap: Record<string, string> = {
    error: translateMessage('plugins:error', '错误'),
    warning: translateMessage('system:warning', '警告'),
    info: translateMessage('common:notice', '提示'),
  }

  return levelMap[level ?? ''] || level || '-'
}

export function getValidationLevelTagType(level?: string | null) {
  const typeMap: Record<string, 'danger' | 'warning' | 'info'> = {
    error: 'danger',
    warning: 'warning',
    info: 'info',
  }

  return typeMap[level ?? ''] || 'info'
}

export function normalizePluginActionResult(result?: PluginActionPayload | null) {
  const normalized = result || {}
  const firstCheck = Array.isArray(normalized.checks) ? normalized.checks[0] : undefined
  if (!firstCheck) {
    return {
      ...normalized,
      manifestIssues: Array.isArray(normalized.manifestIssues) ? normalized.manifestIssues : [],
      manifestWarnings: Array.isArray(normalized.manifestWarnings)
        ? normalized.manifestWarnings
        : [],
    }
  }

  return {
    ...normalized,
    pluginId: normalized.pluginId || firstCheck.pluginId,
    dependencyOk: firstCheck.dependencies
      ? !firstCheck.missingDependencies?.length && !firstCheck.unsatisfiedDependencies?.length
      : undefined,
    structureOk: !firstCheck.structureErrors?.length,
    menuConflictOk: !firstCheck.menuConflicts?.length,
    dependencies: firstCheck.dependencies || [],
    manifestIssues: firstCheck.manifestIssues || [],
    manifestWarnings: firstCheck.manifestWarnings || [],
    structureErrors: firstCheck.structureErrors || [],
    menuConflicts: firstCheck.menuConflicts || [],
  }
}

export function normalizePluginOperationLogDetail(
  detail?: Partial<PluginOperationLogDetail> | null
) {
  const payload = detail || {}
  const result = payload.result || {}
  const summary = payload.summary || result.summary || {}

  return {
    ...payload,
    result,
    summary,
    executed: Array.isArray(result.executed) ? result.executed : [],
    actionItems: Array.isArray(result.actions) ? result.actions : [],
    planItems: Array.isArray(result.plan?.items) ? result.plan.items : [],
    validationItems: buildOperationValidationItems(result),
    configChanges: buildOperationConfigChanges(result, summary),
    failedSuggestion: buildOperationFailedSuggestion(result),
  }
}

export function buildOperationValidationItems(result: PluginActionPayload | PluginCheck) {
  const firstCheck = 'checks' in result ? result.checks?.[0] || {} : {}
  const validationGroups: [string, PluginValidationItem[] | null | undefined, string?][] = [
    [
      translateMessage('components:dependencies', '依赖'),
      result.dependencies || firstCheck.dependencies,
    ],
    [
      translateMessage('plugins:manifestError', 'Manifest 错误'),
      result.manifestIssues || firstCheck.manifestIssues,
    ],
    [
      translateMessage('plugins:manifestWarning', 'Manifest 警告'),
      result.manifestWarnings || firstCheck.manifestWarnings,
      'warning',
    ],
    [
      translateMessage('components:pluginDependencies', '插件依赖'),
      result.pluginDependencyErrors || firstCheck.pluginDependencyErrors,
    ],
    [
      translateMessage('components:structure', '结构'),
      result.structureErrors || firstCheck.structureErrors,
    ],
    [
      translateMessage('components:menuConflicts', '菜单冲突'),
      result.menuConflicts || firstCheck.menuConflicts,
    ],
  ]

  return validationGroups.flatMap(([category, items, defaultLevel = 'error']) =>
    Array.isArray(items)
      ? items.map((item) => ({
          category,
          level: item.level || defaultLevel,
          kind: item.kind || item.name || item.status || '-',
          value: item.value || item.requirement || item.path || item.pluginId || item.perms || '-',
          message: item.message || item.suggestion || item.reason || '',
        }))
      : []
  )
}

function buildOperationConfigChanges(result: PluginActionPayload, summary: PluginOperationSummary) {
  if (Array.isArray(summary.changes)) {
    return summary.changes
  }
  if (Array.isArray(result.summary?.changes)) {
    return result.summary.changes
  }
  const changedKeys = Array.isArray(summary.changedKeys) ? summary.changedKeys : []

  return changedKeys.map((key) => ({
    key,
    label: key,
    before: '-',
    after: '-',
    secret: false,
  }))
}

function buildOperationFailedSuggestion(result: PluginActionPayload) {
  return (
    result.failed?.suggestion ||
    result.failed?.result?.message ||
    (typeof result.error === 'object' ? result.error?.suggestion : undefined) ||
    result.suggestion ||
    ''
  )
}
