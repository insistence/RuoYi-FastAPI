import type { InteractionAction } from './system/oauthTypes.types'

export interface InteractionCaptcha {
  captchaEnabled: boolean
  uuid?: string | null
  img?: string | null
}

export interface InteractionPasswordChange {
  oldPassword: string
  newPassword: string
  confirmPassword: string
}

export interface InteractionConsent {
  approved: boolean
  scopes?: string[]
  rememberConsent?: boolean
}

export interface InteractionLogin {
  userName: string
  password: string
  code?: string | null
  uuid?: string | null
  rememberMe?: boolean
}

export interface InteractionResult {
  nextAction: InteractionAction
  interactionId?: string | null
  redirectUrl?: string | null
  reason?: string | null
}

export interface InteractionView {
  interactionId: string
  client: InteractionClient
  requestedScopes?: RequestedScope[]
  nextAction: InteractionAction
  captchaEnabled?: boolean
  expiresIn: number
}

export interface InteractionClient {
  clientId: string
  clientName: string
  logoUri?: string | null
  policyUri?: string | null
  tosUri?: string | null
}

export interface RequestedScope {
  scope: string
  name: string
  description?: string | null
  sensitive?: boolean
  required?: boolean
}
