import { useDark, useToggle } from '@vueuse/core'
import { defineStore } from 'pinia'
import { nextTick } from 'vue'
import defaultSettings, { type LayoutSettings } from '@/settings'
import { useDynamicTitle } from '@/utils/dynamicTitle'
import { handleThemeStyle } from '@/utils/theme'

const isDark = useDark()
const toggleDark = useToggle(isDark)

type SettingsState = LayoutSettings & { isDark: boolean }

type SettingChange<K extends keyof LayoutSettings> = { key: K; value: LayoutSettings[K] }

function readLayoutSettings(): Partial<LayoutSettings> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('layout-setting') ?? 'null')
    if (!value || typeof value !== 'object') return {}
    const settings: Partial<LayoutSettings> = {}
    if ('theme' in value && typeof value.theme === 'string' && value.theme)
      settings.theme = value.theme
    if (
      'sideTheme' in value &&
      (value.sideTheme === 'theme-dark' || value.sideTheme === 'theme-light')
    ) {
      settings.sideTheme = value.sideTheme
    }
    if ('navType' in value && (value.navType === 1 || value.navType === 2 || value.navType === 3)) {
      settings.navType = value.navType
    }
    if (
      'tagsViewStyle' in value &&
      (value.tagsViewStyle === 'card' || value.tagsViewStyle === 'chrome')
    ) {
      settings.tagsViewStyle = value.tagsViewStyle
    }
    const booleans = [
      'tagsView',
      'tagsViewPersist',
      'tagsIcon',
      'fixedHeader',
      'sidebarLogo',
      'dynamicTitle',
      'footerVisible',
    ] as const
    const stored = value as Record<string, unknown>
    for (const key of booleans) {
      const enabled = stored[key]
      if (typeof enabled === 'boolean') settings[key] = enabled
    }
    return settings
  } catch {
    return {}
  }
}

const storageSetting = readLayoutSettings()

const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({
    ...defaultSettings,
    theme: '#409EFF',
    ...storageSetting,
    title: '',
    isDark: isDark.value,
  }),
  actions: {
    changeSetting<K extends keyof LayoutSettings>({ key, value }: SettingChange<K>) {
      const state: LayoutSettings = this.$state
      state[key] = value
    },
    setTitle(title: string) {
      this.title = title
      useDynamicTitle()
    },
    toggleTheme() {
      this.isDark = !this.isDark
      toggleDark()
      nextTick(() => {
        handleThemeStyle(this.theme)
      })
    },
  },
})

export default useSettingsStore
