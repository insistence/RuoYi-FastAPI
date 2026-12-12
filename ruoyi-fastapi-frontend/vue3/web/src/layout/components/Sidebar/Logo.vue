<style lang="scss" scoped>
.sidebarLogoFade-enter-active { transition: opacity 1.5s; }
.sidebarLogoFade-enter, .sidebarLogoFade-leave-to { opacity: 0; }
.sidebar-logo-container { position: relative; overflow: hidden; height: 50px; background: v-bind(getLogoBackground); text-align: center; line-height: 50px; }
.sidebar-logo-container .sidebar-logo-link { width: 100%; height: 100%; }
.sidebar-logo-container .sidebar-logo-link .sidebar-logo { width: 32px; height: 32px; margin-right: 12px; vertical-align: middle; }
.sidebar-logo-container .sidebar-logo-link .sidebar-title { display: inline-block; margin: 0; font-weight: 600; font-size: 14px; font-family: Avenir, Helvetica Neue, Arial, Helvetica, sans-serif; color: v-bind(getLogoTextColor); vertical-align: middle; line-height: 50px; }
.sidebar-logo-container.collapse .sidebar-logo { margin-right: 0px; }
</style>

<template>
  <div class="sidebar-logo-container" :class="sidebarLogoContainerClass">
    <transition name="sidebarLogoFade">
      <router-link
        class="sidebar-logo-link"
        key="collapse"
        v-if="collapse"
        to="/">
        <img
          class="sidebar-logo"
          v-if="logo"
          :src="logo" />
        <h1 class="sidebar-title" v-else>
          {{ title }}
        </h1>
      </router-link>
      <router-link
        class="sidebar-logo-link"
        key="expand"
        v-else
        to="/">
        <img
          class="sidebar-logo"
          v-if="logo"
          :src="logo" />
        <h1 class="sidebar-title">{{ title }}</h1>
      </router-link>
    </transition>
  </div>
</template>

<script>
/**
 * 组件名称：Logo
 * 功能说明：布局 / 组件 / 侧边栏 / 标志组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} collapse - 折叠
 *
 * 变量说明：
 * @data {unknown}  title         - 标题
 * @data {Object}   settingsStore - 设置状态仓库
 * @data {Function} logo          - 模板使用的标志
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import logo from '@/assets/logo/logo.png'
import useSettingsStore from '@/store/modules/settings'
import variables from '@/assets/styles/variables.module.scss'
export default
{
  props:
  {
    collapse: { type: Boolean, required: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.title = import.meta.env.VITE_APP_TITLE
    componentData.settingsStore = useSettingsStore()
    componentData.logo = logo
    return componentData
  },
  computed:
  {
    /**
     * 侧边主题
     * @returns {unknown} 当前处理结果
     */
    sideTheme()
    {
      return this.settingsStore.sideTheme
    },
    /**
     * 获取标志背景
     * @returns {unknown} 当前处理结果
     */
    getLogoBackground()
    {
      if (this.settingsStore.isDark)
      {
        return 'var(--sidebar-bg)'
      }
      if (this.settingsStore.navType == 3)
      {
        return variables.menuLightBg
      }
      return this.sideTheme === 'theme-dark' ? variables.menuBg : variables.menuLightBg
    },
    /**
     * 获取标志文本颜色
     * @returns {unknown} 当前处理结果
     */
    getLogoTextColor()
    {
      if (this.settingsStore.isDark)
      {
        return 'var(--sidebar-logo-text)'
      }
      if (this.settingsStore.navType == 3)
      {
        return variables.menuLightText
      }
      return this.sideTheme === 'theme-dark' ? '#fff' : variables.menuLightText
    },
    /**
     * 计算sidebar-logo-container的动态类名
     * @returns {Object} 模板绑定结果
     */
    sidebarLogoContainerClass()
    {
      return {
        collapse: this.collapse,
      }
    },
  },
}
</script>
