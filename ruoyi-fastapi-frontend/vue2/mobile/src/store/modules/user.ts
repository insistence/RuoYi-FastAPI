import type { ActionContext, Module } from 'vuex'
import type { LoginCredentials } from '@/types/api/login.types'
import type { RootState, UserState } from '@/types/store/types'
import { i18n } from '@/i18n'
import { setBusinessTimezone, setUserTimezone } from '@/utils/time'
import config from '@/config'
import storage from '@/utils/storage'
import constant from '@/utils/constant'
import { isHttp } from '@/utils/validate'
import { login, logout, getInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import defAva from '@/static/images/profile.jpg'

type UserActionContext = ActionContext<UserState, RootState>

function savedString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function savedStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

const savedId = storage.get(constant.id)

const sessionChangedError = () =>
  Object.assign(new Error('User session changed'), { code: 'USER_SESSION_CHANGED' })

const user = {
  state: {
    token: getToken() ?? '',
    appTimezone: 'Asia/Shanghai',
    timeZone: 'auto',
    id: typeof savedId === 'number' ? savedId : savedString(savedId),
    name: savedString(storage.get(constant.name)),
    avatar: savedString(storage.get(constant.avatar)),
    roles: savedStrings(storage.get(constant.roles)),
    permissions: savedStrings(storage.get(constant.permissions)),
  },

  mutations: {
    SET_APP_TIMEZONE: (state: UserState, timezone: string) => {
      setBusinessTimezone(timezone)
      state.appTimezone = timezone
    },
    SET_TIMEZONE: (state: UserState, preference = 'auto') => {
      setUserTimezone(preference)
      state.timeZone = preference
      storage.set(constant.timezone, { appTimezone: state.appTimezone, timeZone: preference })
    },
    SET_TOKEN: (state: UserState, token: string) => {
      state.token = token
    },
    SET_ID: (state: UserState, id: string | number) => {
      state.id = id
      storage.set(constant.id, id)
    },
    SET_NAME: (state: UserState, name: string) => {
      state.name = name
      storage.set(constant.name, name)
    },
    SET_AVATAR: (state: UserState, avatar: string) => {
      state.avatar = avatar
      storage.set(constant.avatar, avatar)
    },
    SET_ROLES: (state: UserState, roles: string[]) => {
      state.roles = roles
      storage.set(constant.roles, roles)
    },
    SET_PERMISSIONS: (state: UserState, permissions: string[]) => {
      state.permissions = permissions
      storage.set(constant.permissions, permissions)
    },
  },

  actions: {
    ApplyTimezone({ commit }: UserActionContext, preference = 'auto') {
      commit('SET_TIMEZONE', preference)
    },
    // 登录
    async Login(
      { commit }: UserActionContext,
      { username, password, code, uuid }: LoginCredentials
    ) {
      const response = await login(username.trim(), password, code, uuid)
      setToken(response.token)
      commit('SET_TOKEN', response.token)
    },

    async GetInfo({ commit, state }: UserActionContext) {
      const requestedToken = getToken()
      const isCurrentSession = () =>
        requestedToken && requestedToken === getToken() && requestedToken === state.token
      try {
        const response = await getInfo()
        if (!isCurrentSession()) throw sessionChangedError()
        const profile = response.user
        i18n.setAccount(profile.userId, profile.locale, profile.localeRevision)
        commit('SET_APP_TIMEZONE', response.appTimezone)
        commit('SET_TIMEZONE', profile.timeZone)
        const image = profile.avatar || ''
        const avatar = isHttp(image) ? image : image ? config.baseUrl + image : defAva
        commit('SET_ROLES', response.roles?.length ? response.roles : ['ROLE_DEFAULT'])
        commit('SET_PERMISSIONS', response.permissions ?? [])
        commit('SET_ID', profile.userId ?? '')
        commit('SET_NAME', profile.userName ?? '')
        commit('SET_AVATAR', avatar)
        return response
      } catch (error) {
        throw isCurrentSession() ? error : sessionChangedError()
      }
    },

    async LogOut({ commit }: UserActionContext) {
      const requestedToken = getToken()
      try {
        await logout(requestedToken)
      } catch {
        // 远端异常由请求层提示，本地退出不依赖远端撤销结果。
      }
      if (getToken() !== requestedToken) return
      commit('SET_TOKEN', '')
      commit('SET_ID', '')
      commit('SET_NAME', '')
      commit('SET_AVATAR', '')
      commit('SET_TIMEZONE', 'auto')
      commit('SET_ROLES', [])
      commit('SET_PERMISSIONS', [])
      removeToken()
      i18n.setAccount(null)
      storage.clean()
    },
  },
} satisfies Module<UserState, RootState>

// 恢复已登录账号的偏好，避免冷启动首屏使用错误时区。
const savedTimezone = storage.get(constant.timezone)
if (user.state.token && savedTimezone) {
  if (
    typeof savedTimezone === 'object' &&
    'appTimezone' in savedTimezone &&
    typeof savedTimezone.appTimezone === 'string' &&
    'timeZone' in savedTimezone &&
    typeof savedTimezone.timeZone === 'string'
  ) {
    try {
      user.mutations.SET_APP_TIMEZONE(user.state, savedTimezone.appTimezone)
      user.mutations.SET_TIMEZONE(user.state, savedTimezone.timeZone)
    } catch {
      storage.remove(constant.timezone)
    }
  } else {
    storage.remove(constant.timezone)
  }
}

export default user
