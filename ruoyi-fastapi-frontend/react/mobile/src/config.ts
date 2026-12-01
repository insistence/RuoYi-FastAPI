import logo from '@/assets/logo.png'
const config = {
  baseUrl: process.env.TARO_APP_BASE_API,
  appInfo: {
    name: 'RuoYi-FastAPI移动端',
    version: '2.0.0',
    logo,
    site_url: 'https://vfadmin.insistence.tech',
    agreements: [
      { title: '隐私政策', url: '/pages/common/privacy/index' },
      { title: '用户服务协议', url: '/pages/common/agreement/index' },
    ],
  },
}

export type MobileConfig = typeof config
export default config
