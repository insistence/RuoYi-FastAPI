import { i18n } from '@/i18n'
import { create } from 'zustand'
import config from '@/config'
import storage from '@/utils/storage'
import constant from '@/utils/constant'
import { getInfo, login, logout } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { setBusinessTimezone, setUserTimezone } from '@/utils/time'
import defaultAvatar from '@/assets/images/profile.jpg'

import type { FlatResponse } from '@/types/api/contracts'
import type { LoginCredentials } from '@/types/api/login.types'
import type { CurrentUser } from '@/types/api/system/user.types'

interface SavedTimezone {
  appTimezone: string
  timeZone: string
}

interface UserState extends SavedTimezone {
  token: string
  id: string | number
  name: string
  avatar: string
  roles: string[]
  permissions: string[]
  restoreStorage: () => void
  applyTimezone: (timeZone?: string) => void
  SET_AVATAR: (avatar: string) => void
  login: (values: LoginCredentials) => Promise<void>
  getInfo: () => Promise<FlatResponse<CurrentUser>>
  clear: () => void
  logOut: () => Promise<void>
}

const sessionChangedError = () =>
  Object.assign(new Error('User session changed'), { code: 'USER_SESSION_CHANGED' })

export function avatarUrl(value?: string | null) {
  return value ? (/^https?:\/\//i.test(value) ? value : config.baseUrl + value) : defaultAvatar
}
function readTimezone(): SavedTimezone | undefined {
  const saved = storage.get(constant.timezone)
  if (!saved) return
  if (
    typeof saved === 'object' &&
    'appTimezone' in saved &&
    typeof saved.appTimezone === 'string' &&
    'timeZone' in saved &&
    typeof saved.timeZone === 'string'
  ) {
    try {
      setBusinessTimezone(saved.appTimezone)
      setUserTimezone(saved.timeZone)
      return { appTimezone: saved.appTimezone, timeZone: saved.timeZone }
    } catch {
      // 当前设备可能不支持历史会话保存的时区。
    }
  }
  storage.remove(constant.timezone)
}

function storedStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

function readAccount() {
  const id = storage.get(constant.id)
  const name = storage.get(constant.name)
  const avatar = storage.get(constant.avatar)
  return {
    token: getToken(),
    id: typeof id === 'number' || typeof id === 'string' ? id : '',
    name: typeof name === 'string' ? name : '',
    avatar: typeof avatar === 'string' && avatar ? avatar : defaultAvatar,
    roles: storedStrings(storage.get(constant.roles)),
    permissions: storedStrings(storage.get(constant.permissions)),
  }
}

export const useUserStore = create<UserState>((set, get) => ({
  ...readAccount(),
  ...((getToken() && readTimezone()) || { appTimezone: 'Asia/Shanghai', timeZone: 'auto' }),
  restoreStorage() {
    set({ ...readAccount(), ...readTimezone() })
  },
  applyTimezone(timeZone = 'auto') {
    setUserTimezone(timeZone)
    set({ timeZone })
    storage.set(constant.timezone, {
      appTimezone: get().appTimezone,
      timeZone,
    })
  },
  SET_AVATAR(avatar) {
    storage.set(constant.avatar, avatar)
    set({ avatar })
  },
  async login(values) {
    const result = await login(values.username.trim(), values.password, values.code, values.uuid)
    setToken(result.token)
    set({ token: result.token })
  },
  async getInfo() {
    const requestedToken = getToken()
    const isCurrentSession = () =>
      requestedToken && requestedToken === getToken() && requestedToken === get().token
    const result = await getInfo().catch((error) => {
      throw isCurrentSession() ? error : sessionChangedError()
    })
    if (!isCurrentSession()) throw sessionChangedError()
    const user = result.user
    i18n.setAccount(user?.userId, user?.locale, user?.localeRevision)
    setBusinessTimezone(result.appTimezone)
    set({ appTimezone: result.appTimezone })
    get().applyTimezone(user.timeZone || 'auto')
    const data = {
      id: user.userId,
      name: user.userName,
      avatar: avatarUrl(user.avatar),
      roles: result.roles?.length ? result.roles : ['ROLE_DEFAULT'],
      permissions: result.permissions || [],
    }
    for (const key of ['id', 'name', 'avatar', 'roles', 'permissions'] as const) {
      storage.set(constant[key], data[key])
    }
    set(data)
    return result
  },
  clear() {
    removeToken()
    i18n.setAccount(null)
    storage.clean()
    setUserTimezone('auto')
    set({
      token: '',
      id: '',
      name: '',
      avatar: defaultAvatar,
      roles: [],
      permissions: [],
      timeZone: 'auto',
    })
  },
  // 退出系统：远端撤销失败也必须清理本地会话，保证可以重新登录。
  async logOut() {
    try {
      await logout()
    } catch {
      // 远端异常由请求层提示，本地退出不依赖远端撤销结果。
    } finally {
      get().clear()
    }
  },
}))
