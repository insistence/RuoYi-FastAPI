import type { TOptions } from 'i18next'
import type { LocalizedNames } from './runtime'
import { setMessageTranslator } from './message'
import { reactive, toRef, type App } from 'vue'
import { i18n } from './index'

export const localeState = reactive({
  locale: i18n.locale,
  preference: i18n.preference,
})
i18n.engine.on('languageChanged', (locale) => {
  localeState.locale = locale
})
i18n.engine.on('preferenceChanged', (preference: unknown) => {
  if (typeof preference === 'string') localeState.preference = preference
})
export const t = (key: string, options?: TOptions): string => {
  void localeState.locale
  return i18n.t(key, options)
}
export const resolveText = (
  original: string | null | undefined,
  translations?: LocalizedNames | null
): string => {
  void localeState.locale
  return i18n.resolveText(original, translations)
}
export const useI18n = () => ({
  locale: toRef(localeState, 'locale'),
  preference: toRef(localeState, 'preference'),
  t,
  i18n,
})
export default {
  install(app: App) {
    setMessageTranslator(t)
    app.config.globalProperties.$t = t
  },
}
