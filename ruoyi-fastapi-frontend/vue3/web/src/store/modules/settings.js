/**
 * 模块说明：状态仓库 / Modules / 设置。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import defaultSettings from '@/settings'
import { useDark, useToggle } from '@vueuse/core'
import { useDynamicTitle } from '@/utils/dynamicTitle'
import { handleThemeStyle } from '@/utils/theme'
const isDark = useDark()
const toggleDark = useToggle(isDark)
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
const storageSetting = JSON.parse(localStorage.getItem('layout-setting')) || ''
const useSettingsStore = defineStore('settings', {
  /**
   * 状态
   * @returns {Object} 处理后得到的对象
   */
  state: () => ({
    title: '',
    theme: storageSetting.theme || '#409EFF',
    sideTheme: storageSetting.sideTheme || sideTheme,
    showSettings: showSettings,
    navType: storageSetting.navType === undefined ? navType : storageSetting.navType,
    tagsView: storageSetting.tagsView === undefined ? tagsView : storageSetting.tagsView,
    tagsViewPersist:
      storageSetting.tagsViewPersist === undefined
        ? tagsViewPersist
        : storageSetting.tagsViewPersist,
    tagsIcon: storageSetting.tagsIcon === undefined ? tagsIcon : storageSetting.tagsIcon,
    tagsViewStyle:
      storageSetting.tagsViewStyle === undefined ? tagsViewStyle : storageSetting.tagsViewStyle,
    fixedHeader:
      storageSetting.fixedHeader === undefined ? fixedHeader : storageSetting.fixedHeader,
    sidebarLogo:
      storageSetting.sidebarLogo === undefined ? sidebarLogo : storageSetting.sidebarLogo,
    dynamicTitle:
      storageSetting.dynamicTitle === undefined ? dynamicTitle : storageSetting.dynamicTitle,
    footerVisible:
      storageSetting.footerVisible === undefined ? footerVisible : storageSetting.footerVisible,
    footerContent: footerContent,
    isDark: isDark.value,
  }),
  actions: {
    /**
     * 修改布局设置
     * @param {unknown} data - 数据
     */
    changeSetting(data)
    {
      const { key, value } = data
      if (this.hasOwnProperty(key))
      {
        this[key] = value
      }
    },
    /**
     * 设置网页标题
     * @param {unknown} title - 标题
     */
    setTitle(title)
    {
      this.title = title
      useDynamicTitle()
    },
    /**
     * 切换暗黑模式
     */
    toggleTheme()
    {
      this.isDark = !this.isDark
      toggleDark()
      nextTick(() =>
      {
        handleThemeStyle(this.theme)
      })
    },
  },
})
export default useSettingsStore
