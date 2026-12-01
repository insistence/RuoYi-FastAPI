import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

export interface BatchSaveFileAcl {
  fileIds: string
  entries?: FileAclItem[]
}

export interface DisposeExpiredFile {
  reason: string
}

export interface ExtendFileRetention {
  expireTime: IsoTimestamp
  reason: string
}

export interface FileAccessLog {
  auditId?: number | null
  fileId: string
  action:
    | 'upload'
    | 'download'
    | 'acl_update'
    | 'transfer'
    | 'delete'
    | 'restore'
    | 'purge'
    | 'reconcile'
    | 'retention_extend'
    | 'retention_dispose'
  actorUserId?: number | null
  actorName?: string | null
  result: 'allowed' | 'denied' | 'completed' | 'failed'
  requestId?: string | null
  traceId?: string | null
  ipAddress?: string | null
  userAgent?: string | null
  bytesSent?: number
  errorMessage?: string | null
  operationDetail?: string | null
  accessTime?: IsoTimestamp | null
}

export type FileAccessLogPageQuery = FileAccessLogQuery & PageQuery

export interface FileAccessLogQuery extends DateRangeQuery {
  action?:
    | 'upload'
    | 'download'
    | 'acl_update'
    | 'transfer'
    | 'delete'
    | 'restore'
    | 'purge'
    | 'reconcile'
    | 'retention_extend'
    | 'retention_dispose'
    | null
  result?: 'allowed' | 'denied' | 'completed' | 'failed' | null
  actorName?: string | null
}

export interface FileAclItem {
  subjectType: 'user' | 'role' | 'dept'
  subjectId: number
  effect: 'allow' | 'deny'
  includeChildren?: boolean
  expireTime?: IsoTimestamp | null
}

export interface FileAclList {
  aclVersion: number
  builtinPermissions?: FileAclBuiltinPermission[]
  entries?: FileAcl[]
}

export interface FileAclBuiltinPermission {
  source: 'admin' | 'owner' | 'uploader'
  subjectId?: number | null
  subjectName: string
  permission?: 'download'
  enabled: boolean
  denyOverridable: boolean
  description: string
}

export interface FileAcl {
  aclId?: number | null
  fileId: string
  subjectType: 'user' | 'role' | 'dept'
  subjectId: number
  subjectName?: string | null
  permission?: 'download'
  effect: 'allow' | 'deny'
  includeChildren?: boolean
  expireTime?: IsoTimestamp | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
}

export interface FileAclSubjectOption {
  subjectId: number
  subjectName: string
  deptId?: number | null
}

export interface FileInfoDisplay extends FileInfo {
  ownerName?: string | null
  deptName?: string | null
  aclNearestExpireTime?: IsoTimestamp | null
  aclEntryCount?: number
  referenceCount?: number
  storageStatus?: 'normal' | 'missing' | 'quarantined' | 'invalid'
}

export interface FileInfo {
  fileId: string
  originalName: string
  storedName: string
  storageKey: string
  storageType?: string
  accessType: 'public' | 'private'
  uploadUserId?: number | null
  uploaderAccessEnabled?: '0' | '1'
  ownerUserId?: number | null
  deptId?: number | null
  aclVersion?: number
  businessType?: string | null
  businessId?: string | null
  extension: string
  contentType?: string | null
  fileSize?: number
  fileHash: string
  status?: 'active' | 'deleted' | 'purging'
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  expireTime?: IsoTimestamp | null
  deletedTime?: IsoTimestamp | null
  delFlag?: '0' | '1'
}

export type FileInfoPageQuery = FileInfoQuery & PageQuery

export interface FileInfoQuery extends DateRangeQuery {
  originalName?: string | null
  accessType?: 'public' | 'private' | null
  status?: 'active' | 'deleted' | 'purging' | null
  createBy?: string | null
  ownerName?: string | null
  deptId?: number | null
  expirationStatus?: 'permanent' | 'valid' | 'expiring' | 'expired' | null
}

export interface FileReconcileHandle {
  action: FileReconcileAction
  reason: string
  originalName?: string | null
}

