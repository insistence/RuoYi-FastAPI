import zh from 'element-ui/lib/locale/lang/zh-CN'
import en from 'element-ui/lib/locale/lang/en'
import antZh from 'ant-design-vue/es/locale/zh_CN'
import antEn from 'ant-design-vue/es/locale/en_US'

export const componentLocales: Record<string, { element: typeof zh; ant: typeof antZh }> = {
  'zh-CN': { element: zh, ant: antZh },
  'en-US': { element: en, ant: antEn },
}
