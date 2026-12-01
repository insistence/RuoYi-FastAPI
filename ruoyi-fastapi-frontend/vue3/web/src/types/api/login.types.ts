import type { JsonObject, JsonValue } from './contracts'

export interface CaptchaChallenge {
  captchaEnabled: boolean
  registerEnabled: boolean
  img: string
  uuid: string
}

export interface CrudResponse {
  is_success: boolean
  message: string
  result?: JsonValue | null
  msg_key?: string | null
  msg_params?: JsonObject | null
  domain?: string
  count?: number | null
  plural_key?: string | null
}

export interface LoginResult {
  token: string
}

export interface UserRegister {
  username: string
  password: string
  confirmPassword: string
  code?: string | null
  uuid?: string | null
}
