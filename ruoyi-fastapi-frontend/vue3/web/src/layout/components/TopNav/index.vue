<style lang="scss" scoped>
@charset "UTF-8";
:global(.topmenu-container.el-menu--horizontal) { height: 50px !important; border-bottom: none; }
:global(.topmenu-container.el-menu--horizontal > .el-menu-item) { float: left; height: 50px !important; padding: 0 5px !important; margin: 0 10px !important; color: #303133 !important; line-height: 50px !important; }
:global(.topmenu-container.el-menu--horizontal > .el-menu-item.is-active),:global( .el-menu--horizontal > .el-sub-menu.is-active .el-submenu__title) { border-bottom: 2px solid var(--theme) !important; color: #303133; }
:global(.topmenu-container.el-menu--horizontal > .el-sub-menu .el-sub-menu__title) { float: left; height: 50px !important; padding: 0 5px !important; margin: 0 10px !important; color: #303133 !important; line-height: 50px !important; }
:global(.topmenu-container.el-menu--horizontal > .el-menu-item:not(.is-disabled):focus),:global( .topmenu-container.el-menu--horizontal > .el-menu-item:not(.is-disabled):hover),:global( .topmenu-container.el-menu--horizontal > .el-submenu .el-submenu__title:hover) { background-color: #ffffff; }
:global(.topmenu-container .svg-icon) { margin-right: 4px; }
:global(.topmenu-container .el-sub-menu .el-sub-menu__icon-arrow) { position: static; margin-left: 8px; margin-top: 0px; vertical-align: middle; }
</style>

<template>
  <el-menu
    :default-active="activeMenu"
    mode="horizontal"
    :ellipsis="false"
    @select="handleSelect">
    <template :key="index" v-for="(item, index) in topMenus">
      <el-menu-item
        v-if="index < visibleNumber"
        :style="themeStyle"
        :index="item.path">
        <svg-icon v-if="getItemVisible(item)" :icon-class="item.meta.icon" />
        {{ item.meta.title }}
      </el-menu-item>
    </template>

    <!-- 顶部菜单超出数量折叠 -->
    <el-sub-menu
      v-if="topMenus.length > visibleNumber"
      :style="themeStyle2"
      index="more">
      <template #title>更多菜单</template>
      <template :key="index" v-for="(item, index) in topMenus">
        <el-menu-item v-if="index >= visibleNumber" :index="item.path">
          <svg-icon v-if="getItemVisible2(item)" :icon-class="item.meta.icon" />
          {{ item.meta.title }}
        </el-menu-item>
      </template>
    </el-sub-menu>
  </el-menu>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / 顶部导航 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {null}   visibleNumber   - 顶部栏初始数
 * @data {null}   currentIndex    - 当前激活菜单的 索引
 * @data {Array}  hideList        - 隐藏侧边栏路由
 * @data {Object} appStore        - 应用状态仓库
 * @data {Object} settingsStore   - 设置状态仓库
 * @data {Object} permissionStore - 权限状态仓库
 *
 * 事件说明：
 * @event setVisibleNumber - 设置显示状态编号
 * @event handleSelect     - 处理选择
 * @event activeRoutes     - 激活路由集合
 * @event getItemVisible   - 计算SVG图标-icon的显示条件
 * @event getItemVisible2  - 计算SVG图标-icon的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { constantRoutes } from '@/router'
import { isHttp } from '@/utils/validate'
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
// 顶部栏初始数

export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visibleNumber = null
    // 当前激活菜单的 index

    componentData.currentIndex = null
    // 隐藏侧边栏路由

    componentData.hideList = markRaw(['/index', '/user/profile'])
    componentData.appStore = useAppStore()
    componentData.settingsStore = useSettingsStore()
    componentData.permissionStore = usePermissionStore()
    return componentData
  },
  computed:
  {
    /**
     * 主题
     * @returns {unknown} 当前处理结果
     */
    theme()
    {
      return this.settingsStore.theme
    },
    /**
     * 路由集合
     * @returns {unknown} 当前处理结果
     */
    routers()
    {
      return this.permissionStore.topbarRouters
    },
    /**
     * 顶部菜单
     * @returns {Array} 处理后得到的列表
     */
    topMenus()
    {
      const topMenus = []
      this.routers.map((menu) =>
      {
        if (menu.hidden !== true)
        {
          // 兼容顶部栏一级菜单内部跳转
          if (menu.path === '/' && menu.children)
          {
            topMenus.push(menu.children[0])
          }
          else
          {
            topMenus.push(menu)
          }
        }
      })
      return topMenus
    },
    /**
     * 子项菜单
     * @returns {unknown} 当前处理结果
     */
    childrenMenus()
    {
      const childrenMenus = []
      this.routers.map((router) =>
      {
        for (let item in router.children)
        {
          if (router.children[item].parentPath === undefined)
          {
            if (router.path === '/')
            {
              router.children[item].path = `/${router.children[item].path}`
            }
            else
            {
              if (!isHttp(router.children[item].path))
              {
                router.children[item].path = `${router.path}/${router.children[item].path}`
              }
            }
            router.children[item].parentPath = router.path
          }
          childrenMenus.push(router.children[item])
        }
      })
      return constantRoutes.concat(childrenMenus)
    },
    /**
     * 激活菜单
     * @returns {unknown} 当前处理结果
     */
    activeMenu()
    {
      const path = this.$route.path
      let activePath = path
      if (path !== undefined && path.lastIndexOf('/') > 0 && this.hideList.indexOf(path) === -1)
      {
        const tmpPath = path.substring(1, path.length)
        if (!this.$route.meta.link)
        {
          activePath = `/${tmpPath.substring(0, tmpPath.indexOf('/'))}`
          this.appStore.toggleSideBarHide(false)
        }
      }
      else if (!this.$route.children)
      {
        activePath = path
        this.appStore.toggleSideBarHide(true)
      }
      this.activeRoutes(activePath)
      return activePath
    },
    /**
     * 计算组件-菜单-项目的动态样式
     * @returns {Object} 模板绑定结果
     */
    themeStyle()
    {
      return {
        '--theme': this.theme,
      }
    },
    /**
     * 计算组件-子项-菜单的动态样式
     * @returns {Object} 模板绑定结果
     */
    themeStyle2()
    {
      return {
        '--theme': this.theme,
      }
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
    /**
     * 处理选择
     * @param {String|Number} key - 键
     * @param {unknown} keyPath - 键路径
     */
    handleSelect(key, keyPath)
    {
      this.currentIndex = key
      const route = this.routers.find((item) => item.path === key)
      if (isHttp(key))
      {
        // http(s):// 路径新窗口打开
        window.open(key, '_blank')
      }
      else if (!route || !route.children)
      {
        // 没有子路由路径内部打开
        const routeMenu = this.childrenMenus.find((item) => item.path === key)
        if (routeMenu && routeMenu.query)
        {
          const query = JSON.parse(routeMenu.query)
          this.$router.push({
            path: key,
            query: query,
          })
        }
        else
        {
          this.$router.push({
            path: key,
          })
        }
        this.appStore.toggleSideBarHide(true)
      }
      else
      {
        // 显示左侧联动菜单
        this.activeRoutes(key)
        this.appStore.toggleSideBarHide(false)
      }
    },
    /**
     * 激活路由集合
     * @param {String|Number} key - 键
     * @returns {Array} 处理后得到的列表
     */
    activeRoutes(key)
    {
      const routes = []
      if (this.childrenMenus && this.childrenMenus.length > 0)
      {
        this.childrenMenus.map((item) =>
        {
          if (key == item.parentPath || (key == 'index' && '' == item.path))
          {
            routes.push(item)
          }
        })
      }
      if (routes.length > 0)
      {
        this.permissionStore.setSidebarRouters(routes)
      }
      else
      {
        this.appStore.toggleSideBarHide(true)
      }
      return routes
    },
    /**
     * 计算SVG图标-icon的显示条件
     * @param {unknown} item - 模板作用域中的项目
     * @returns {unknown} 模板绑定结果
     */
    getItemVisible(item)
    {
      return item.meta && item.meta.icon && item.meta.icon !== '#'
    },
    /**
     * 计算SVG图标-icon的显示条件
     * @param {unknown} item - 模板作用域中的项目
     * @returns {unknown} 模板绑定结果
     */
    getItemVisible2(item)
    {
      return item.meta && item.meta.icon && item.meta.icon !== '#'
    },
  },
}
</script>
