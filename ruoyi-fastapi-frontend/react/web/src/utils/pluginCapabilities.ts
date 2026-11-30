import type { Plugin } from '@/types/api/system/plugin.types'
import type { PluginCapability, PluginActionPayload } from '@/types/api/system/plugin.operations'
export function canInstall(row: Partial<Plugin>) {
  return (
    !isOrphanPlugin(row) &&
    row?.source !== 'artifact' &&
    (!row.installedVersion || row.status === 'discovered' || row.status === 'error')
  )
}

export function canUpgrade(row: Partial<Plugin>) {
  return !isOrphanPlugin(row) && row?.source !== 'artifact' && row.status === 'pending_upgrade'
}

export function canUninstall(row: Partial<Plugin>) {
  return (
    !isOrphanPlugin(row) &&
    row?.source !== 'artifact' &&
    row.installedVersion &&
    row.enabled === '0'
  )
}

export function isOrphanPlugin(row: Partial<Plugin>) {
  return row?.source === 'orphan'
}

export function canExecuteActionResult(result: PluginActionPayload) {
  return (
    !result.error &&
    !isCapabilityOperationBlocked(result.capability, result.operation) &&
    result.dryRun &&
    result.structureOk !== false &&
    result.menuConflictOk !== false
  )
}

export function isOperationBlocked(row: Partial<Plugin>, operation: string) {
  return row?.source === 'artifact' || isCapabilityOperationBlocked(row?.capability, operation)
}

export function isCapabilityOperationBlocked(
  capability: PluginCapability | null | undefined,
  operation?: string
) {
  return (
    Array.isArray(capability?.blockedOperations) &&
    typeof operation === 'string' &&
    capability.blockedOperations.includes(operation)
  )
}

export function canSelectForBatch(row: Partial<Plugin>) {
  return !isOrphanPlugin(row) && row?.source !== 'artifact'
}
