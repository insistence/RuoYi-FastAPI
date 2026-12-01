import { defineStore } from 'pinia'
import useDictStore from '@/store/modules/dict'
import { i18n, t } from '@/i18n'
import router from '@/router'
import cache from '@/plugins/cache'
import { ElMessageBox } from 'element-plus'
import { login, logout, getInfo } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { setBusinessTimezone, setUserTimezone } from '@/utils/time'
import { isHttp, isEmpty } from '@/utils/validate'
import useLockStore from '@/store/modules/lock'
import defAva from '@/assets/images/profile.jpg'

export interface LoginCredentials {
  username: string
  password: string
  code: string
  uuid: string
}

const sessionChangedError = () =>
  Object.assign(new Error('User session changed'), { code: 'USER_SESSION_CHANGED' })

const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    id: '' as number | '',
    name: '',
    nickName: '',
    avatar: '',
    appTimezone: 'Asia/Shanghai',
    timeZone: 'auto',
    roles: [] as string[],
    permissions: [] as string[],
  }),
  actions: {
    // 保存成功后同步当前页面使用的偏好。
    applyTimezone(preference = 'auto') {
      setUserTimezone(preference)
      this.timeZone = preference
    },
    // 登录
    async login({ username, password, code, uuid }: LoginCredentials) {
      const result = await login(username.trim(), password, code, uuid)
      setToken(result.token)
      this.token = result.token
      useLockStore().unlockScreen()
    },
    // 获取用户信息
    async getInfo() {
      const requestedToken = getToken()
      const isCurrentSession = () =>
        requestedToken && requestedToken === getToken() && requestedToken === this.token
      try {
        const res = await getInfo()
        if (!isCurrentSession()) throw sessionChangedError()
        const user = res.user
        i18n.setAccount(user?.userId, user?.locale, user?.localeRevision)
        this.appTimezone = res.appTimezone
        setBusinessTimezone(res.appTimezone)
        this.applyTimezone(user.timeZone || 'auto')
        let avatar = user.avatar || ''
        if (!isHttp(avatar)) {
          avatar = isEmpty(avatar) ? defAva : import.meta.env.VITE_APP_BASE_API + avatar
        }
        if (res.roles && res.roles.length > 0) {
          // 验证返回的roles是否是一个非空数组
          this.roles = res.roles
          this.permissions = res.permissions
        } else {
          this.roles = ['ROLE_DEFAULT']
        }
        this.id = user.userId
        this.name = user.userName
        this.nickName = user.nickName ?? ''
        this.avatar = avatar
        cache.session.set('pwrChrtype', res.pwdChrtype)
        /* 初始密码提示 */
        if (res.isDefaultModifyPwd) {
          ElMessageBox.confirm(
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
          ElMessageBox.confirm(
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
        return res
      } catch (error) {
        throw isCurrentSession() ? error : sessionChangedError()
      }
    },
    // 退出系统：远端撤销失败也必须清理本地会话，保证可以重新登录。
    async logOut() {
      try {
        await logout()
      } catch {
        // 远端异常由请求层提示，本地退出不依赖远端撤销结果。
      } finally {
        this.token = ''
        this.applyTimezone('auto')
        this.roles = []
        this.permissions = []
        removeToken()
        useDictStore().cleanDict()
        i18n.setAccount(null)
      }
    },
  },
})

export default useUserStore
