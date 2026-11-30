import { isAxiosError } from 'axios'
import type { ApiResponse, DataResponse } from '@/types/api/contracts'
import type {
  PluginActionItem,
  PluginActionPayload,
  PluginCapability,
  PluginConfigItem,
  PluginConfigOption,
  PluginDependencyItem,
  PluginDependencyPolicy,
} from '@/types/api/system/plugin.operations'
import type { Plugin, PluginOperationLogRetentionResult } from '@/types/api/system/plugin.types'
import { t } from '../../../i18n/index.ts'
import {
  canInstall,
  canUpgrade,
  canUninstall,
  isOrphanPlugin,
  canExecuteActionResult,
  isOperationBlocked,
  isCapabilityOperationBlocked,
} from '@/utils/pluginCapabilities'
export {
  canInstall,
  canUpgrade,
  canUninstall,
  isOrphanPlugin,
  canExecuteActionResult,
  isOperationBlocked,
  isCapabilityOperationBlocked,
}
import { parseTime } from '@/utils/ruoyi'
import { getPlanOperationLabel, normalizePluginActionResult } from '@/utils/pluginPlanFormatter'
const INVALID_PLUGIN_TIME_VALUES = new Set(['', '-', '0', '0-0-0 0:0:0', '0000-00-00 00:00:00'])
export function formatPluginTime(value?: string | number | null) {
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

export const pluginStatusOptions = [
  {
    get label() {
      return t('pluginAdmin:shared.discovered')
    },
    value: 'discovered',
    tagType: 'info',
  },
  {
    get label() {
      return t('pluginAdmin:shared.installed')
    },
    value: 'installed',
    tagType: 'success',
  },
  {
    get label() {
      return t('pluginAdmin:shared.upgradeAvailable')
    },
    value: 'pending_upgrade',
    tagType: 'warning',
  },
  {
    get label() {
      return t('common:exception')
    },
    value: 'error',
    tagType: 'danger',
  },
]

export const operationLogStatusOptions = [
  {
    get label() {
      return t('common:success')
    },
    value: 'success',
    tagType: 'success',
  },
  {
    get label() {
      return t('common:failed')
    },
    value: 'failed',
    tagType: 'danger',
  },
  {
    get label() {
      return t('pluginAdmin:shared.blocked')
    },
    value: 'blocked',
    tagType: 'warning',
  },
  {
    get label() {
      return t('pluginAdmin:shared.dryRun')
    },
    value: 'dry_run',
    tagType: 'info',
  },
]

export function getStatusLabel(status?: string | null) {
  const option = pluginStatusOptions.find((item) => item.value === status)
  return option ? option.label : status || '-'
}

export function getStatusTagType(status?: string | null) {
  const option = pluginStatusOptions.find((item) => item.value === status)
  return option ? option.tagType : 'info'
}

export function getCapabilityReason(capability?: PluginCapability | null) {
  return (
    capability?.primaryReason ||
    capability?.warnings?.[0] ||
    t('pluginAdmin:shared.thisEnvironmentDoesNotPermitThisPluginOperation')
  )
}

export function getDependencyPolicyReason(policy?: PluginDependencyPolicy | null) {
  const messages = [
    ...(Array.isArray(policy?.reasons) ? policy.reasons : []),
    ...(Array.isArray(policy?.requirements) ? policy.requirements : []),
  ]
  return messages[0] || t('pluginAdmin:shared.theCurrentDependencyPolicyDoesNotPermitInstallation')
}

export function getOperationTooltip(row: Plugin, operation: string, label: string) {
  return isOperationBlocked(row, operation) ? getCapabilityReason(row.capability) : label
}

export function getDependencyTagType(row: PluginDependencyItem) {
  if (row.status === 'skipped') {
    return 'info'
  }
  return row.ok ? 'success' : 'danger'
}

export function formatDependencyInstalled(row: PluginDependencyItem) {
  if (row.status === 'skipped') {
    return t('pluginAdmin:shared.notApplicable')
  }
  return row.installed ? t('common:yes') : t('common:no')
}

export function formatDependencyVersionSatisfied(row: PluginDependencyItem) {
  if (row.status === 'skipped') {
    return t('pluginAdmin:shared.notApplicable')
  }
  return row.versionSatisfied ? t('common:yes') : t('common:no')
}

export function normalizeActionResult(result?: PluginActionPayload | null) {
  return normalizePluginActionResult(result)
}

export function buildErrorActionResult(
  error: unknown,
  context: Pick<PluginActionPayload, 'pluginId' | 'operation'> = {}
) {
  const message = getErrorMessage(error)
  const payload = isAxiosError<Partial<DataResponse<PluginActionPayload>>>(error)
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
        t('pluginAdmin:shared.runPluginChecksAndResolveDirectoryDependencyMenuAnd'),
      raw: serializeError(error),
    },
    message,
  }
}

