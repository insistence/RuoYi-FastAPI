import type { UserState, ModuleContext } from '@/types/store/types'
import { t, i18n } from '@/i18n'
import { setBusinessTimezone, setUserTimezone } from '@/utils/time'
import store from '@/store'
import router from '@/router'
import cache from '@/plugins/cache'
import { MessageBox } from 'element-ui'
import { login, logout, getInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { isHttp, isEmpty } from '@/utils/validate'
import defAva from '@/assets/images/profile.jpg'

const sessionChangedError = () =>
  Object.assign(new Error('User session changed'), { code: 'USER_SESSION_CHANGED' })

const user = {
  state: {
    token: getToken(),
    id: '',
    name: '',
    nickName: '',
    avatar: '',
    appTimezone: 'Asia/Shanghai',
    timeZone: 'auto',
    roles: [],
    permissions: [],
  } as UserState,

  mutations: {
    SET_APP_TIMEZONE: (state: UserState, timezone: string) => {
      setBusinessTimezone(timezone)
      state.appTimezone = timezone
    },
    SET_TIMEZONE: (state: UserState, preference = 'auto') => {
      setUserTimezone(preference)
      state.timeZone = preference
    },
    SET_TOKEN: (state: UserState, token: string) => {
      state.token = token
    },
    SET_ID: (state: UserState, id: string | number) => {
      state.id = id
    },
    SET_NAME: (state: UserState, name: string) => {
      state.name = name
    },
    SET_NICK_NAME: (state: UserState, nickName: string) => {
      state.nickName = nickName
    },
    SET_AVATAR: (state: UserState, avatar: string) => {
      state.avatar = avatar
    },
    SET_ROLES: (state: UserState, roles: string[]) => {
      state.roles = roles
    },
    SET_PERMISSIONS: (state: UserState, permissions: string[]) => {
      state.permissions = permissions
    },
  },

  actions: {
    ApplyTimezone({ commit }: ModuleContext<UserState>, preference = 'auto') {
      commit('SET_TIMEZONE', preference)
    },
    // 登录
    Login(
      { commit }: ModuleContext<UserState>,
      userInfo: { username: string; password: string; code?: string; uuid?: string }
    ) {
      const username = userInfo.username.trim()
      const password = userInfo.password
      const code = userInfo.code
      const uuid = userInfo.uuid
      return new Promise<void>((resolve, reject) => {
        login(username, password, code, uuid)
          .then((res) => {
            setToken(res.token)
            commit('SET_TOKEN', res.token)
            store.dispatch('lock/unlockScreen')
            resolve()
          })
          .catch((error) => {
            reject(error)
          })
      })
    },

    // 获取用户信息
    GetInfo({ commit, state }: ModuleContext<UserState>) {
      const requestedToken = getToken()
      const isCurrentSession = () =>
        requestedToken && requestedToken === getToken() && requestedToken === state.token
      return new Promise((resolve, reject) => {
        getInfo()
          .then((res) => {
            if (!isCurrentSession()) throw sessionChangedError()
            const user = res.user
            i18n.setAccount(user?.userId, user?.locale, user?.localeRevision)
            commit('SET_APP_TIMEZONE', res.appTimezone)
            commit('SET_TIMEZONE', user.timeZone)
            let avatar = user.avatar || ''
            if (!isHttp(avatar)) {
              avatar = isEmpty(avatar) ? defAva : process.env.VUE_APP_BASE_API + avatar
            }
            if (res.roles && res.roles.length > 0) {
              // 验证返回的roles是否是一个非空数组
              commit('SET_ROLES', res.roles)
              commit('SET_PERMISSIONS', res.permissions)
            } else {
              commit('SET_ROLES', ['ROLE_DEFAULT'])
            }
            commit('SET_ID', user.userId)
            commit('SET_NAME', user.userName)
            commit('SET_NICK_NAME', user.nickName)
            commit('SET_AVATAR', avatar)
            cache.session.set('pwrChrtype', res.pwdChrtype)
            /* 初始密码提示 */
            if (res.isDefaultModifyPwd) {
              MessageBox.confirm(
                t('auth:password.defaultWarning'),
                t('auth:password.securityTitle'),
                {
                  confirmButtonText: t('common:confirm'),
                  cancelButtonText: t('common:cancel'),
                  type: 'warning',
                }
              )
                .then(() => {
                  router.push({ name: 'Profile', params: { activeTab: 'resetPwd' } })
                })
                .catch(() => {})
            }
            /* 过期密码提示 */
            if (!res.isDefaultModifyPwd && res.isPasswordExpired) {
              MessageBox.confirm(
                t('auth:password.expiredWarning'),
                t('auth:password.securityTitle'),
                {
                  confirmButtonText: t('common:confirm'),
                  cancelButtonText: t('common:cancel'),
                  type: 'warning',
                }
              )
                .then(() => {
                  router.push({ name: 'Profile', params: { activeTab: 'resetPwd' } })
                })
                .catch(() => {})
            }
            resolve(res)
          })
          .catch((error) => {
            reject(isCurrentSession() ? error : sessionChangedError())
          })
      })
    },

    // 退出系统：远端撤销失败也必须清理本地会话，保证可以重新登录。
    async LogOut({ commit }: ModuleContext<UserState>) {
      try {
        await logout()
      } catch {
        // 远端异常由请求层提示，本地退出不依赖远端撤销结果。
      } finally {
        commit('SET_TOKEN', '')
        commit('SET_TIMEZONE', 'auto')
        commit('SET_ROLES', [])
        commit('SET_PERMISSIONS', [])
        removeToken()
        commit('dict/CLEAN_DICT', null, { root: true })
        i18n.setAccount(null)
      }
    },

    // 前端 登出
    FedLogOut({ commit }: ModuleContext<UserState>) {
      return new Promise<void>((resolve) => {
        commit('SET_TOKEN', '')
        commit('SET_TIMEZONE', 'auto')
        removeToken()
        commit('dict/CLEAN_DICT', null, { root: true })
        i18n.setAccount(null)
        resolve()
      })
    },
  },
}

export default user
