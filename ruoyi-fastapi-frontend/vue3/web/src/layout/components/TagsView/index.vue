<style lang="scss" scoped>
.tags-view-container { display: flex; overflow: hidden; width: 100%; height: 34px; border-bottom: 1px solid var(--tags-item-border, #d8dce5); background: var(--tags-bg, #fff); align-items: center; }
.tags-view-container .tags-nav-btn { display: flex; width: 28px; height: 34px; font-size: 13px; color: #71717a; flex-shrink: 0; align-items: center; justify-content: center; cursor: pointer; user-select: none; transition: background 0.15s, color 0.15s; }
.tags-view-container .tags-nav-btn:hover:not(.disabled) { background: #f0f2f5; color: #303133; }
.tags-view-container .tags-nav-btn.disabled { color: #c0c4cc; cursor: not-allowed; }
.tags-view-container .tags-nav-btn--left { border-right: 1px solid var(--tags-item-border, #d8dce5); }
.tags-view-container .tags-nav-btn--right { border-left: 1px solid var(--tags-item-border, #d8dce5); }
.tags-view-container .tags-view-wrapper { min-width: 0; height: 100%; flex: 1; }
.tags-view-container .tags-view-wrapper .tags-view-item { position: relative; display: inline-flex; height: 26px; padding: 0 8px; padding-top: 2px !important; border: 1px solid var(--tags-item-border, #d8dce5); margin-left: 5px; background: var(--tags-item-bg, #fff); font-size: 12px; color: var(--tags-item-text, #495060); vertical-align: middle; text-decoration: none; border-radius: 3px; align-items: center; cursor: pointer; line-height: 26px; }
.tags-view-container .tags-view-wrapper .tags-view-item:first-of-type { margin-left: 6px; }
.tags-view-container .tags-view-wrapper .tags-view-item:last-of-type { margin-right: 15px; }
.tags-view-container:not(.tags-view-container--chrome) .tags-view-wrapper .tags-view-item.active { border-color: #42b983; background-color: #42b983; color: #fff; }
.tags-view-container:not(.tags-view-container--chrome) .tags-view-wrapper .tags-view-item.active::before { position: relative; display: inline-block; width: 8px; height: 8px; margin-right: 5px; background: #fff; content: ""; border-radius: 50%; }
.tags-view-container:not(.tags-view-container--chrome) .tags-view-wrapper .tags-view-item.active.has-icon::before { content: none !important; }
.tags-view-container .tags-action-dropdown { display: flex; flex-shrink: 0; align-items: center; }
.tags-view-container .tags-action-btn { display: flex; width: 28px; height: 34px; border-left: 1px solid var(--tags-item-border, #d8dce5); font-size: 13px; color: #71717a; align-items: center; justify-content: center; cursor: pointer; user-select: none; transition: background 0.15s, color 0.15s; }
.tags-view-container .tags-action-btn:hover { background: #f0f2f5; color: #303133; }
.tags-view-container .tags-refresh-btn { width: 60px; }
.tags-view-container .contextmenu { position: fixed; z-index: 3000; padding: 5px 0; border: 1px solid var(--el-border-color-light, #e4e7ed); margin: 0; background: var(--el-bg-color-overlay, #fff); font-size: 12px; font-weight: 400; color: var(--tags-item-text, #333); box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, 0.3); border-radius: 4px; list-style-type: none; }
.tags-view-container .contextmenu li { padding: 7px 16px; margin: 0; cursor: pointer; }
.tags-view-container .contextmenu li:hover { background: var(--tags-item-hover, #eee); }
.tags-view-container.tags-view-container--chrome { overflow: visible; border-bottom: 1px solid var(--chrome-strip-border); background: var(--chrome-strip-bg); --chrome-strip-bg: #ffffff; --chrome-strip-border: var(--el-border-color-lighter, #e4e7ed); --chrome-tab-active-bg: var(--el-color-primary-light-9); --chrome-tab-text: var(--el-text-color-regular, #606266); --chrome-tab-text-active: var(--el-color-primary); --chrome-wing-r: 10px; align-items: flex-end; }
.tags-view-container.tags-view-container--chrome .tags-nav-btn { height: auto; min-height: 34px; border-color: var(--chrome-strip-border); align-self: stretch; }
.tags-view-container.tags-view-container--chrome .tags-action-btn { border-color: var(--chrome-strip-border); }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item { position: relative; display: inline-flex !important; z-index: 1; height: 30px; min-height: 30px; padding: 0 12px; padding-top: 0 !important; border: none !important; margin: 0 0 -1px; background: transparent !important; font-size: 13px; font-weight: 400; color: var(--chrome-tab-text); box-shadow: none !important; border-radius: 0; align-items: center; justify-content: center; line-height: 1.2; transition: background 0.12s ease, color 0.12s ease, border-radius 0.12s ease; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item::before, .tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item::after { position: absolute; display: block !important; bottom: 0; width: var(--chrome-wing-r); height: var(--chrome-wing-r); margin: 0 !important; background: transparent !important; content: "" !important; border-radius: 0 !important; pointer-events: none; transition: box-shadow 0.12s ease; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item::before { left: calc(-1 * var(--chrome-wing-r)); border-bottom-right-radius: var(--chrome-wing-r) !important; box-shadow: none; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item::after { right: calc(-1 * var(--chrome-wing-r)); border-bottom-left-radius: var(--chrome-wing-r) !important; box-shadow: none; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item:first-of-type { margin-left: 6px; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item:last-of-type { margin-right: 10px; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item:not(.active) + .tags-view-item:not(.active) { padding-left: 11px; border-left: 1px solid var(--el-border-color-lighter, #e4e7ed); }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item:hover:not(.active) { background: var(--el-fill-color-light, #f5f7fa) !important; color: var(--el-text-color-primary, #303133); border-radius: 6px 6px 0 0; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item.active { height: 31px; min-height: 31px; padding: 0 14px; border: none !important; background: var(--chrome-tab-active-bg) !important; font-weight: 500; color: var(--chrome-tab-text-active) !important; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06); border-radius: var(--chrome-wing-r) var(--chrome-wing-r) 0 0; }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item.active::before { box-shadow: calc(var(--chrome-wing-r) * 0.5) calc(var(--chrome-wing-r) * 0.5) 0 calc(var(--chrome-wing-r) * 0.5) var(--chrome-tab-active-bg); }
.tags-view-container.tags-view-container--chrome .tags-view-wrapper .tags-view-item.active::after { box-shadow: calc(var(--chrome-wing-r) * -0.5) calc(var(--chrome-wing-r) * 0.5) 0 calc(var(--chrome-wing-r) * 0.5) var(--chrome-tab-active-bg); }
@charset "UTF-8";
:global(.tags-view-wrapper .tags-view-item .tags-close-btn) { display: inline-flex; width: 16px; height: 16px; margin-left: 4px; border-radius: 50%; align-items: center; justify-content: center; transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1); cursor: pointer; }
:global(.tags-view-wrapper .tags-view-item .tags-close-btn .el-icon-close) { display: inline-flex; width: 1em; height: 1em; vertical-align: 0; line-height: 1; align-items: center; justify-content: center; }
:global(.tags-view-wrapper .tags-view-item .tags-close-btn:hover) { background-color: var(--tags-close-hover, #b4bccc); }
:global(.tags-view-wrapper .tags-view-item .tags-close-btn:hover .el-icon-close) { color: #fff; }
:global(.main-container.fullscreen-mode) { position: fixed; left: 0; top: 0; overflow: hidden; width: 100vw; height: 100vh; margin-left: 0 !important; transition: none !important; }
:global(.main-container.fullscreen-mode .fixed-header) { position: fixed; display: block !important; left: 0; right: 0; top: 0; z-index: 1000; width: 100% !important; transition: none !important; }
:global(.main-container.fullscreen-mode .fixed-header .navbar) { display: none !important; }
:global(.main-container.fullscreen-mode .app-main) { position: fixed; left: 0; right: 0; top: 34px; bottom: 0; overflow: auto; height: calc(100vh - 34px) !important; min-height: calc(100vh - 34px) !important; padding: 0 !important; margin: 0 !important; }
</style>

<template>
  <div
    class="tags-view-container"
    :class="tagsViewContainerClass"
    id="tags-view-container">
    <!-- 左切换箭头 -->
    <span
      class="tags-nav-btn tags-nav-btn--left"
      :class="tagsNavBtnClass"
      @click="scrollLeft">
      <el-icon><arrow-left /></el-icon>
    </span>

    <!-- 标签滚动区 -->
    <scroll-pane
      ref="scrollPaneRef"
      class="tags-view-wrapper"
      @scroll="handleScroll"
      @update-arrows="updateArrowState">
      <router-link
        class="tags-view-item"
        :class="getTagsViewItemClass(tag)"
        :key="tag.path"
        v-for="tag in visitedViews"
        :style="tagActiveStyle(tag)"
        :data-path="tag.path"
        :to="{ path: tag.path, query: tag.query, fullPath: tag.fullPath }"
        @click.middle="!isAffix(tag) ? closeSelectedTag(tag) : ''"
        @contextmenu.prevent="openMenu(tag, $event)">
        <svg-icon
          v-if="getTagsIconTagVisible(tag)"
          style="margin-right: 3px"
          :icon-class="tag.meta.icon" />
        {{ tag.title }}
        <span
          class="tags-close-btn"
          v-if="!isAffix(tag)"
          @click.prevent.stop="closeSelectedTag(tag)">
          <close class="el-icon-close" />
        </span>
      </router-link>
    </scroll-pane>

    <!-- 右切换箭头 -->
    <span
      class="tags-nav-btn tags-nav-btn--right"
      :class="tagsNavBtnClass2"
      @click="scrollRight">
      <el-icon><arrow-right /></el-icon>
    </span>

    <!-- 下拉操作菜单 -->
    <el-dropdown
      class="tags-action-dropdown"
      trigger="click"
      placement="bottom-end"
      @command="handleDropdownCommand">
      <span class="tags-action-btn">
        <el-icon><arrow-down /></el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu class="tags-dropdown-menu">
          <el-dropdown-item v-if="!isAffix(selectedDropdownTag)" command="close"><close
                                                                                   style="width: 1em; height: 1em" />关闭当前</el-dropdown-item>
          <el-dropdown-item command="closeOthers"><circle-close style="width: 1em; height: 1em" />关闭其他</el-dropdown-item>
          <el-dropdown-item command="closeLeft" :disabled="isFirstView()"><back
                                                                            style="width: 1em; height: 1em" />关闭左侧</el-dropdown-item>
          <el-dropdown-item command="closeRight" :disabled="isLastView()"><right
                                                                            style="width: 1em; height: 1em" />关闭右侧</el-dropdown-item>
          <el-dropdown-item command="closeAll"><circle-close style="width: 1em; height: 1em" />全部关闭</el-dropdown-item>
          <el-dropdown-item command="fullscreen" divided><full-screen
                                                           style="width: 1em; height: 1em" />全屏显示</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <!-- 刷新按钮 -->
    <span
      class="tags-action-btn tags-refresh-btn"
      title="刷新页面"
      @click="refreshSelectedTag(selectedDropdownTag)">
      <el-icon><refresh-right /></el-icon> 刷新
    </span>

    <!-- 右键上下文菜单 -->
    <ul
      class="contextmenu"
      :style="contextmenuStyle"
      v-show="visible">
      <li @click="refreshSelectedTag(selectedTag)">
        <refresh-right style="width: 1em; height: 1em" />刷新页面
      </li>
      <li v-if="!isAffix(selectedTag)" @click="closeSelectedTag(selectedTag)">
        <close style="width: 1em; height: 1em" />关闭当前
      </li>
      <li @click="closeOthersTags"><circle-close style="width: 1em; height: 1em" />关闭其他</li>
      <li v-if="!isFirstView()" @click="closeLeftTags">
        <back style="width: 1em; height: 1em" />关闭左侧
      </li>
      <li v-if="!isLastView()" @click="closeRightTags">
        <right style="width: 1em; height: 1em" />关闭右侧
      </li>
      <li @click="closeAllTags(selectedTag)">
        <circle-close style="width: 1em; height: 1em" />全部关闭
      </li>
    </ul>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / 页签查看 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible        - 显示状态
 * @data {Number}  top            - 顶部
 * @data {Number}  left           - 左侧
 * @data {Object}  selectedTag    - 选中标签
 * @data {Array}   affixTags      - 固定页签页签
 * @data {Boolean} canScrollLeft  - 能否滚动左侧
 * @data {Boolean} canScrollRight - 能否滚动右侧
 * @data {Boolean} isFullscreen   - 是否全屏
 * @data {Object}  settingsStore  - 设置状态仓库
 *
 * 事件说明：
 * @event isActive              - 判断激活
 * @event tagActiveStyle        - 标签激活样式
 * @event isAffix               - 判断固定页签
 * @event isFirstView           - 判断First查看
 * @event isLastView            - 判断最近查看
 * @event filterAffixTags       - 筛选固定页签页签
 * @event initTags              - 初始化页签
 * @event addTags               - 添加页签
 * @event moveToCurrentTag      - Move目标当前标签
 * @event scrollLeft            - 滚动左侧
 * @event scrollRight           - 滚动右侧
 * @event updateArrowState      - 更新Arrow状态
 * @event toggleFullscreen      - 切换全屏
 * @event onFullscreenChange    - 处理全屏变更
 * @event handleDropdownCommand - 处理Dropdown命令
 * @event refreshSelectedTag    - 刷新选中标签
 * @event closeSelectedTag      - 关闭选中标签
 * @event closeRightTags        - 关闭右侧页签
 * @event closeLeftTags         - 关闭左侧页签
 * @event closeOthersTags       - 关闭Others页签
 * @event closeAllTags          - 关闭全部页签
 * @event toLastView            - 目标最近查看
 * @event openMenu              - 打开菜单
 * @event closeMenu             - 关闭菜单
 * @event handleScroll          - 处理滚动
 * @event getTagsViewItemClass  - 计算tags-view-项目的动态类名
 * @event getTagsIconTagVisible - 计算SVG图标-icon的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import ScrollPane from './ScrollPane'
import { getNormalPath } from '@/utils/ruoyi'
import useTagsViewStore from '@/store/modules/tagsView'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'
export default
{
  components:
  {
    ScrollPane,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.top = 0
    componentData.left = 0
    componentData.selectedTag = {}
    componentData.affixTags = []
    componentData.canScrollLeft = false
    componentData.canScrollRight = false
    componentData.isFullscreen = false
    componentData.settingsStore = useSettingsStore()
    return componentData
  },
  computed:
  {
    /**
     * 已访问页面
     * @returns {unknown} 当前处理结果
     */
    visitedViews()
    {
      return useTagsViewStore().visitedViews
    },
    /**
     * 路由集合
     * @returns {unknown} 当前处理结果
     */
    routes()
    {
      return usePermissionStore().routes
    },
    /**
     * 主题
     * @returns {unknown} 当前处理结果
     */
    theme()
    {
      return useSettingsStore().theme
    },
    /**
     * 页签图标
     * @returns {unknown} 当前处理结果
     */
    tagsIcon()
    {
      return useSettingsStore().tagsIcon
    },
    /**
     * 页签查看持久化
     * @returns {unknown} 当前处理结果
     */
    tagsViewPersist()
    {
      return useSettingsStore().tagsViewPersist
    },
    /**
     * 页签查看样式
     * @returns {unknown} 当前处理结果
     */
    tagsViewStyle()
    {
      return useSettingsStore().tagsViewStyle
    },
    /**
     * 选中Dropdown标签
     * @returns {unknown} 当前处理结果
     */
    selectedDropdownTag()
    {
      return this.visitedViews.find((v) => this.isActive(v)) || {}
    },
    /**
     * 提供 $route 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$route
    },
    /**
     * 提供 visible 的监听值
     * @returns {Boolean} 是否满足对应条件
     */
    watchSource2()
    {
      return this.visible
    },
    /**
     * 提供 visitedViews 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource3()
    {
      return this.visitedViews
    },
    /**
     * 计算tags-view-container的动态类名
     * @returns {Object} 模板绑定结果
     */
    tagsViewContainerClass()
    {
      return {
        'tags-view-container--chrome': this.tagsViewStyle === 'chrome',
      }
    },
    /**
     * 计算tags-nav-btn的动态类名
     * @returns {Object} 模板绑定结果
     */
    tagsNavBtnClass()
    {
      return {
        disabled: !this.canScrollLeft,
      }
    },
    /**
     * 计算tags-nav-btn的动态类名
     * @returns {Object} 模板绑定结果
     */
    tagsNavBtnClass2()
    {
      return {
        disabled: !this.canScrollRight,
      }
    },
    /**
     * 计算contextmenu的动态样式
     * @returns {Object} 模板绑定结果
     */
    contextmenuStyle()
    {
      return {
        left: this.left + 'px',
        top: this.top + 'px',
      }
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $route 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          this.addTags()
          this.moveToCurrentTag()
        })(newValue, oldValue, onCleanup)
      },
      deep: true,
    },
    watchSource2:
    {
      /**
       * 响应 visible 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((value) =>
        {
          if (value)
          {
            document.body.addEventListener('click', this.closeMenu)
          }
          else
          {
            document.body.removeEventListener('click', this.closeMenu)
          }
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource3:
    {
      /**
       * 响应 visitedViews 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() =>
        {
          nextTick(() => this.updateArrowState())
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.initTags()
    this.addTags()
    window.addEventListener('resize', this.updateArrowState)
    document.addEventListener('fullscreenchange', this.onFullscreenChange)
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    window.removeEventListener('resize', this.updateArrowState)
    document.removeEventListener('fullscreenchange', this.onFullscreenChange)
  },
  methods:
  {
    /**
     * 判断激活
     * @param {unknown} r - R
     * @returns {Boolean} 是否满足对应条件
     */
    isActive(r)
    {
      return r.path === this.$route.path
    },
    /**
     * 标签激活样式
     * @param {unknown} tag - 标签
     * @returns {Object} 处理后得到的对象
     */
    tagActiveStyle(tag)
    {
      if (!this.isActive(tag) || this.tagsViewStyle !== 'card') return {}
      return {
        'background-color': this.theme,
        'border-color': this.theme,
      }
    },
    /**
     * 判断固定页签
     * @param {unknown} tag - 标签
     * @returns {unknown} 当前处理结果
     */
    isAffix(tag)
    {
      return tag && tag.meta && tag.meta.affix
    },
    /**
     * 判断First查看
     * @returns {unknown} 当前处理结果
     */
    isFirstView()
    {
      try
      {
        const tag =
          this.selectedTag && this.selectedTag.fullPath
            ? this.selectedTag
            : this.selectedDropdownTag
        return tag.fullPath === '/index' || tag.fullPath === this.visitedViews[1].fullPath
      }
      catch (err)
      {
        return false
      }
    },
    /**
     * 判断最近查看
     * @returns {Boolean} 是否满足对应条件
     */
    isLastView()
    {
      try
      {
        const tag =
          this.selectedTag && this.selectedTag.fullPath
            ? this.selectedTag
            : this.selectedDropdownTag
        return tag.fullPath === this.visitedViews[this.visitedViews.length - 1].fullPath
      }
      catch (err)
      {
        return false
      }
    },
    /**
     * 筛选固定页签页签
     * @param {unknown} routes - 路由集合
     * @param {String} basePath - 基础路径
     * @returns {Array} 处理后得到的列表
     */
    filterAffixTags(routes, basePath = '')
    {
      let tags = []
      routes.forEach((route) =>
      {
        if (route.meta && route.meta.affix)
        {
          const tagPath = getNormalPath(`${basePath}/${route.path}`)
          tags.push({
            fullPath: tagPath,
            path: tagPath,
            name: route.name,
            meta: {
              ...route.meta,
            },
          })
        }
        if (route.children)
        {
          const tempTags = this.filterAffixTags(route.children, route.path)
          if (tempTags.length >= 1)
          {
            tags = [...tags, ...tempTags]
          }
        }
      })
      return tags
    },
    /**
     * 初始化页签
     */
    initTags()
    {
      if (this.tagsViewPersist)
      {
        useTagsViewStore().loadPersistedViews()
      }
      const res = this.filterAffixTags(this.routes)
      this.affixTags = res
      for (const tag of res)
      {
        if (tag.name)
        {
          useTagsViewStore().addAffixView(tag)
        }
      }
    },
    /**
     * 添加页签
     */
    addTags()
    {
      const { name } = this.$route
      if (name)
      {
        useTagsViewStore().addView(this.$route)
      }
    },
    /**
     * Move目标当前标签
     */
    moveToCurrentTag()
    {
      nextTick(() =>
      {
        for (const r of this.visitedViews)
        {
          if (r.path === this.$route.path)
          {
            this.$refs.scrollPaneRef.moveToTarget(r)
            if (r.fullPath !== this.$route.fullPath)
            {
              useTagsViewStore().updateVisitedView(this.$route)
            }
          }
        }
      })
    },
    /**
     * 滚动左侧
     */
    scrollLeft()
    {
      if (!this.canScrollLeft) return
      this.$refs.scrollPaneRef.scrollToStart()
    },
    /**
     * 滚动右侧
     */
    scrollRight()
    {
      if (!this.canScrollRight) return
      this.$refs.scrollPaneRef.scrollToEnd()
    },
    /**
     * 更新Arrow状态
     */
    updateArrowState()
    {
      nextTick(() =>
      {
        if (this.$refs.scrollPaneRef)
        {
          const state = this.$refs.scrollPaneRef.getScrollState()
          this.canScrollLeft = state.canLeft
          this.canScrollRight = state.canRight
        }
      })
    },
    /**
     * 切换全屏
     */
    toggleFullscreen()
    {
      if (!document.fullscreenElement)
      {
        const appMain = document.querySelector('.app-main')
        if (appMain)
        {
          appMain.requestFullscreen()
        }
      }
      else
      {
        document.exitFullscreen()
      }
    },
    /**
     * 处理全屏变更
     */
    onFullscreenChange()
    {
      this.isFullscreen = !!document.fullscreenElement
      const appMain = document.querySelector('.app-main')
      if (appMain && !this.settingsStore.isDark)
      {
        appMain.style.backgroundColor = document.fullscreenElement ? '#fff' : ''
        appMain.style.overflowY = document.fullscreenElement ? 'auto' : ''
      }
    },
    /**
     * 处理Dropdown命令
     * @param {unknown} command - 命令
     */
    handleDropdownCommand(command)
    {
      const tag = this.selectedDropdownTag
      this.selectedTag = tag
      switch (command)
      {
        case 'refresh':
          this.refreshSelectedTag(tag)
          break
        case 'fullscreen':
          this.toggleFullscreen()
          break
        case 'close':
          this.closeSelectedTag(tag)
          break
        case 'closeOthers':
          this.closeOthersTags()
          break
        case 'closeLeft':
          this.closeLeftTags()
          break
        case 'closeRight':
          this.closeRightTags()
          break
        case 'closeAll':
          this.closeAllTags(tag)
          break
      }
    },
    /**
     * 刷新选中标签
     * @param {unknown} view - 查看
     */
    refreshSelectedTag(view)
    {
      this.$tab.refreshPage(view)
      if (this.$route.meta.link)
      {
        useTagsViewStore().delIframeView(this.$route)
      }
    },
    /**
     * 关闭选中标签
     * @param {unknown} view - 查看
     */
    closeSelectedTag(view)
    {
      this.$tab.closePage(view).then(({ visitedViews }) =>
      {
        if (this.isActive(view))
        {
          this.toLastView(visitedViews, view)
        }
      })
    },
    /**
     * 关闭右侧页签
     */
    closeRightTags()
    {
      this.$tab.closeRightPage(this.selectedTag).then((visitedViews) =>
      {
        if (!visitedViews.find((i) => i.fullPath === this.$route.fullPath))
        {
          this.toLastView(visitedViews)
        }
      })
    },
    /**
     * 关闭左侧页签
     */
    closeLeftTags()
    {
      this.$tab.closeLeftPage(this.selectedTag).then((visitedViews) =>
      {
        if (!visitedViews.find((i) => i.fullPath === this.$route.fullPath))
        {
          this.toLastView(visitedViews)
        }
      })
    },
    /**
     * 关闭Others页签
     */
    closeOthersTags()
    {
      this.$router.push(this.selectedTag).catch(() =>
      {
      })
      this.$tab.closeOtherPage(this.selectedTag).then(() =>
      {
        this.moveToCurrentTag()
      })
    },
    /**
     * 关闭全部页签
     * @param {unknown} view - 查看
     */
    closeAllTags(view)
    {
      this.$tab.closeAllPage().then(({ visitedViews }) =>
      {
        if (this.affixTags.some((tag) => tag.path === this.$route.path))
        {
          return
        }
        this.toLastView(visitedViews, view)
      })
    },
    /**
     * 目标最近查看
     * @param {unknown} visitedViews - 已访问页面
     * @param {unknown} view - 查看
     */
    toLastView(visitedViews, view)
    {
      const latestView = visitedViews.slice(-1)[0]
      if (latestView)
      {
        this.$router.push(latestView.fullPath)
      }
      else
      {
        if (view && view.name === 'Dashboard')
        {
          this.$router.replace({
            path: `/redirect${view.fullPath}`,
          })
        }
        else
        {
          this.$router.push('/')
        }
      }
    },
    /**
     * 打开菜单
     * @param {unknown} tag - 标签
     * @param {unknown} e - E
     */
    openMenu(tag, e)
    {
      this.left = e.clientX
      this.top = e.clientY
      this.visible = true
      this.selectedTag = tag
    },
    /**
     * 关闭菜单
     */
    closeMenu()
    {
      this.visible = false
    },
    /**
     * 处理滚动
     */
    handleScroll()
    {
      this.closeMenu()
      this.updateArrowState()
    },
    /**
     * 计算tags-view-项目的动态类名
     * @param {unknown} tag - 模板作用域中的标签
     * @returns {Object} 模板绑定结果
     */
    getTagsViewItemClass(tag)
    {
      return {
        active: this.isActive(tag),
        'has-icon': this.tagsIcon,
      }
    },
    /**
     * 计算SVG图标-icon的显示条件
     * @param {unknown} tag - 模板作用域中的标签
     * @returns {unknown} 模板绑定结果
     */
    getTagsIconTagVisible(tag)
    {
      return this.tagsIcon && tag.meta && tag.meta.icon && tag.meta.icon !== '#'
    },
  },
}
</script>
