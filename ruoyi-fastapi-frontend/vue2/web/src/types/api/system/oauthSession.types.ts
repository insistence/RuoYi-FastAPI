import type { EntityId, IsoTimestamp, PageQuery } from '../contracts'
import type {
  AccessStatus,
  AuditResult,
  AuditRiskLevel,
  AuthorizationStatus,
  Jwk,
} from './oauthTypes.types'

export interface OidcReadiness {
  enabled: boolean
  ready: boolean
  readinessReason: string
  readinessCheckedAt: IsoTimestamp
}

export interface AccessPolicy {
  userId: number
  userName: string
  clientId: string
  clientName: string
  accessStatus: AccessStatus
  reason?: string | null
  updateBy?: string | null
  updateTime: IsoTimestamp
}

export interface AccessPolicyPageQuery extends PageQuery {
  userId?: EntityId | null
  clientId?: string | null
  accessStatus?: AccessStatus | null
}

export interface OAuthAudit {
  auditId: number
  eventType: string
  result: AuditResult
  riskLevel?: AuditRiskLevel
  traceId?: string | null
  clientId?: string | null
  resourceId?: string | null
  userId?: number | null
  subjectId?: string | null
  sid?: string | null
  ipAddress?: string | null
  failureCode?: string | null
  createTime: IsoTimestamp
}

export interface OAuthAuditQuery extends PageQuery {
  eventType?: string | null
  clientId?: string | null
  userId?: EntityId | null
  result?: AuditResult | null
  riskLevel?: AuditRiskLevel | null
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
}

export interface GrantAccess extends SessionRevoke {
  blocked: boolean
}

export interface Grant {
  grantId: string
  userId?: number | null
  subjectId?: string | null
  clientId: string
  clientName?: string | null
  grantedScopes?: string[]
  grantedResources?: string[]
  rememberedScopes?: string[]
  rememberedResources?: string[]
  accessStatus?: AccessStatus
  accessReason?: string | null
  status?: AuthorizationStatus
  clientPolicyVersion?: number | null
  consentedAt?: IsoTimestamp | null
  lastUsedAt?: IsoTimestamp | null
  expiresAt?: IsoTimestamp | null
  revokeReason?: string | null
}

export interface GrantPageQuery extends PageQuery {
  userId?: EntityId | null
  clientId?: string | null
  status?: AuthorizationStatus | null
  accessStatus?: AccessStatus | null
}

export interface OidcKeyRotate {
  alg?: 'RS256'
  kid: string
  publishAt: IsoTimestamp
  activateAt?: IsoTimestamp | null
  remark?: string | null
}

export interface OidcKeyView {
  kid: string
  keyUse?: 'sig'
  alg?: 'RS256'
  publicJwk: Jwk
  status: 'pending' | 'active' | 'retiring' | 'retired' | 'compromised'
  publishAt: IsoTimestamp
  signingStartAt?: IsoTimestamp | null
  signingStopAt?: IsoTimestamp | null
  removeFromJwksAt?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface SessionPageQuery extends PageQuery {
  userId?: EntityId | null
  ipAddress?: string | null
  status?: AuthorizationStatus | null
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
}

export interface SessionRevoke {
  reason: string
}

export interface SsoSession {
  sid: string
  userId?: number | null
  subjectId?: string | null
  authVersion?: number | null
  authTime?: IsoTimestamp | null
  lastSeenAt?: IsoTimestamp | null
  idleExpiresAt?: IsoTimestamp | null
  absoluteExpiresAt?: IsoTimestamp | null
  acr?: string | null
  amr?: string[]
  rememberMe?: boolean
  ipAddress?: string | null
  status?: AuthorizationStatus
  revokedAt?: IsoTimestamp | null
  revokeReason?: string | null
  createTime?: IsoTimestamp | null
  clientIds?: string[]
}
