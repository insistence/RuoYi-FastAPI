<style lang="scss" scoped>
.navbar.nav3 .hamburger-container { display: none !important; }
.navbar { position: relative; display: flex; overflow: hidden; height: 50px; background: var(--navbar-bg); box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08); box-sizing: border-box; align-items: center; }
.navbar .hamburger-container { display: flex; height: 100%; margin-right: 8px; line-height: 46px; cursor: pointer; transition: background 0.3s; -webkit-tap-highlight-color: transparent; align-items: center; flex-shrink: 0; }
.navbar .hamburger-container:hover { background: rgba(0, 0, 0, 0.025); }
.navbar .breadcrumb-container { flex-shrink: 0; }
.navbar .topmenu-container { position: absolute; left: 50px; }
.navbar .topbar-container { display: flex; overflow: hidden; min-width: 0; margin-left: 8px; flex: 1; align-items: center; }
.navbar .right-menu { display: flex; height: 100%; margin-left: auto; line-height: 50px; align-items: center; }
.navbar .right-menu:focus { outline: none; }
.navbar .right-menu .right-menu-item { display: inline-block; height: 100%; padding: 0 8px; font-size: 18px; color: #5a5e66; vertical-align: text-bottom; }
.navbar .right-menu .right-menu-item.hover-effect { cursor: pointer; transition: background 0.3s; }
.navbar .right-menu .right-menu-item.hover-effect:hover { background: rgba(0, 0, 0, 0.025); }
.navbar .right-menu .right-menu-item.theme-switch-wrapper { display: flex; align-items: center; }
.navbar .right-menu .right-menu-item.theme-switch-wrapper svg { transition: transform 0.3s; }
.navbar .right-menu .right-menu-item.theme-switch-wrapper svg:hover { transform: scale(1.15); }
.navbar .right-menu .avatar-container { padding-right: 0px; margin-right: 0px; }
.navbar .right-menu .avatar-container .avatar-wrapper { position: relative; right: 8px; margin-top: 10px; }
.navbar .right-menu .avatar-container .avatar-wrapper .user-avatar { width: 30px; height: 30px; border-style: none; margin-right: 8px; vertical-align: middle; border-radius: 50%; cursor: pointer; }
.navbar .right-menu .avatar-container .avatar-wrapper .user-nickname { position: relative; left: 0px; font-size: 14px; font-weight: bold; }
.navbar .right-menu .avatar-container .avatar-wrapper i { position: absolute; right: -20px; top: 25px; font-size: 12px; cursor: pointer; }
</style>

<template>
  <div class="navbar" :class="navbarClass">
    <!-- 侧边栏折叠入口 -->
    <hamburger
      class="hamburger-container"
      id="hamburger-container"
      :is-active="appStore.sidebar.opened"
      @toggle-click="toggleSideBar" />
    <!-- 面包屑导航 -->
    <breadcrumb
      class="breadcrumb-container"
      v-if="settingsStore.navType == 1"
      id="breadcrumb-container" />
    <!-- 顶部菜单导航 -->
    <top-nav
      class="topmenu-container"
      v-if="settingsStore.navType == 2"
      id="topmenu-container" />
    <template v-if="settingsStore.navType == 3">
      <logo v-show="settingsStore.sidebarLogo" :collapse="false"></logo>
      <!-- 顶部导航栏 -->
      <top-bar class="topbar-container" id="topbar-container" />
    </template>

    <!-- 右侧工具与用户菜单 -->
    <div class="right-menu">
      <template v-if="appStore.device !== 'mobile'">
        <header-search class="right-menu-item" id="header-search" />

        <el-tooltip
          content="源码地址"
          effect="dark"
          placement="bottom">
          <ruo-yi-git class="right-menu-item hover-effect" id="ruoyi-git" />
        </el-tooltip>

        <el-tooltip
          content="文档地址"
          effect="dark"
          placement="bottom">
          <ruo-yi-doc class="right-menu-item hover-effect" id="ruoyi-doc" />
        </el-tooltip>

        <screenfull class="right-menu-item hover-effect" id="screenfull" />

        <el-tooltip
          content="主题模式"
          effect="dark"
          placement="bottom">
          <div class="right-menu-item hover-effect theme-switch-wrapper" @click="toggleTheme">
            <svg-icon v-if="settingsStore.isDark" icon-class="sunny" />
            <svg-icon v-if="!settingsStore.isDark" icon-class="moon" />
          </div>
        </el-tooltip>

        <el-tooltip
          content="布局大小"
          effect="dark"
          placement="bottom">
          <size-select class="right-menu-item hover-effect" id="size-select" />
        </el-tooltip>

        <el-tooltip
          content="消息通知"
          effect="dark"
          placement="bottom">
          <header-notice class="right-menu-item hover-effect" id="header-notice" />
        </el-tooltip>
      </template>

      <!-- 用户操作菜单 -->
      <el-dropdown
        class="avatar-container right-menu-item hover-effect"
        trigger="hover"
        @command="handleCommand">
        <div class="avatar-wrapper">
          <img class="user-avatar" :src="userStore.avatar" />
          <span class="user-nickname"> {{ userStore.nickName }} </span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <router-link to="/user/profile">
              <el-dropdown-item>个人中心</el-dropdown-item>
            </router-link>
            <el-dropdown-item v-if="settingsStore.showSettings" command="setLayout">
              <span>布局设置</span>
            </el-dropdown-item>
            <el-dropdown-item command="lockScreen">
              <span>锁定屏幕</span>
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <span>退出登录</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：Navbar
 * 功能说明：布局 / 组件 / 导航栏组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} appStore      - 应用状态仓库
 * @data {Object} userStore     - 用户状态仓库
 * @data {Object} lockStore     - 锁屏状态仓库
 * @data {Object} settingsStore - 设置状态仓库
 *
 * 事件说明：
 * @event toggleSideBar - 切换侧边栏
 * @event handleCommand - 处理命令
 * @event logout        - 退出登录
 * @event setLayout     - 设置布局
 * @event lockScreen    - 锁屏Screen
 * @event toggleTheme   - 切换主题
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { ElMessageBox } from 'element-plus'
import Breadcrumb from '@/components/Breadcrumb'
import TopNav from './TopNav'
import TopBar from './TopBar'
import Logo from './Sidebar/Logo'
import Hamburger from '@/components/Hamburger'
import Screenfull from '@/components/Screenfull'
import SizeSelect from '@/components/SizeSelect'
import HeaderSearch from '@/components/HeaderSearch'
import RuoYiGit from '@/components/RuoYi/Git'
import RuoYiDoc from '@/components/RuoYi/Doc'
import useAppStore from '@/store/modules/app'
import useUserStore from '@/store/modules/user'
import useLockStore from '@/store/modules/lock'
import useSettingsStore from '@/store/modules/settings'
import HeaderNotice from './HeaderNotice'
export default
{
  emits: ['set-layout'],
  components:
  {
    Breadcrumb,
    TopNav,
    TopBar,
    Logo,
    Hamburger,
    Screenfull,
    SizeSelect,
    HeaderSearch,
    RuoYiGit,
    RuoYiDoc,
    HeaderNotice,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.appStore = useAppStore()
    componentData.userStore = useUserStore()
    componentData.lockStore = useLockStore()
    componentData.settingsStore = useSettingsStore()
    return componentData
  },
  computed:
  {
    /**
     * 计算navbar的动态类名
     * @returns {unknown} 模板绑定结果
     */
    navbarClass()
    {
      return 'nav' + this.settingsStore.navType
    },
  },
  methods:
  {
    /**
     * 切换侧边栏
     */
    toggleSideBar()
    {
      this.appStore.toggleSideBar()
    },
    /**
     * 处理命令
     * @param {unknown} command - 命令
     */
    handleCommand(command)
    {
      switch (command)
      {
        case 'setLayout':
          this.setLayout()
          break
        case 'lockScreen':
          this.lockScreen()
          break
        case 'logout':
          this.logout()
          break
        default:
          break
      }
    },
    /**
     * 退出登录
     */
    logout()
    {
      ElMessageBox.confirm('确定注销并退出系统吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
        .then(() =>
        {
          this.userStore.logOut().then(() =>
          {
            location.href = '/index'
          })
        })
        .catch(() =>
        {
        })
    },
    /**
     * 设置布局
     */
    setLayout()
    {
      this.$emit('set-layout')
    },
    /**
     * 锁屏Screen
     */
    lockScreen()
    {
      const currentPath = this.$route.fullPath
      this.lockStore.lockScreen(currentPath)
      this.$router.push('/lock')
    },
    /**
     * 切换主题
     * @param {Object} event - 事件
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async toggleTheme(event)
    {
      const x = event?.clientX || window.innerWidth / 2
      const y = event?.clientY || window.innerHeight / 2
      const wasDark = this.settingsStore.isDark
      const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const isSupported = document.startViewTransition && !isReducedMotion
      if (!isSupported)
      {
        this.settingsStore.toggleTheme()
        return
      }
      try
      {
        const transition = document.startViewTransition(async () =>
        {
          await new Promise((resolve) => setTimeout(resolve, 10))
          this.settingsStore.toggleTheme()
          await nextTick()
        })
        await transition.ready
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        )
        const clipPath = [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
        document.documentElement.animate(
          {
            clipPath: !wasDark ? [...clipPath].reverse() : clipPath,
          },
          {
            duration: 650,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'forwards',
            pseudoElement: !wasDark ? '::view-transition-old(root)' : '::view-transition-new(root)',
          }
        )
        await transition.finished
      }
      catch (error)
      {
        console.warn('View transition failed, falling back to immediate toggle:', error)
        this.settingsStore.toggleTheme()
      }
    },
  },
}
</script>
