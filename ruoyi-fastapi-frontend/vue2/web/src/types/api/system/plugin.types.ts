import type { DateRangeQuery, IsoTimestamp, JsonObject, JsonValue, PageQuery } from '../contracts'
import type {
  PluginActionPayload,
  PluginCapability,
  PluginConfigItem,
  PluginOperationSummary,
} from './plugin.operations'

export interface PluginMetricSeries {
  pluginId: string
  version: string
  digest: string | null
  generation: string | null
  operation: string
  started: number
  active: number
  succeeded: number
  rejected: number
  failed: number
  cancelled: number
  timedOut: number
  durationSumMs: number
  durationMaxMs: number
  latencyBuckets: number[]
  lastErrorType: string | null
  lastErrorRequestId: string | null
  lastErrorAt: number | null
  completed: number
  failureRatePercent: number
  averageDurationMs: number
  p95UpperBoundMs: number
}

export interface PluginConfigObservation {
  pluginId: string
  version: string
  digest: string | null
  generation: string | null
  active: boolean
  startupRevision: string
  lastReadRevision: string | null
  lastReadAt: number | null
}

interface PluginReportScope {
  scope: 'reporting_workers' | 'current_worker' | 'unavailable'
  currentWorkerId?: string | null
  clusterAvailable?: boolean | null
  sampleIntervalSeconds?: number | null
  sampleTtlSeconds?: number | null
  invalidSnapshots?: number | null
  staleSnapshots?: number | null
  workerLimitReached?: boolean | null
}

export type PluginRuntimeReport =
  | {
      ok: true
      supported: false
      scope: 'unavailable'
      series: []
      workers: []
    }
  | (PluginReportScope & {
      ok: true
      supported: true
      observedWorkers: number
      latencyScope: 'complete_request_or_job'
      series: PluginMetricSeries[]
      workers: {
        workerId: string
        collectedAt: number
        droppedSeries: number
        configurations: PluginConfigObservation[]
        series: PluginMetricSeries[]
      }[]
    })

export interface PluginConfigStatus extends PluginReportScope {
  ok: true
  pluginId: string
  desiredRevision: string
  activationMode: 'startup_snapshot'
  state: 'restart_required' | 'observed_match' | 'unobserved'
  observedWorkers: number
  matchedWorkers: number
  pendingWorkers: number
  unknownWorkers: number
  workers: (PluginConfigObservation & {
    workerId: string
    collectedAt: number
    matchesDesired: boolean
  })[]
}

export interface PluginConfigUpdate {
  values?: Record<string, JsonValue>
}

export interface PluginMigrationRecovery {
  migrationPath: string
  note?: string | null
}

export interface Plugin {
  pluginId: string
  pluginName?: string | null
  version?: string | null
  installedVersion?: string | null
  enabled?: PluginEnabled | null
  status?: string | null
  source?: string | null
  backendPath?: string | null
  frontendPath?: string | null
  lastError?: string | null
  description?: string | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
  capability?: PluginCapability | null
  metadata?: PluginMetadata | null
  backend?: PluginBackend | null
  frontend?: PluginFrontend | null
  permissions?: JsonObject[] | null
  config?: PluginConfigItem[] | null
  dependencies?: PluginDependencies | null
  pluginDependencies?: JsonObject[] | null
  release?: PluginReleaseState | null
}

interface PluginMetadata {
  category?: string | null
  tags?: string[] | null
  author?: string | null
  license?: string | null
}

interface PluginBackend {
  autoScanRouters?: boolean | null
  module?: string | null
  jobs?: JsonObject[] | null
  migrations?: string[] | null
  seeds?: string[] | null
}

interface PluginFrontend {
  pluginId?: string | null
  basePath?: string | null
  viewsPath?: string | null
  apiPath?: string | null
  delivery?: { type?: string | null } | null
  menus?: JsonObject[] | null
}

interface PluginDependencies {
  python?: string[] | null
  npm?: string[] | null
  npmDev?: string[] | null
}

export interface PluginReleaseState {
  status?: string
  prepareStatus?: string
  verificationError?: string | null
  lastError?: string | null
  disabledWorkers?: number
  healthyWorkers?: number
  liveWorkers?: number
  expectedWorkers?: number
  mismatchWorkers?: number
  staleWorkers?: number
  missingWorkers?: number
  failedWorkers?: number
  restartRequired?: boolean
  generation?: string | null
  preparedDigest?: string | null
  targetDigest?: string | null
  targetVersion?: string | null
}

export type PluginEnabled = '0' | '1'

export interface PluginOperationLogDetail {
  operationId?: number | null
  operation: string
  pluginIds?: string[]
  dryRun?: boolean
  continueOnError?: boolean
  status: string
  summary?: PluginOperationSummary
  result?: PluginActionPayload
  createTime?: IsoTimestamp | null
  remark?: string | null
}

export type PluginOperationLogPageQuery = PluginOperationLogQuery & PageQuery

export interface PluginOperationLogQuery extends DateRangeQuery {
  pluginId?: string | null
  operation?: string | null
  status?: string | null
}

export interface PluginOperationLogRetention {
  retentionDays?: number
  dryRun?: boolean
}

export interface PluginOperationLogRetentionResult {
  retentionDays: number
  cutoffTime: IsoTimestamp
  matchedCount: number
  deletedCount: number
  dryRun: boolean
}

export type PluginPageQuery = PluginQuery & PageQuery

export interface PluginQuery {
  pluginId?: string | null
  pluginName?: string | null
  enabled?: PluginEnabled | null
  status?: string | null
  source?: string | null
}
