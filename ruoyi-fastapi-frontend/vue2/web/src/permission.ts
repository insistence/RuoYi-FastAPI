import router from './router'
import type { AppRouteRecord } from '@/types/router/types'
import { getAuthCenterStatus } from '@/api/authCenter'
import { checkAuthCenterAccess } from '@/utils/authCenterAccess'
import store from './store'
import { Message } from 'element-ui'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'
import { isPathMatch } from '@/utils/validate'
import { isRelogin } from '@/utils/request'

NProgress.configure({ showSpinner: false })

const whiteList = [
  '/login',
  '/register',
  '/auth-center/login',
  '/auth-center/consent',
  '/auth-center/change-password',
  '/auth-center/error',
]

const isWhiteList = (path: string): boolean => {
  return whiteList.some((pattern) => isPathMatch(pattern, path))
}

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  const authCenterRedirect = await checkAuthCenterAccess(to, getAuthCenterStatus)
  if (authCenterRedirect) {
    NProgress.done()
    return next(authCenterRedirect)
  }
  if (getToken()) {
    const isLock = store.getters.isLock
    /* has token*/
    if (to.path === '/login') {
      next({ path: '/' })
      NProgress.done()
    } else if (isWhiteList(to.path)) {
      next()
    } else if (isLock && to.path !== '/lock') {
      next({ path: '/lock' })
      NProgress.done()
    } else if (!isLock && to.path === '/lock') {
      next({ path: '/' })
      NProgress.done()
    } else {
      if (store.getters.roles.length === 0) {
        isRelogin.show = true
        // 判断当前用户是否已拉取完user_info信息
        store
          .dispatch('GetInfo')
          .then(() => {
            isRelogin.show = false
            store.dispatch('GenerateRoutes').then((accessRoutes: AppRouteRecord[]) => {
              accessRoutes.forEach((route) => router.addRoute(route))
              // 用新注册的路由重新匹配当前地址。
              next({ path: to.path, query: to.query, hash: to.hash, replace: true })
            })
          })
          .catch((err) => {
            if (err?.code === 'USER_SESSION_CHANGED') {
              isRelogin.show = false
              NProgress.done()
              return next(false)
            }
            store.dispatch('LogOut').then(() => {
              Message.error(err)
              next({ path: '/' })
            })
          })
      } else {
        next()
      }
    }
  } else {
    // 没有token
    if (isWhiteList(to.path)) {
      // 在免登录白名单，直接进入
      next()
    } else {
      next(`/login?redirect=${encodeURIComponent(to.fullPath)}`) // 否则全部重定向到登录页
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})
