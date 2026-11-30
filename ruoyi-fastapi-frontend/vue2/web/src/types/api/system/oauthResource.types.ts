import type { PageQuery } from '../contracts'
export interface ResourceCreate {
  resourceId: string
  resourceName: string
  audience: string
  tokenFormat?: 'jwt'
  signingAlg?: 'RS256'
  accessTokenTtlSeconds?: number | null
  introspectionClientId?: string | null
  allowedClaims?: string[]
  remark?: string | null
}

export interface ResourcePageQuery extends PageQuery {
  resourceName?: string | null
  status?: '0' | '1' | null
}

export interface ResourceStatus {
  resourceId: string
  status: '0' | '1'
}

export interface ResourceUpdate extends ResourceCreate {
  status?: '0' | '1'
}

export interface ResourceView extends ResourceCreate {
  status?: '0' | '1'
}

export interface Scope {
  scopeCode: string
  scopeName: string
  scopeType: 'identity' | 'resource'
  resourceId?: string | null
  claims?: string[]
  consentRequired?: boolean
  sensitive?: boolean
  status?: '0' | '1'
  remark?: string | null
}

export interface ScopePageQuery extends PageQuery {
  scopeName?: string | null
  scopeType?: 'identity' | 'resource' | null
  status?: '0' | '1' | null
}

export interface ScopeStatus {
  scopeCode: string
  status: '0' | '1'
}
