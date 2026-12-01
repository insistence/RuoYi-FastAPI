import type { IsoTimestamp, JsonObject, JsonValue } from '../contracts'

export type PluginBatchOperation = 'install' | 'enable' | 'upgrade'

export interface PluginCapability {
  blockedOperations?: string[]
  warnings?: string[]
  primaryReason?: string | null
}

interface PluginResult {
  ok?: boolean
  message?: string
  pluginId?: string
  operation?: string
  capability?: PluginCapability | null
  dryRun?: boolean
}

export interface PluginPlanBlocker {
  pluginId: string
  dependencyId?: string | null
  status?: string | null
  message?: string | null
}

export interface PluginPlanItem {
  pluginId: string
  name?: string
  version?: string
  operation?: string
  order?: number
  requested?: boolean
  dependencies?: string[]
  installedVersion?: string | null
  enabled?: string | null
  status?: string | null
  ready?: boolean
  blockers?: PluginPlanBlocker[]
}

export interface PluginPlan {
  operation?: string
  ok?: boolean
  requestedPluginIds?: string[]
  orderedPluginIds?: string[]
  items?: PluginPlanItem[]
  blockers?: PluginPlanBlocker[]
  blockerCount?: number
}

export interface PluginPlanPayload extends PluginResult {
  plan?: PluginPlan | null
  capabilityBlockers?: PluginPlanBlocker[]
  databaseAvailable?: boolean
  databaseError?: string | null
}

export interface PluginExecutedAction extends PluginResult {
  status?: string | null
  suggestion?: string | null
  result?: PluginActionPayload | null
}

export interface PluginConfigChange {
  key: string
  label?: string | null
  before?: JsonValue
  after?: JsonValue
  secret?: boolean
}

export interface PluginOperationSummary {
  total?: number
  succeeded?: number
  failed?: number
  skipped?: number
  changedKeys?: string[]
  changes?: PluginConfigChange[]
}

export interface PluginBatchPayload extends PluginPlanPayload {
  continueOnError?: boolean
  executed?: PluginExecutedAction[]
  failed?: PluginExecutedAction | null
  summary?: PluginOperationSummary
}

export interface PluginValidationItem {
  level?: string | null
  category?: string | null
  kind?: string | null
  name?: string | null
  status?: string | null
  value?: string | null
  requirement?: string | null
  path?: string | null
  pluginId?: string | null
  perms?: string | null
  message?: string | null
  suggestion?: string | null
  reason?: string | null
  ok?: boolean | null
}

export interface PluginDependencyItem extends PluginValidationItem {
  installed?: boolean | null
  versionSatisfied?: boolean | null
  installedVersion?: string | null
  declaredVersion?: string | null
  requiredVersion?: string | null
}

export interface PluginCheck extends PluginResult {
  manifestOk?: boolean | null
  dependencyOk?: boolean | null
  pluginDependencyOk?: boolean | null
  structureOk?: boolean | null
  menuConflictOk?: boolean | null
  dependencies?: PluginDependencyItem[] | null
  missingDependencies?: string[] | null
  unsatisfiedDependencies?: string[] | null
  manifestIssues?: PluginValidationItem[] | null
  manifestWarnings?: PluginValidationItem[] | null
  pluginDependencyErrors?: PluginValidationItem[] | null
  structureErrors?: PluginValidationItem[] | null
  menuConflicts?: PluginValidationItem[] | null
}

export interface PluginActionItem {
  name?: string | null
  label?: string | null
  enabled?: boolean | null
  count?: number | null
  ok?: boolean | null
  hook?: string | null
  targetEnabled?: boolean | null
  targetStatus?: string | null
}

export interface PluginMigrationEntry {
  pluginId?: string | null
  migrationPath?: string | null
  migrationChecksum?: string | null
  version?: string | null
  statementCount?: number
  status?: 'running' | 'success' | 'failed' | 'unknown' | null
  errorMessage?: string | null
  attemptCount?: number
  startedTime?: IsoTimestamp | null
  finishedTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
  updateTime?: IsoTimestamp | null
  executeTime?: IsoTimestamp | null
}

export interface PluginMigrationRecoveryDetail {
  migrationPath?: string | null
  version?: string | null
  status?: string | null
  suggestion?: string | null
}

export interface PluginOperationError {
  message?: string
  suggestion?: string
  step?: string
  failedStep?: string
  raw?: unknown
}

export interface PluginActionPayload extends PluginCheck, PluginBatchPayload {
  checks?: PluginCheck[]
  actions?: PluginActionItem[]
  migrationRecovery?: PluginMigrationRecoveryDetail | null
  failedStep?: string | null
  needsUpgrade?: boolean | null
  error?: PluginOperationError | string | null
  suggestion?: string | null
}

export interface PluginConfigOption {
  label?: string | null
  value: JsonValue
}

export interface PluginConfigItem {
  key: string
  label?: string | null
  type?: string
  value?: JsonValue
  default?: JsonValue
  required?: boolean
  secret?: boolean
  group?: string
  order?: number
  placeholder?: string
  min?: number | null
  max?: number | null
  pattern?: string | null
  options?: PluginConfigOption[]
  description?: string | null
}

export interface PluginConfigPayload extends PluginResult {
  configs?: PluginConfigItem[]
}

export interface PluginDependencyPolicyItem {
  allowed?: boolean
  kind?: string
  requirement?: string
  lockedVersion?: string | null
  artifactPath?: string | null
  reasons?: string[]
  requirements?: string[]
  warnings?: string[]
}

export interface PluginDependencyPolicy extends PluginDependencyPolicyItem {
  mode?: string
  items?: PluginDependencyPolicyItem[]
}

export interface PluginDependencyPlanItem {
  kind: string
  requirement: string
  name: string
  command: string[]
  commandText: string
  workdir: string
  reason: string
  status: string
}

export interface PluginDependencyPayload extends PluginCheck {
  plan?: PluginDependencyPlanItem[]
  planCount?: number
  results?: JsonObject[] | null
  policy?: PluginDependencyPolicy | null
}

export interface PluginDiagnosticPayload extends PluginResult {
  health?: {
    pluginId: string
    ok: boolean
    status: string
    message: string
    checker: string | null
    durationMs: number
    details: JsonValue
    error: string | null
  } | null
  info?: JsonValue
  check?: PluginCheck
  menuPlan?: { menuCount?: number; items?: JsonObject[] }
  config?: { summary?: { total: number }; items?: JsonObject[] }
  audit?: { total?: number; items?: JsonObject[] }
}

export interface PluginMigrationPayload extends PluginResult {
  migrations?: PluginMigrationEntry[]
}
