import { defineStore } from 'pinia'
import { ref } from 'vue'
import { i18n } from '@/i18n'
import config from '@/config'
import storage from '@/utils/storage'
import constant from '@/utils/constant'
import { isHttp, isEmpty } from '@/utils/validate'
import { getInfo, login, logout } from '@/api/login'
import type { LoginCredentials } from '@/types/api/login.types'
import { getToken, removeToken, setToken } from '@/utils/auth'
import { setBusinessTimezone, setUserTimezone } from '@/utils/time'
import useDictStore from '@/store/modules/dict'
import defAva from '@/static/images/profile.jpg'

const sessionChangedError = () =>
  Object.assign(new Error('User session changed'), { code: 'USER_SESSION_CHANGED' })

function savedString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function savedStrings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken() ?? '')
  const savedId = storage.get(constant.id)
  const id = ref<number | string>(typeof savedId === 'number' ? savedId : savedString(savedId))
  const name = ref(savedString(storage.get(constant.name)))
  const avatar = ref(savedString(storage.get(constant.avatar)))
  const roles = ref(savedStrings(storage.get(constant.roles)))
  const permissions = ref(savedStrings(storage.get(constant.permissions)))
  const appTimezone = ref('Asia/Shanghai')
  const timeZone = ref('auto')

  function applyTimezone(preference = 'auto') {
    setUserTimezone(preference)
    timeZone.value = preference
    storage.set(constant.timezone, { appTimezone: appTimezone.value, timeZone: preference })
  }

  // 恢复已登录账号的设置，避免首屏短暂显示为另一个时区。
  const savedTimezone = storage.get(constant.timezone)
  if (token.value && savedTimezone) {
    if (
      typeof savedTimezone === 'object' &&
      'appTimezone' in savedTimezone &&
      typeof savedTimezone.appTimezone === 'string' &&
      'timeZone' in savedTimezone &&
      typeof savedTimezone.timeZone === 'string'
    ) {
      try {
        setBusinessTimezone(savedTimezone.appTimezone)
        appTimezone.value = savedTimezone.appTimezone
        applyTimezone(savedTimezone.timeZone)
      } catch {
        storage.remove(constant.timezone)
      }
    } else {
      storage.remove(constant.timezone)
    }
  }

  function SET_AVATAR(value: string) {
    avatar.value = value
    storage.set(constant.avatar, value)
  }

  async function loginAction(userInfo: LoginCredentials) {
    const { username, password, code, uuid } = userInfo
    const response = await login(username.trim(), password, code, uuid)
    setToken(response.token)
    token.value = response.token
  }

  async function getInfoAction() {
    const requestedToken = getToken()
    const isCurrentSession = () =>
      requestedToken && requestedToken === getToken() && requestedToken === token.value
    try {
      const response = await getInfo()
      if (!isCurrentSession()) throw sessionChangedError()
      const user = response.user
      i18n.setAccount(user.userId, user.locale, user.localeRevision)
      appTimezone.value = response.appTimezone
      setBusinessTimezone(response.appTimezone)
      applyTimezone(user.timeZone)
      const image = user.avatar || ''
      SET_AVATAR(isHttp(image) ? image : isEmpty(image) ? defAva : config.baseUrl + image)
      id.value = user.userId
      name.value = user.userName
      roles.value = response.roles.length ? response.roles : ['ROLE_DEFAULT']
      permissions.value = response.permissions
      storage.set(constant.id, id.value)
      storage.set(constant.name, name.value)
      storage.set(constant.roles, roles.value)
      storage.set(constant.permissions, permissions.value)
      return response
    } catch (error) {
      throw isCurrentSession() ? error : sessionChangedError()
    }
  }

  async function logOutAction() {
    const requestedToken = getToken()
    try {
      await logout(requestedToken)
    } catch {
      // 远端异常已由请求层提示，本地退出不依赖远端撤销结果。
    }
    if (getToken() !== requestedToken) return
    token.value = ''
    id.value = ''
    name.value = ''
    avatar.value = ''
    roles.value = []
    permissions.value = []
    applyTimezone('auto')
    removeToken()
    i18n.setAccount(null)
    useDictStore().cleanDict()
    storage.clean()
  }

  return {
    token,
    id,
    name,
    avatar,
    roles,
    permissions,
    appTimezone,
    timeZone,
    applyTimezone,
    SET_AVATAR,
    login: loginAction,
    getInfo: getInfoAction,
    logOut: logOutAction,
  }
})
