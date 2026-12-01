export interface CaptchaChallenge {
  captchaEnabled: boolean
  registerEnabled: boolean
  img: string
  uuid: string
}

export interface CrudResponse {
  is_success: boolean
  message: string
}

export interface LoginCredentials {
  username: string
  password: string
  code?: string
  uuid?: string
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
