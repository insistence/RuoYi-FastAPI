import type { IsoTimestamp, PageQuery } from '../contracts'
import type { ClientUriType, ResponseType } from './oauthTypes.types'

export interface ClientCreate {
  clientName: string
  clientType: 'public' | 'confidential'
  tokenEndpointAuthMethod: 'none' | 'client_secret_basic'
  grantTypes?: string[]
  responseTypes?: ResponseType[]
  requirePkce?: boolean
  requireConsent?: boolean
  trustedClient?: boolean
  scopeCodes?: string[]
  allowedRoleKeys?: string[]
  preAuthorizedScopeCodes?: string[]
  resourceIds?: string[]
  redirectUris?: string[]
  postLogoutRedirectUris?: string[]
  backchannelLogoutUris?: string[]
  corsOrigins?: string[]
  accessTokenTtlSeconds?: number | null
  refreshTokenIdleSeconds?: number | null
  refreshTokenAbsoluteSeconds?: number | null
  logoUri?: string | null
  policyUri?: string | null
  tosUri?: string | null
  remark?: string | null
}

export interface ClientPageQuery extends PageQuery {
  clientName?: string | null
  clientType?: 'public' | 'confidential' | null
  status?: '0' | '1' | null
}

export interface ClientSecretResponse {
  clientId: string
  secretId: string
  clientSecret: string
  secretHint: string
  notBefore: IsoTimestamp
  expiresAt?: IsoTimestamp | null
}

export interface ClientStatus {
  clientId: string
  status: '0' | '1'
}

export interface ClientUpdate extends ClientCreate {
  clientId: string
}

export interface ClientUri {
  uriType: ClientUriType
  uri: string
  isDefault?: boolean
  status?: '0' | '1'
}

export interface ClientView extends ClientCreate {
  clientId: string
  status?: '0' | '1'
  policyVersion?: number
  createTime?: IsoTimestamp | null
  updateTime?: IsoTimestamp | null
}

export interface SecretRotation {
  notBefore?: IsoTimestamp | null
  expiresAt?: IsoTimestamp | null
  retirementSeconds?: number | null
}
