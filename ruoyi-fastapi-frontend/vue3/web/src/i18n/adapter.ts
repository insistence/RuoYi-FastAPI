import type { TOptions } from 'i18next'
import { createPluginLocaleRuntime } from './plugin'
import type { LocaleMetadata, LocaleResources, LocalizedNames, RouteTitleInput } from './runtime'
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
export const t = (key: string, options?: TOptions) => {
  void localeState.locale
  return i18n.t(key, options)
}
export const resolveRouteTitle = (route: RouteTitleInput | null | undefined) => {
  void localeState.locale
  return i18n.resolveRouteTitle(route)
}
export const resolveText = (
  original: string | null | undefined,
  translations?: LocalizedNames | null
) => {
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
    app.config.globalProperties.$locale = localeState
  },
}

export function createPluginI18n(
  meta: LocaleMetadata,
  resources: LocaleResources,
  namespace: string
) {
  const plugin = createPluginLocaleRuntime({ host: i18n, meta, resources, namespace })
  const translate = plugin.t
  plugin.t = (key, options) => {
    // 同步 watcher 可能先于 engine 监听器触发，直接按响应式宿主语言取插件词库。
    const locale = plugin.registry.resolve(localeState.locale)
    return translate(key, { lng: locale, ...options })
  }
  return Object.assign(plugin, {
    useI18n: () => ({ t: plugin.t, state: localeState, i18n: plugin }),
  })
}
