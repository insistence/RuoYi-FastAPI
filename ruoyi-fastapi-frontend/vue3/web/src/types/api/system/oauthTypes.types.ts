export type AccessStatus = 'allowed' | 'blocked'

export type AuditResult = 'success' | 'failure'

export type AuditRiskLevel = 'normal' | 'medium' | 'high' | 'critical'

export type ClientUriType = 'redirect' | 'post_logout' | 'backchannel_logout' | 'cors_origin'

export type AuthorizationStatus = 'active' | 'revoked' | 'expired'

export type InteractionAction = 'login' | 'consent' | 'redirect' | 'changePassword'

export interface Jwk {
  kty?: 'RSA'
  use?: 'sig'
  kid: string
  alg?: SigningAlgorithm
  n: string
  e: string
}

export type ResponseType = 'code'

export type SigningAlgorithm = 'RS256'
