import { getToken } from '@/utils/auth'

// 登录页面
const loginPage = '/pages/login'

// 页面白名单
const whiteList = [
  '/pages/login',
  '/pages/register',
  '/pages/common/webview/index',
  '/pages/common/agreement/index',
  '/pages/common/privacy/index',
]

// 检查地址白名单
function checkWhite(url: string) {
  const path = url.split('?')[0]
  return whiteList.indexOf(path) !== -1
}

// 页面跳转验证拦截器
const list = ['navigateTo', 'redirectTo', 'reLaunch', 'switchTab']
list.forEach((item) => {
  uni.addInterceptor(item, {
    invoke(to: { url: string }) {
      if (getToken()) {
        if (to.url.split('?')[0] === loginPage) {
          uni.reLaunch({ url: '/' })
          return false
        }
        return true
      } else {
        if (checkWhite(to.url)) {
          return true
        }
        uni.reLaunch({ url: loginPage })
        return false
      }
    },
    fail(err: unknown) {
      console.error(err)
    },
  })
})
