import type { SettingsState, ModuleContext } from '@/types/store/types'
type SettingChange = {
  [K in keyof SettingsState]: { key: K; value: SettingsState[K] }
}[keyof SettingsState]
import defaultSettings from '@/settings'
import { useDynamicTitle } from '@/utils/dynamicTitle'
import { changeTheme } from '@/utils/themeTransition'

const {
  sideTheme,
  showSettings,
  navType,
  tagsView,
  tagsViewPersist,
  tagsIcon,
  tagsViewStyle,
  fixedHeader,
  sidebarLogo,
  dynamicTitle,
  footerVisible,
  footerContent,
} = defaultSettings

function readLayoutSettings(): Partial<SettingsState> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('layout-setting') ?? 'null')
    if (!value || typeof value !== 'object') return {}
    const settings: Partial<SettingsState> = {}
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

const state: SettingsState = {
  title: '',
  theme: storageSetting.theme || defaultSettings.theme,
  isDark: document.documentElement.classList.contains('dark'),
  sideTheme: storageSetting.sideTheme || sideTheme,
  showSettings: showSettings,
  navType: storageSetting.navType === undefined ? navType : storageSetting.navType,
  tagsView: storageSetting.tagsView === undefined ? tagsView : storageSetting.tagsView,
  tagsViewPersist:
    storageSetting.tagsViewPersist === undefined ? tagsViewPersist : storageSetting.tagsViewPersist,
  tagsIcon: storageSetting.tagsIcon === undefined ? tagsIcon : storageSetting.tagsIcon,
  tagsViewStyle:
    storageSetting.tagsViewStyle === undefined ? tagsViewStyle : storageSetting.tagsViewStyle,
  fixedHeader: storageSetting.fixedHeader === undefined ? fixedHeader : storageSetting.fixedHeader,
  sidebarLogo: storageSetting.sidebarLogo === undefined ? sidebarLogo : storageSetting.sidebarLogo,
  dynamicTitle:
    storageSetting.dynamicTitle === undefined ? dynamicTitle : storageSetting.dynamicTitle,
  footerVisible:
    storageSetting.footerVisible === undefined ? footerVisible : storageSetting.footerVisible,
  footerContent: footerContent,
}
const mutations = {
  CHANGE_SETTING: (state: SettingsState, { key, value }: SettingChange) => {
    if (state.hasOwnProperty(key)) {
      Object.assign(state, { [key]: value })
    }
  },
  SET_TITLE: (state: SettingsState, title: string) => {
    state.title = title
  },
}

const actions = {
  // 修改布局设置
  changeSetting({ commit }: ModuleContext<SettingsState>, data: SettingChange) {
    commit('CHANGE_SETTING', data)
  },
  toggleTheme({ state, commit }: ModuleContext<SettingsState>, event?: MouseEvent) {
    return changeTheme(event, () => {
      const isDark = !state.isDark
      commit('CHANGE_SETTING', { key: 'isDark', value: isDark })
      try {
        localStorage.setItem('vueuse-color-scheme', isDark ? 'dark' : 'light')
      } catch {
        /* Storage can be unavailable in private windows. */
      }
      return isDark
    })
  },
  // 设置网页标题
  setTitle({ commit }: ModuleContext<SettingsState>, title: string) {
    commit('SET_TITLE', title)
    useDynamicTitle()
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
}
