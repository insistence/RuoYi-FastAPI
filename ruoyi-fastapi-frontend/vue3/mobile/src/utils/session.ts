import { t } from '@/i18n'
import { useUserStore } from '@/store/modules/user'
import { getToken } from '@/utils/auth'
import { showConfirm } from '@/utils/common'

let sessionExpiredPromise: Promise<boolean> | null = null

/**
 * 合并普通请求与上传的会话失效处理，避免重复确认、退出和跳转。
 * @param {string} token 发起请求时使用的令牌
 * @returns {Promise<boolean>} 是否已确认退出
 */
export function handleSessionExpired(token: string | null | undefined) {
  // 忽略旧会话的迟到响应，避免影响已经重新登录的账号。
  if (!token || token !== getToken()) return Promise.resolve(false)
  if (sessionExpiredPromise) return sessionExpiredPromise
  sessionExpiredPromise = Promise.resolve()
    .then(() => showConfirm(t('common:session.expired')))
    .then(async (result) => {
      if (!result.confirm || token !== getToken()) return false
      await useUserStore().logOut()
      const currentToken = getToken()
      if (currentToken && currentToken !== token) return false
      uni.reLaunch({ url: '/pages/login' })
      return true
    })
    .catch(() => false)
    .finally(() => {
      sessionExpiredPromise = null
    })
  return sessionExpiredPromise
}
