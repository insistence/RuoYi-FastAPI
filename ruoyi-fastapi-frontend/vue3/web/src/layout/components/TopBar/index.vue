<style lang="scss" scoped>
:global(.topbar-menu.el-menu--horizontal .el-submenu__title),:global( .topbar-menu.el-menu--horizontal .el-menu-item) { padding: 0 10px !important; }
:global(.topbar-menu.el-menu--horizontal > .el-menu-item) { float: left; height: 50px !important; padding: 0 5px !important; margin: 0 10px !important; color: #303133 !important; line-height: 50px !important; }
:global(.el-sub-menu.is-active .svg-icon),:global( .el-menu-item.is-active .svg-icon + span),:global( .el-sub-menu.is-active .svg-icon + span),:global( .el-sub-menu.is-active .el-sub-menu__title span) { color: v-bind(theme); }
:global(.topbar-menu.el-menu--horizontal > .el-sub-menu .el-sub-menu__title) { float: left; margin: 0 15px -3px !important; color: #303133 !important; line-height: 50px !important; }
:global(.topbar-menu .el-sub-menu .el-sub-menu__icon-arrow) { position: static; display: block !important; margin-left: 8px; margin-top: 0px; }
:global(.topbar-menu.el-menu--horizontal .el-sub-menu__title),:global( .topbar-menu.el-menu--horizontal .el-menu-item) { height: 60px; }
</style>

<template>
  <el-menu
    class="topbar-menu"
    :ellipsis="false"
    :default-active="activeMenu"
    :active-text-color="theme"
    mode="horizontal">
    <sidebar-item
      :key="route.path + index"
      v-for="(route, index) in topMenus"
      :item="route"
      :base-path="route.path" />

    <el-sub-menu
      class="el-sub-menu__hide-arrow"
      v-if="moreRoutes.length > 0"
      index="more">
      <template #title>
        <span>更多菜单</span>
      </template>
      <sidebar-item
        :key="route.path + index"
        v-for="(route, index) in moreRoutes"
        :item="route"
        :base-path="route.path" />
    </el-sub-menu>
  </el-menu>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / 顶部栏 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} appStore        - 应用状态仓库
 * @data {Object} settingsStore   - 设置状态仓库
 * @data {Object} permissionStore - 权限状态仓库
 * @data {Number} visibleNumber   - 显示状态编号
 *
 * 事件说明：
 * @event setVisibleNumber - 设置显示状态编号
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import SidebarItem from '../Sidebar/SidebarItem'
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
export default
{
  components:
  {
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
    componentData.visibleNumber = 5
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
     * 主题
     * @returns {unknown} 当前处理结果
     */
    theme()
    {
      return this.settingsStore.theme
    },
    /**
     * 设备类型
     * @returns {unknown} 当前处理结果
     */
    device()
    {
      return this.appStore.device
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
     * 顶部菜单
     * @returns {unknown} 当前处理结果
     */
    topMenus()
    {
      return this.permissionStore.sidebarRouters
        .filter((f) => !f.hidden)
        .slice(0, this.visibleNumber)
    },
    /**
     * More路由集合
     * @returns {unknown} 当前处理结果
     */
    moreRoutes()
    {
      return this.permissionStore.sidebarRouters.filter((f) => !f.hidden).slice(this.visibleNumber)
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    ;(() =>
    {
      window.addEventListener('resize', this.setVisibleNumber)
    })()
    ;(() =>
    {
      this.setVisibleNumber()
    })()
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    window.removeEventListener('resize', this.setVisibleNumber)
  },
  methods:
  {
    /**
     * 设置显示状态编号
     */
    setVisibleNumber()
    {
      const width = document.body.getBoundingClientRect().width / 3
      this.visibleNumber = Math.max(1, parseInt(width / 85))
    },
  },
}
</script>
