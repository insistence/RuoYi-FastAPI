import Vue, { type VueConstructor } from 'vue'
import type { TOptions } from 'i18next'
import { i18n } from './index'

export const localeState = Vue.observable({
  locale: i18n.locale,
  preference: i18n.preference,
})
i18n.engine.on('languageChanged', (locale) => {
  localeState.locale = locale
})
i18n.engine.on('preferenceChanged', (preference: unknown) => {
  if (typeof preference === 'string') localeState.preference = preference
})
export const t = (key: string, options?: TOptions) => {
  void localeState.locale
  return i18n.t(key, options)
}
export const useI18n = () => ({ state: localeState, t, i18n })
export default {
  install(Vue: VueConstructor) {
    Vue.prototype.$t = t
  },
}
