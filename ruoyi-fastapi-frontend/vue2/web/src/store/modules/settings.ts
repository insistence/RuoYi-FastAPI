import type { SettingsState, ModuleContext } from '@/types/store/types'
type SettingChange = {
  [K in keyof SettingsState]: { key: K; value: SettingsState[K] }
}[keyof SettingsState]
import defaultSettings from '@/settings'
import { useDynamicTitle } from '@/utils/dynamicTitle'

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

const storageSetting: Partial<SettingsState> =
  JSON.parse(localStorage.getItem('layout-setting') || '{}') || {}
const state: SettingsState = {
  title: '',
  theme: storageSetting.theme || '#409EFF',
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
