<style lang="scss" scoped>
.sidebar-container { background-color: v-bind(getMenuBackground); }
.sidebar-container .scrollbar-wrapper { background-color: v-bind(getMenuBackground); }
.sidebar-container .el-menu { width: 100% !important; height: 100%; border: none; }
.sidebar-container .el-menu .el-menu-item:hover, .sidebar-container .el-menu .el-sub-menu__title:hover { background-color: var(--menu-hover, rgba(0, 0, 0, 0.06)) !important; }
.sidebar-container .el-menu .el-menu-item { color: v-bind(getMenuTextColor); }
.sidebar-container .el-menu .el-menu-item.is-active { background-color: var(--menu-hover, rgba(0, 0, 0, 0.06)) !important; color: var(--menu-active-text, #409eff); }
.sidebar-container .el-menu .el-sub-menu__title { color: v-bind(getMenuTextColor); }
</style>

<template>
  <div class="sidebar-container" :class="sidebarContainerClass">
    <logo v-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :class="sideTheme"
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="getMenuBackground"
        :text-color="getMenuTextColor"
        :unique-opened="true"
        :active-text-color="theme"
        :collapse-transition="false"
        mode="vertical">
        <sidebar-item
          :key="route.path + index"
          v-for="(route, index) in sidebarRouters"
          :item="route"
          :base-path="route.path" />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / 侧边栏 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} appStore        - 应用状态仓库
 * @data {Object} settingsStore   - 设置状态仓库
 * @data {Object} permissionStore - 权限状态仓库
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import Logo from './Logo'
import SidebarItem from './SidebarItem'
import variables from '@/assets/styles/variables.module.scss'
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
export default
{
  components:
  {
    Logo,
    SidebarItem,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.appStore = useAppStore()
    componentData.settingsStore = useSettingsStore()
    componentData.permissionStore = usePermissionStore()
    return componentData
  },
  computed:
  {
    /**
     * 侧边栏路由集合
     * @returns {unknown} 当前处理结果
     */
    sidebarRouters()
    {
      return this.permissionStore.sidebarRouters
    },
    /**
     * 显示标志
     * @returns {unknown} 当前处理结果
     */
    showLogo()
    {
      return this.settingsStore.sidebarLogo
    },
    /**
     * 侧边主题
     * @returns {unknown} 当前处理结果
     */
    sideTheme()
    {
      return this.settingsStore.sideTheme
    },
    /**
     * 主题
     * @returns {unknown} 当前处理结果
     */
    theme()
    {
      return this.settingsStore.theme
    },
    /**
     * 判断折叠
     * @returns {Boolean} 是否满足对应条件
     */
    isCollapse()
    {
      return !this.appStore.sidebar.opened
    },
    /**
     * 获取菜单背景
     * @returns {unknown} 当前处理结果
     */
    getMenuBackground()
    {
      if (this.settingsStore.isDark)
      {
        return 'var(--sidebar-bg)'
      }
      return this.sideTheme === 'theme-dark' ? variables.menuBg : variables.menuLightBg
    },
    /**
     * 获取菜单文本颜色
     * @returns {unknown} 当前处理结果
     */
    getMenuTextColor()
    {
      if (this.settingsStore.isDark)
      {
        return 'var(--sidebar-text)'
      }
      return this.sideTheme === 'theme-dark' ? variables.menuText : variables.menuLightText
    },
    /**
     * 激活菜单
     * @returns {unknown} 当前处理结果
     */
    activeMenu()
    {
      const { meta, path } = this.$route
      if (meta.activeMenu)
      {
        return meta.activeMenu
      }
      return path
    },
    /**
     * 计算sidebar-container的动态类名
     * @returns {Array} 模板绑定结果
     */
    sidebarContainerClass()
    {
      return [
        'sidebar-theme-wrapper',
        {
          'has-logo': this.showLogo,
        },
        this.sideTheme,
      ]
    },
  },
}
</script>
