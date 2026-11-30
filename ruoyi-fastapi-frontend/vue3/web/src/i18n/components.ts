import type { Language } from 'element-plus/es/locale'
import type { Locale } from 'ant-design-vue/es/locale-provider'
import zh from 'element-plus/es/locale/lang/zh-cn'
import en from 'element-plus/es/locale/lang/en'
import antZh from 'ant-design-vue/es/locale/zh_CN'
import antEn from 'ant-design-vue/es/locale/en_US'

export const componentLocales: Record<string, { element: Language; ant: Locale }> = {
  'zh-CN': { element: zh, ant: antZh },
  'en-US': { element: en, ant: antEn },
}

export function getComponentLocales(locale: string) {
  return Object.hasOwn(componentLocales, locale)
    ? componentLocales[locale]
    : componentLocales['zh-CN']
}
