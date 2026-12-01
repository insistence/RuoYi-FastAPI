import { i18n } from '@/i18n'
import request from '@/utils/request'
import type { ApiResponse, DataResponse, FlatResponse } from '@/types/api/contracts'
import type {
  CaptchaChallenge,
  CrudResponse,
  LoginResult,
  UserRegister,
} from '@/types/api/login.types'
import type { CurrentUser } from '@/types/api/system/user.types'

export type { CaptchaChallenge, LoginResult } from '@/types/api/login.types'
export type { CurrentUser } from '@/types/api/system/user.types'

interface LoginCredentials {
  username: string
  password: string
  code?: string
  uuid?: string
  locale?: string
}

// 登录方法
export async function login(username: string, password: string, code?: string, uuid?: string) {
  const locale = i18n.loginPreference
  const data: LoginCredentials = {
    username,
    password,
    code,
    uuid,
  }
  if (locale) data.locale = locale
  const result = await request<FlatResponse<LoginResult>>({
    url: '/login',
    headers: {
      isToken: false,
      repeatSubmit: false,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    method: 'post',
    data: data,
  })
  if (result.token) i18n.confirmLoginPreference(locale)
  return result
}

// 注册方法
export function register(data: UserRegister) {
  return request<DataResponse<CrudResponse>>({
    url: '/register',
    headers: {
      isToken: false,
    },
    method: 'post',
    data: data,
  })
}

// 获取用户详细信息
export function getInfo() {
  return request<FlatResponse<CurrentUser>>({
    url: '/getInfo',
    method: 'get',
  })
}

// 解锁屏幕
export function unlockScreen(password: string) {
  return request<ApiResponse>({
    url: '/unlockscreen',
    method: 'post',
    data: { password },
  })
}

// 退出方法
export function logout() {
  return request<ApiResponse>({
    url: '/logout',
    method: 'post',
  })
}

// 获取验证码
export function getCodeImg() {
  return request<FlatResponse<CaptchaChallenge>>({
    url: '/captchaImage',
    headers: {
      isToken: false,
    },
    method: 'get',
    timeout: 20000,
  })
}
