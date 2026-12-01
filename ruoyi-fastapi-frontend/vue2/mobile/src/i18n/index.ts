import '@/utils/time' // 原生端须先加载 Intl 兼容实现，再初始化 i18next。
import '@formatjs/intl-pluralrules/locale-data/zh.js'
import '@formatjs/intl-numberformat/locale-data/zh.js'
import '@formatjs/intl-datetimeformat/locale-data/zh.js'
import appManifest from '../../package.json'
import { setMessageTranslator } from './message'
import { createLocaleRuntime } from './runtime'
import { meta, resources } from './registry'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import 'dayjs/locale/en'
import config from '@/config'

export const i18n = createLocaleRuntime({
  appVersion: appManifest.version,
  meta,
  resources,
  storage: {
    get: (key) => {
      const value: unknown = uni.getStorageSync(key)
      return typeof value === 'string' ? value : null
    },
    set: (key, value) => uni.setStorageSync(key, value),
  },
  scope: 'ruoyi-vue2-mobile:' + (config.baseUrl || ''),
  deviceLocales: () => {
    const { language } = uni.getSystemInfoSync()
    return language ? [language] : []
  },
  onChange(code, entry) {
    dayjs.locale(entry.dayjs || 'en')
    if (typeof uni.setLocale === 'function') uni.setLocale(code)
  },
})
setMessageTranslator(i18n.t)
export const t = i18n.t
export const refreshDeviceLocale = () => i18n.refreshDeviceLocale()
