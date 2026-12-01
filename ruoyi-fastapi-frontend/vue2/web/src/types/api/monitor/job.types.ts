import type { DateRangeQuery, EntityId, IsoTimestamp, JsonValue, PageQuery } from '../contracts'

export interface EditJob extends Job<number> {
  jobId: number
  type?: string | null
}

export interface JobExecution {
  executionId: string
  jobId: number
  jobName?: string | null
  source: 'manual' | 'cron'
  status:
    | 'pending'
    | 'submitted'
    | 'running'
    | 'success'
    | 'failed'
    | 'rejected'
    | 'missed'
    | 'cancelled'
    | 'unknown'
  message?: string | null
  requestedBy?: string | null
  createTime?: IsoTimestamp | null
  scheduledTime?: IsoTimestamp | null
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
  runDurationMs?: number | null
}

export interface JobExecutionQuery extends PageQuery {
  jobId?: number | null
  executionId?: string | null
  status?: string | null
  source?: 'manual' | 'cron' | null
}

export interface JobLog {
  jobLogId?: number | null
  jobId?: number | null
  executionId?: string | null
  jobName?: string | null
  jobGroup?: string | null
  jobStore?: string | null
  jobExecutor?: string | null
  invokeTarget?: string | null
  jobArgs?: JsonValue[] | null
  jobKwargs?: Record<string, JsonValue> | null
  jobTrigger?: string | null
  timeZone?: string | null
  jobMessage?: string | null
  status?: '0' | '1' | null
  exceptionInfo?: string | null
  scheduledTime?: IsoTimestamp | null
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
  runDurationMs?: number | null
  createTime?: IsoTimestamp | null
}

export type JobLogPageQuery = JobLogQuery & PageQuery

export interface JobLogQuery extends DateRangeQuery {
  jobId?: EntityId | null
  executionId?: string | null
  jobName?: string | null
  jobGroup?: string | null
  status?: '0' | '1' | null
}

export interface Job<Id = number | null> {
  jobId?: Id
  jobName?: string | null
  jobGroup?: string
  jobStore?: 'default' | 'sqlalchemy' | 'redis'
  jobExecutor?: 'default' | 'processpool'
  invokeTarget?: string | null
  jobArgs?: JsonValue[]
  jobKwargs?: Record<string, JsonValue>
  cronExpression?: string | null
  timeZone?: string
  misfireGraceTime?: number | null
  coalesce?: boolean
  maxInstances?: number
  status?: '0' | '1'
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
  cronNextTime?: IsoTimestamp | null
  nextRunTime?: IsoTimestamp | null
  scheduleObservedTime?: IsoTimestamp | null
  configVersion?: number | null
  appliedVersion?: number | null
  syncStatus?: 'pending' | 'applied' | 'failed' | null
  syncError?: string | null
  appliedTime?: IsoTimestamp | null
}

export interface JobMutationResult {
  saved: boolean
  syncStatus: 'pending' | 'applied' | 'failed'
  syncError?: string | null
  jobs: JobSync[]
}

export type JobPageQuery = JobQuery & PageQuery

export interface JobPreviewRequest {
  cronExpression: string
  timeZone?: string
  startTime?: IsoTimestamp | null
  count?: number
}

export interface JobPreviewResult {
  timeZone: string
  startTime: IsoTimestamp
  nextRunTimes: IsoTimestamp[]
}

export interface JobQuery extends DateRangeQuery {
  jobName?: string | null
  jobGroup?: string | null
  status?: '0' | '1' | null
}

export interface JobSync {
  jobId: number
  configVersion: number
  appliedVersion: number
  syncStatus: 'pending' | 'applied' | 'failed'
  syncError?: string | null
  deleted: boolean
  appliedTime?: IsoTimestamp | null
  nextRunTime?: IsoTimestamp | null
  scheduleObservedTime?: IsoTimestamp | null
  updateTime?: IsoTimestamp | null
}

export interface JobSyncQuery extends PageQuery {
  jobId?: number | null
  syncStatus?: 'pending' | 'applied' | 'failed' | null
}
