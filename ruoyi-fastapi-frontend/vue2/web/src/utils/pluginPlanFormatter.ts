import type {
  PluginActionPayload,
  PluginBatchPayload,
  PluginCheck,
  PluginOperationSummary,
  PluginPlanPayload,
  PluginValidationItem,
} from '@/types/api/system/plugin.operations'
import type { PluginOperationLogDetail } from '@/types/api/system/plugin.types'
import { t } from '@/i18n/adapter'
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
    missing: t('pluginAdmin:plan.blocker.missing'),
    not_installed: t('pluginAdmin:plan.blocker.not_installed'),
    disabled: t('pluginAdmin:plan.blocker.disabled'),
    version_unsatisfied: t('pluginAdmin:plan.blocker.version_unsatisfied'),
    source_version_unsatisfied: t('pluginAdmin:plan.blocker.source_version_unsatisfied'),
    cycle: t('pluginAdmin:plan.blocker.cycle'),
    unknown_operation: t('pluginAdmin:plan.blocker.unknown_operation'),
  }

  return statusMap[status ?? ''] || status || '-'
}

export function getValidationLevelLabel(level?: string | null) {
  const levelMap: Record<string, string> = {
    error: t('system:messages.error'),
    warning: t('common:warning'),
    info: t('common:tip'),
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
    [t('pluginAdmin:dependencies'), result.dependencies || firstCheck.dependencies],
    [t('system:messages.manifestErrors'), result.manifestIssues || firstCheck.manifestIssues],
    [
      t('system:messages.manifestWarnings'),
      result.manifestWarnings || firstCheck.manifestWarnings,
      'warning',
    ],
    [
      t('pluginAdmin:dependencyTitle'),
      result.pluginDependencyErrors || firstCheck.pluginDependencyErrors,
    ],
    [t('common:structure'), result.structureErrors || firstCheck.structureErrors],
    [t('pluginAdmin:menuConflict'), result.menuConflicts || firstCheck.menuConflicts],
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
