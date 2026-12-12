<style lang="scss" scoped>
@use '@/assets/styles/mixin.scss' as mix;
@use '@/assets/styles/variables.module.scss' as vars;
.app-wrapper:after { display: table; clear: both; content: ""; }
.app-wrapper { position: relative; width: 100%; height: 100%; }
.app-wrapper.mobile.openSidebar { position: fixed; top: 0; }
.main-container:has(.fixed-header) { overflow: hidden; height: 100vh; }
.drawer-bg { position: absolute; top: 0; z-index: 999; width: 100%; height: 100%; background: #000; opacity: 0.3; }
.fixed-header { position: fixed; right: 0; top: 0; z-index: 9; width: calc(100% - 200px); transition: width 0.28s; }
.hideSidebar .fixed-header { width: calc(100% - 54px); }
.sidebarHide .fixed-header { width: 100%; }
.mobile .fixed-header { width: 100%; }
</style>

<template>
  <div
    class="app-wrapper"
    :class="classObj"
    :style="appWrapperStyle">
    <div
      class="drawer-bg"
      v-if="drawerBgVisible"
      @click="handleClickOutside" />
    <sidebar class="sidebar-container" v-if="!sidebar.hide" />
    <div class="main-container" :class="mainContainerClass">
      <div :class="fixedHeaderClass">
        <navbar @set-layout="setLayout" />
        <tags-view v-if="needTagsView" />
      </div>
      <app-main />
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}  settingsStore - 设置状态仓库
 * @data {unknown} width         - 宽度
 * @data {unknown} height        - 高度
 * @data {Number}  WIDTH         - WIDTH
 *
 * 事件说明：
 * @event handleClickOutside - 处理点击外部
 * @event setLayout          - 设置布局
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { useWindowSize } from '@vueuse/core'
import Sidebar from './components/Sidebar/index.vue'
import { AppMain, Navbar, Settings, TagsView } from './components'
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'
export default
{
  components:
  {
    Sidebar,
    AppMain,
    Navbar,
    Settings,
    TagsView,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.settingsStore = useSettingsStore()
    const { width, height } = useWindowSize()
    componentData.width = width
    componentData.height = height
    componentData.WIDTH = 992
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
     * 侧边栏
     * @returns {unknown} 当前处理结果
     */
    sidebar()
    {
      return useAppStore().sidebar
    },
    /**
     * 设备类型
     * @returns {unknown} 当前处理结果
     */
    device()
    {
      return useAppStore().device
    },
    /**
     * Need页签查看
     * @returns {unknown} 当前处理结果
     */
    needTagsView()
    {
      return this.settingsStore.tagsView
    },
    /**
     * Fixed头部
     * @returns {unknown} 当前处理结果
     */
    fixedHeader()
    {
      return this.settingsStore.fixedHeader
    },
    /**
     * 类名对象
     * @returns {Object} 处理后得到的对象
     */
    classObj()
    {
      return {
        hideSidebar: !this.sidebar.opened,
        openSidebar: this.sidebar.opened,
        withoutAnimation: this.sidebar.withoutAnimation,
        mobile: this.device === 'mobile',
      }
    },
    /**
     * 提供 device 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.device
    },
    /**
     * 计算app-容器的动态样式
     * @returns {Object} 模板绑定结果
     */
    appWrapperStyle()
    {
      return {
        '--current-color': this.theme,
        '--current-color-light': this.theme + '1a',
        '--current-color-dark-bg': this.theme + '33',
      }
    },
    /**
     * 计算drawer-bg的显示条件
     * @returns {unknown} 模板绑定结果
     */
    drawerBgVisible()
    {
      return this.device === 'mobile' && this.sidebar.opened
    },
    /**
     * 计算main-container的动态类名
     * @returns {Object} 模板绑定结果
     */
    mainContainerClass()
    {
      return {
        hasTagsView: this.needTagsView,
        sidebarHide: this.sidebar.hide,
      }
    },
    /**
     * 计算div的动态类名
     * @returns {Object} 模板绑定结果
     */
    fixedHeaderClass()
    {
      return {
        'fixed-header': this.fixedHeader,
      }
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 device 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          if (this.device === 'mobile' && this.sidebar.opened)
          {
            useAppStore().closeSideBar({
              withoutAnimation: false,
            })
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.$watch(
      () =>
      {
        if (this.width - 1 < this.WIDTH)
        {
          useAppStore().toggleDevice('mobile')
          useAppStore().closeSideBar({
            withoutAnimation: true,
          })
        }
        else
        {
          useAppStore().toggleDevice('desktop')
        }
      },
      () =>
      {
      }
    )
  },
  methods:
  {
    /**
     * 处理点击外部
     */
    handleClickOutside()
    {
      useAppStore().closeSideBar({
        withoutAnimation: false,
      })
    },
    /**
     * 设置布局
     */
    setLayout()
    {
      this.$refs.settingRef.openSetting()
    },
  },
}
</script>
