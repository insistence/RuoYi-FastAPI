<style lang="scss" scoped>
@charset "UTF-8";
.app-main { position: relative; overflow: hidden; width: 100%; min-height: calc(100vh - 50px); }
.fixed-header + .app-main { overflow-y: auto; height: calc(100vh - 50px); min-height: 0px; scrollbar-gutter: auto; }
.app-main:has(.copyright) { padding-bottom: 36px; }
.fixed-header + .app-main { margin-top: 50px; }
.hasTagsView .app-main { min-height: calc(100vh - 84px); }
.hasTagsView .fixed-header + .app-main { height: calc(100vh - 84px); min-height: 0px; margin-top: 84px; }
@media screen and (max-width: 991px) {
  .fixed-header + .app-main { padding-bottom: max(60px, constant(safe-area-inset-bottom) + 40px); padding-bottom: max(60px, env(safe-area-inset-bottom) + 40px); overscroll-behavior-y: none; }
  .hasTagsView .fixed-header + .app-main { padding-bottom: max(60px, constant(safe-area-inset-bottom) + 40px); padding-bottom: max(60px, env(safe-area-inset-bottom) + 40px); overscroll-behavior-y: none; }
}
@supports (-webkit-touch-callout: none) {
  @media screen and (max-width: 991px) {
    .fixed-header + .app-main { height: calc(100svh - 50px); height: calc(100dvh - 50px); padding-bottom: max(17px, constant(safe-area-inset-bottom) + 10px); padding-bottom: max(17px, env(safe-area-inset-bottom) + 10px); }
    .hasTagsView .fixed-header + .app-main { height: calc(100svh - 84px); height: calc(100dvh - 84px); padding-bottom: max(17px, constant(safe-area-inset-bottom) + 10px); padding-bottom: max(17px, env(safe-area-inset-bottom) + 10px); }
  }
}
:global(::-webkit-scrollbar) { width: 6px; height: 6px; }
:global(::-webkit-scrollbar-track) { background-color: #f1f1f1; }
:global(::-webkit-scrollbar-thumb) { background-color: #c0c0c0; border-radius: 3px; }
</style>

<template>
  <section class="app-main">
    <router-view v-slot="{ Component, route }">
      <transition name="fade-transform" mode="out-in">
        <keep-alive :include="tagsViewStore.cachedViews">
          <component
            :key="route.path"
            v-if="!route.meta.link"
            :is="Component" />
        </keep-alive>
      </transition>
    </router-view>
    <iframe-toggle />
    <copyright />
  </section>
</template>

<script>
/**
 * 组件名称：AppMain
 * 功能说明：布局 / 组件 / 应用Main组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} tagsViewStore - 页签查看状态仓库
 *
 * 事件说明：
 * @event addIframe - 添加内嵌页面
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import copyright from './Copyright/index'
import iframeToggle from './IframeToggle/index'
import useTagsViewStore from '@/store/modules/tagsView'
export default
{
  components:
  {
    copyright,
    iframeToggle,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.tagsViewStore = useTagsViewStore()
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.$watch(
      () =>
      {
        this.addIframe()
      },
      () =>
      {
      }
    )
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.addIframe()
  },
  methods:
  {
    /**
     * 添加内嵌页面
     */
    addIframe()
    {
      if (this.$route.meta.link)
      {
        useTagsViewStore().addIframeView(this.$route)
      }
    },
  },
}
</script>