export function buildErrorBatchResult(
  error: unknown,
  operation: string,
  executablePluginIds: string[] = []
) {
  const message = getErrorMessage(error)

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
        suggestion: t('pluginAdmin:shared.reviewAuditDetailsOrBackendLogsThenTryAgain'),
      },
    ],
  }
}

export function getErrorMessage(error: unknown) {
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
    t('pluginAdmin:shared.pluginOperationFailed')
  )
}

export function serializeError(error: unknown) {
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

export function isUserCancel(error: unknown) {
  return (
    error === 'cancel' ||
    error === 'close' ||
    (error instanceof Error && error.message === 'cancel')
  )
}

export function formatBoolean(value: unknown) {
  if (value === undefined || value === null) {
    return '-'
  }
  return value ? t('pluginAdmin:shared.passed') : t('common:exception')
}

export function formatPlanDependencies(dependencies?: readonly string[] | null) {
  return Array.isArray(dependencies) && dependencies.length ? dependencies.join(', ') : '-'
}

export function formatPluginIdsForDisplay(pluginIds?: readonly string[] | null) {
  const ids = Array.isArray(pluginIds) ? pluginIds.filter(Boolean) : []
  if (!ids.length) {
    return '-'
  }
  const visibleIds = ids.slice(0, 8).join(', ')
  return ids.length > 8
    ? t('pluginAdmin:summary.pluginList', { ids: visibleIds, count: ids.length })
    : visibleIds
}

export function formatConfigDefaultValue(item: PluginConfigItem) {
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

export function formatConfigConstraint(item: PluginConfigItem) {
  const constraints = []
  if (item.min !== undefined && item.min !== null) {
    constraints.push(t('pluginAdmin:constraint.minimum', { value: item.min }))
  }
  if (item.max !== undefined && item.max !== null) {
    constraints.push(t('pluginAdmin:constraint.maximum', { value: item.max }))
  }
  if (item.pattern) {
    constraints.push(t('pluginAdmin:constraint.pattern', { value: item.pattern }))
  }
  if (Array.isArray(item.options) && item.options.length) {
    constraints.push(
      t('pluginAdmin:constraint.options', {
        value: item.options.map(formatConfigOption).join(', '),
      })
    )
  }
  return constraints.length ? constraints.join('; ') : '-'
}

export function formatConfigOption(option: PluginConfigOption | string | number | boolean | null) {
  if (!option || typeof option !== 'object') {
    return String(option)
  }
  const value = option.value === undefined || option.value === null ? '' : String(option.value)
  return option.label ? option.label + '(' + value + ')' : value
}

export function formatPluginOperation(
  operation?: string | null,
  dictionary: readonly { value: string; label: string }[] = []
) {
  return getPlanOperationLabel(operation, dictionary)
}

export function getOperationLogStatusLabel(status?: string | null) {
  const option = operationLogStatusOptions.find((item) => item.value === status)

  return option ? option.label : status || '-'
}

export function getOperationLogStatusTagType(status?: string | null) {
  const option = operationLogStatusOptions.find((item) => item.value === status)

  return option ? option.tagType : 'info'
}

export function formatRetentionMessage(result: PluginOperationLogRetentionResult) {
  const actionText = result.dryRun ? t('common:preview') : t('monitor:deletePermanently')
  const cutoffTime = formatPluginTime(result.cutoffTime)
  return t('pluginAdmin:summary.retention', {
    action: actionText,
    days: result.retentionDays,
    cutoff: cutoffTime,
    matched: result.matchedCount,
    deleted: result.deletedCount,
  })
}

export function formatActionPlanState(action: PluginActionItem) {
  if (action.ok === true) {
    return t('pluginAdmin:shared.passed')
  }
  if (action.ok === false) {
    return t('common:exception')
  }
  if (action.hook) {
    return action.hook
  }
  if (action.targetEnabled !== undefined) {
    return action.targetEnabled
      ? t('pluginAdmin:shared.targetEnabled')
      : t('pluginAdmin:shared.targetDisabled')
  }
  if (action.targetStatus !== undefined) {
    return action.targetStatus === '0'
      ? t('pluginAdmin:shared.targetHealthy')
      : t('pluginAdmin:shared.targetDisabled')
  }
  return '-'
}

export function formatJson(value: unknown) {
  return JSON.stringify(value || {}, null, 2)
}