export type FileReconcileAction =
  | 'ignore'
  | 'reopen'
  | 'restore_source'
  | 'move_to_trash'
  | 'move_to_expected_root'
  | 'quarantine_file'
  | 'restore_quarantine'
  | 'delete_quarantine'
  | 'accept_current'
  | 'register_orphan'

export interface FileReconcileIssue {
  issueId: number
  issueKey: string
  lastRunId: string
  issueType:
    | 'invalid_metadata'
    | 'missing_file'
    | 'unexpected_trash'
    | 'unexpected_source'
    | 'duplicate_file'
    | 'wrong_storage_root'
    | 'size_mismatch'
    | 'hash_mismatch'
    | 'orphan_file'
    | 'unsafe_entry'
  severity: 'critical' | 'warning' | 'info'
  fileId?: string | null
  originalName?: string | null
  storageType?: string | null
  accessType?: string | null
  expectedRoot?: string | null
  expectedKey?: string | null
  actualRoot?: string | null
  actualKey?: string | null
  expectedSize?: number | null
  actualSize?: number | null
  expectedHash?: string | null
  actualHash?: string | null
  status: 'open' | 'ignored' | 'quarantined' | 'resolved'
  detail?: string | null
  occurrenceCount?: number
  firstSeenTime: IsoTimestamp
  lastSeenTime: IsoTimestamp
  handleAction?: string | null
  handleReason?: string | null
  handledBy?: string | null
  handledTime?: IsoTimestamp | null
  quarantineKey?: string | null
  availableActions?: FileReconcileAction[]
}

export interface FileReconcileIssuePageQuery extends PageQuery {
  issueType?: string | null
  severity?: 'critical' | 'warning' | 'info' | null
  status?: 'open' | 'ignored' | 'quarantined' | 'resolved' | null
  keyword?: string | null
}

export interface FileReconcileRun {
  runId: string
  triggerType: 'manual' | 'scheduled'
  status: 'running' | 'completed' | 'failed'
  checkHash?: boolean
  scannedFileCount?: number
  scannedStorageCount?: number
  issueCount?: number
  newIssueCount?: number
  resolvedIssueCount?: number
  startedBy?: string | null
  startedTime: IsoTimestamp
  finishedTime?: IsoTimestamp | null
  errorMessage?: string | null
}

export interface FileReconcileRunPageQuery extends PageQuery {
  status?: 'running' | 'completed' | 'failed' | null
  triggerType?: 'manual' | 'scheduled' | null
}

export interface FileReconcileStart {
  checkHash?: boolean
}

export interface FileReconcileStats {
  openCount?: number
  criticalCount?: number
  warningCount?: number
  ignoredCount?: number
  quarantinedCount?: number
  latestRun?: FileReconcileRun | null
}

export interface FileReference {
  referenceId?: number | null
  fileId: string
  businessType: string
  businessId: string
  businessName?: string | null
  retentionExpireTime?: IsoTimestamp | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  legacy?: boolean
}

export interface FileRetentionNotice {
  noticeId: number
  fileId: string
  originalName: string
  ownerName?: string | null
  deptName?: string | null
  noticeType: 'expiring' | 'expired'
  expireTime: IsoTimestamp
  status: '0' | '1'
  createTime: IsoTimestamp
  readBy?: string | null
  readTime?: IsoTimestamp | null
  referenceCount?: number
  canDispose?: boolean
}

export type FileRetentionNoticePageQuery = FileRetentionNoticeQuery & PageQuery

export interface FileRetentionNoticeQuery {
  originalName?: string | null
  noticeType?: 'expiring' | 'expired' | null
  status?: '0' | '1' | null
}

export interface FileRetentionPolicy {
  businessType: string
  retentionDays: number
  status?: '0' | '1'
  remark?: string | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
}

export interface FileRetentionScan {
  expiringCount?: number
  expiredCount?: number
}

export interface FileStats {
  totalCount?: number
  totalSize?: number
  publicSize?: number
  privateSize?: number
  activeCount?: number
  deletedCount?: number
  expiredCount?: number
  retentionExpiringCount?: number
  aclExpiringCount?: number
}

export interface SaveFileAcl {
  aclVersion: number
  entries?: FileAclItem[]
}

export interface TransferFile {
  ownerUserId: number
  deptId: number
  retainUploaderAccess?: boolean
  reason: string
}
