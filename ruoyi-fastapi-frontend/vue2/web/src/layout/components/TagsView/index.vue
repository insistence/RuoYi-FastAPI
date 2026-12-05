<template>
  <div
    id="tags-view-container"
    class="tags-view-container"
    :class="{ 'tags-view-container--chrome': tagsViewStyle === 'chrome' }"
  >
    <!-- 左切换箭头 -->
    <button
      type="button"
      class="tags-nav-btn tags-nav-btn--left"
      :aria-label="$t('layout:tags.scrollLeft')"
      :disabled="!canScrollLeft"
      @click="scrollLeft"
    >
      <i class="el-icon-arrow-left" />
    </button>

    <!-- 标签滚动区 -->
    <scroll-pane
      ref="scrollPane"
      class="tags-view-wrapper"
      @scroll="handleScroll"
      @updateArrows="updateArrowState"
    >
      <router-link
        v-for="tag in visitedViews"
        ref="tag"
        :key="tag.path"
        :class="{ active: isActive(tag), 'has-icon': tagsIcon }"
        :to="tagLocation(tag)"
        class="tags-view-item"
        @click.middle.native="!isAffix(tag) ? closeSelectedTag(tag) : ''"
        @contextmenu.prevent.native="openMenu(tag, $event)"
      >
        <svg-icon
          v-if="tagsIcon && tag.meta && tag.meta.icon && tag.meta.icon !== '#'"
          :icon-class="tag.meta.icon"
          style="margin-right: 3px"
        />
        {{ tag.customTitle || $routeTitle(tag) }}
        <span
          v-if="!isAffix(tag)"
          class="tags-close-btn el-icon-close"
          role="button"
          tabindex="0"
          :aria-label="$t('layout:tags.close')"
          @keydown.enter.prevent.stop="closeSelectedTag(tag)"
          @keydown.space.prevent.stop="closeSelectedTag(tag)"
          @click.prevent.stop="closeSelectedTag(tag)"
        />
      </router-link>
    </scroll-pane>

    <!-- 右切换箭头 -->
    <button
      type="button"
      class="tags-nav-btn tags-nav-btn--right"
      :aria-label="$t('layout:tags.scrollRight')"
      :disabled="!canScrollRight"
      @click="scrollRight"
    >
      <i class="el-icon-arrow-right" />
    </button>

    <!-- 下拉操作菜单 -->
    <el-dropdown
      class="tags-action-dropdown"
      trigger="click"
      placement="bottom-end"
      @command="handleDropdownCommand"
    >
      <span class="tags-action-btn">
        <i class="el-icon-arrow-down" />
      </span>
      <el-dropdown-menu
        slot="dropdown"
        class="tags-dropdown-menu"
      >
        <el-dropdown-item
          v-if="!isAffix(selectedDropdownTag)"
          command="close"
          icon="el-icon-close"
          >{{ $t('layout:tags.close') }}</el-dropdown-item
        >
        <el-dropdown-item
          command="closeOthers"
          icon="el-icon-circle-close"
          >{{ $t('layout:tags.closeOthers') }}</el-dropdown-item
        >
        <el-dropdown-item
          command="closeLeft"
          :disabled="isFirstView()"
          icon="el-icon-back"
          >{{ $t('layout:tags.closeLeft') }}</el-dropdown-item
        >
        <el-dropdown-item
          command="closeRight"
          :disabled="isLastView()"
          icon="el-icon-right"
          >{{ $t('layout:tags.closeRight') }}</el-dropdown-item
        >
        <el-dropdown-item
          command="closeAll"
          icon="el-icon-circle-close"
          >{{ $t('layout:tags.closeAll') }}</el-dropdown-item
        >
        <el-dropdown-item
          command="fullscreen"
          divided
        >
          <template v-if="!isFullscreen"
            ><i class="el-icon-full-screen"></i>{{ $t('layout:tags.fullscreen') }}</template
          >
          <template v-else
            ><i class="el-icon-close"></i>{{ $t('layout:interface.exitFullScreen') }}</template
          >
        </el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>

    <!-- 刷新按钮 -->
    <button
      type="button"
      :aria-label="$t('layout:tags.refreshPage')"
      class="tags-action-btn tags-refresh-btn"
      :title="$t('layout:tags.refreshPage')"
      @click="refreshSelectedTag(selectedDropdownTag)"
    >
      <i class="el-icon-refresh-right" />
    </button>

    <!-- 右键上下文菜单 -->
    <ul
      v-show="visible"
      :style="{ left: left + 'px', top: top + 'px' }"
      class="contextmenu"
    >
      <li @click="refreshSelectedTag(selectedTag)">
        <i class="el-icon-refresh-right"></i> {{ $t('layout:tags.refreshPage') }}
      </li>
      <li
        v-if="!isAffix(selectedTag)"
        @click="closeSelectedTag(selectedTag)"
      >
        <i class="el-icon-close"></i> {{ $t('layout:tags.close') }}
      </li>
      <li @click="closeOthersTags">
        <i class="el-icon-circle-close"></i> {{ $t('layout:tags.closeOthers') }}
      </li>
      <li
        v-if="!isFirstView()"
        @click="closeLeftTags"
      >
        <i class="el-icon-back"></i> {{ $t('layout:tags.closeLeft') }}
      </li>
      <li
        v-if="!isLastView()"
        @click="closeRightTags"
      >
        <i class="el-icon-right"></i> {{ $t('layout:tags.closeRight') }}
      </li>
      <li @click="closeAllTags(selectedTag)">
        <i class="el-icon-circle-close"></i> {{ $t('layout:tags.closeAll') }}
      </li>
    </ul>
  </div>
</template>

<script lang="ts">
import Vue, { defineComponent } from 'vue'
import type { AppRouteRecord, VisitedView } from '@/types/router/types'
import store from '@/store'
import ScrollPane from './ScrollPane.vue'
import path from 'path'

export default defineComponent({
  components: { ScrollPane },
  data() {
    return {
      visible: false,
      top: 0,
      left: 0,
      selectedTag: this.$route as VisitedView,
      affixTags: [] as VisitedView[],
      canScrollLeft: false,
      canScrollRight: false,
      isFullscreen: false,
      hiddenElements: [] as { el: HTMLElement | null; originalDisplay: string }[],
    }
  },
  computed: {
    visitedViews(): VisitedView[] {
      return store.state.tagsView.visitedViews
    },
    routes(): AppRouteRecord[] {
      return store.state.permission.routes
    },
    tagsIcon() {
      return store.state.settings.tagsIcon
    },
    tagsViewStyle() {
      return store.state.settings.tagsViewStyle
    },
    selectedDropdownTag() {
      return this.visitedViews.find((v) => this.isActive(v)) || (this.$route as VisitedView)
    },
  },
  watch: {
    '$locale.locale'() {
      this.$nextTick(() => {
        this.moveToCurrentTag()
        this.updateArrowState()
      })
    },
    $route() {
      this.addTags()
      this.moveToCurrentTag()
    },
    visible(value: boolean) {
      if (value) {
        document.body.addEventListener('click', this.closeMenu)
      } else {
        document.body.removeEventListener('click', this.closeMenu)
      }
    },
    visitedViews() {
      this.$nextTick(() => {
        this.updateArrowState()
      })
    },
  },
  mounted() {
    this.initTags()
    this.addTags()
    window.addEventListener('resize', this.updateArrowState)
    window.addEventListener('keydown', this.handleKeyDown)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.updateArrowState)
    window.removeEventListener('keydown', this.handleKeyDown)
  },
  methods: {
    tagLocation(tag: VisitedView) {
      return { path: tag.path, query: tag.query, fullPath: tag.fullPath }
    },
    handleKeyDown(event: KeyboardEvent) {
      // 当按下Esc键且处于全屏状态时，退出全屏
      if (event.key === 'Escape' && this.isFullscreen) {
        this.toggleFullscreen()
      }
    },

    isActive(route: Pick<VisitedView, 'path'>) {
      return route.path === this.$route.path
    },

    isAffix(tag: VisitedView) {
      return tag && tag.meta && tag.meta.affix
    },
    isFirstView() {
      try {
        const tag =
          this.selectedTag && this.selectedTag.fullPath
            ? this.selectedTag
            : this.selectedDropdownTag
        return tag.fullPath === '/index' || tag.fullPath === this.visitedViews[1].fullPath
      } catch (err) {
        return false
      }
    },
    isLastView() {
      try {
        const tag =
          this.selectedTag && this.selectedTag.fullPath
            ? this.selectedTag
            : this.selectedDropdownTag
        return tag.fullPath === this.visitedViews[this.visitedViews.length - 1].fullPath
      } catch (err) {
        return false
      }
    },
    filterAffixTags(routes: AppRouteRecord[], basePath = '/'): VisitedView[] {
      let tags: VisitedView[] = []
      routes.forEach((route) => {
        if (route.meta && route.meta.affix) {
          const tagPath = path.resolve('/', basePath, route.path)
          tags.push({
            fullPath: tagPath,
            query: {},
            params: {},
            hash: '',
            path: tagPath,
            name: route.name,
            meta: { ...route.meta },
          })
        }
        if (route.children) {
          const tempTags = this.filterAffixTags(route.children, route.path)
          if (tempTags.length >= 1) {
            tags = [...tags, ...tempTags]
          }
        }
      })
      return tags
    },
    initTags() {
      if (store.state.settings.tagsViewPersist) {
        store.dispatch('tagsView/loadPersistedViews')
      }
      const affixTags = (this.affixTags = this.filterAffixTags(this.routes))
      for (const tag of affixTags) {
        if (tag.name) {
          store.dispatch('tagsView/addAffixView', tag)
        }
      }
    },
    addTags() {
      const { name } = this.$route
      if (name) {
        store.dispatch('tagsView/addView', this.$route)
      }
    },
    moveToCurrentTag() {
      const tags = (this.$refs.tag ?? []) as (Vue & { to: VisitedView; $el: HTMLElement })[]
      this.$nextTick(() => {
        for (const tag of tags) {
          if (tag.to.path === this.$route.path) {
            ;(this.$refs.scrollPane as InstanceType<typeof ScrollPane>).moveToTarget(tag)
            if (tag.to.fullPath !== this.$route.fullPath) {
              store.dispatch('tagsView/updateVisitedView', this.$route)
            }
            break
          }
        }
      })
    },
    scrollLeft() {
      if (!this.canScrollLeft) return
      ;(this.$refs.scrollPane as InstanceType<typeof ScrollPane>).scrollToStart()
    },
    scrollRight() {
      if (!this.canScrollRight) return
      ;(this.$refs.scrollPane as InstanceType<typeof ScrollPane>).scrollToEnd()
    },
    updateArrowState() {
      this.$nextTick(() => {
        if (this.$refs.scrollPane) {
          const state = (this.$refs.scrollPane as InstanceType<typeof ScrollPane>).getScrollState()
          this.canScrollLeft = state.canLeft
          this.canScrollRight = state.canRight
        }
      })
    },
    toggleFullscreen() {
      const mainContainer = document.querySelector<HTMLElement>('.main-container')
      const navbar = document.querySelector<HTMLElement>('.navbar')
      const sidebar = document.querySelector<HTMLElement>('.sidebar-container')
      if (!mainContainer) return

      if (!this.isFullscreen) {
        mainContainer.classList.add('fullscreen-mode')
        document.body.style.overflow = 'hidden'
        const elementsToHide = [
          { el: navbar, originalDisplay: (navbar && navbar.style.display) || '' },
          { el: sidebar, originalDisplay: (sidebar && sidebar.style.display) || '' },
        ]
        elementsToHide.forEach((item) => {
          if (item.el && item.el.style.display !== 'none') {
            item.originalDisplay = item.el.style.display
            item.el.style.display = 'none'
            this.hiddenElements.push(item)
          }
        })
        this.isFullscreen = true
      } else {
        mainContainer.classList.remove('fullscreen-mode')
        document.body.style.overflow = ''
        this.hiddenElements.forEach((item) => {
          if (item.el) {
            item.el.style.display = item.originalDisplay
          }
        })
        this.hiddenElements = []
        const btn = document.querySelector<HTMLElement>('.tags-action-btn')
        if (btn) btn.blur()
        this.isFullscreen = false
      }
    },
    handleDropdownCommand(command: string) {
      const tag = this.selectedDropdownTag
      this.selectedTag = tag
      switch (command) {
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
    refreshSelectedTag(view: VisitedView) {
      this.$tab.refreshPage(view)
      if (this.$route.meta?.link) {
        store.dispatch('tagsView/delIframeView', this.$route)
      }
    },
    closeSelectedTag(view: VisitedView) {
      this.$tab.closePage(view).then(({ visitedViews }) => {
        if (this.isActive(view)) {
          this.toLastView(visitedViews, view)
        }
      })
    },
    closeRightTags() {
      this.$tab.closeRightPage(this.selectedTag).then((visitedViews: VisitedView[]) => {
        if (!visitedViews.find((i) => i.fullPath === this.$route.fullPath)) {
          this.toLastView(visitedViews)
        }
      })
    },
    closeLeftTags() {
      this.$tab.closeLeftPage(this.selectedTag).then((visitedViews: VisitedView[]) => {
        if (!visitedViews.find((i) => i.fullPath === this.$route.fullPath)) {
          this.toLastView(visitedViews)
        }
      })
    },
    closeOthersTags() {
      this.$router.push(this.selectedTag.fullPath).catch(() => {})
      this.$tab.closeOtherPage(this.selectedTag).then(() => {
        this.moveToCurrentTag()
      })
    },
    closeAllTags(view: VisitedView) {
      this.$tab.closeAllPage().then(({ visitedViews }) => {
        if (this.affixTags.some((tag) => tag.path === this.$route.path)) {
          return
        }
        this.toLastView(visitedViews, view)
      })
    },
    toLastView(visitedViews: VisitedView[], view?: VisitedView) {
      const latestView = visitedViews.slice(-1)[0]
      if (latestView) {
        this.$router.push(latestView.fullPath)
      } else {
        if (view && view.name === 'Dashboard') {
          this.$router.replace({ path: '/redirect' + view.fullPath })
        } else {
          this.$router.push('/')
        }
      }
    },
    openMenu(tag: VisitedView, e: MouseEvent) {
      this.left = e.clientX
      this.top = e.clientY
      this.visible = true
      this.selectedTag = tag
    },
    closeMenu() {
      this.visible = false
    },
    handleScroll() {
      this.closeMenu()
      this.updateArrowState()
    },
  },
})
</script>

<style lang="scss" scoped>
$tags-bar-height: var(--shell-tabs-height, 40px);

.tags-view-container {
  height: $tags-bar-height;
  width: 100%;
  background: var(--ui-chrome, var(--ui-solid));
  border-bottom: 1px solid var(--ui-divider, var(--ui-divider));
  box-shadow: inset 0 -1px var(--ui-glass-edge, transparent);
  display: flex;
  align-items: center;
  overflow: hidden;

  $btn-width: var(--shell-tabs-height, 40px);
  $btn-color: var(--ui-text);
  $btn-hover-bg: var(--ui-control-hover);
  $btn-hover-color: var(--ui-text);
  $divider: 1px solid var(--ui-divider, var(--ui-divider));

  .tags-nav-btn,
  .tags-action-btn {
    border: 0;
    background: transparent;
    font-family: inherit;
    padding: 0;

    &:focus-visible {
      outline: 2px solid var(--ui-accent);
      outline-offset: -2px;
    }
  }

  .tags-nav-btn {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: $btn-width;
    height: $tags-bar-height;
    cursor: pointer;
    color: $btn-color;
    font-size: 13px;
    user-select: none;
    transition:
      background 0.15s,
      color 0.15s;

    &:hover:not(:disabled) {
      background: $btn-hover-bg;
      color: $btn-hover-color;
    }

    &:disabled {
      opacity: 0;
      width: 10px;
      pointer-events: none;
    }

    &--left {
      border-right: $divider;
    }
    &--right {
      border-left: $divider;
    }
  }

  .tags-view-wrapper {
    flex: 1;
    min-width: 0;
    height: 100%;

    .tags-view-item {
      display: inline-flex;
      align-items: center;
      position: relative;
      cursor: pointer;
      height: 30px;
      line-height: 30px;
      align-self: flex-end;
      border: 0;
      color: var(--ui-text);
      background: transparent;
      padding: 0 12px;
      font-size: 13px;
      margin-left: 2px;
      border-radius: 8px;
      text-decoration: none;
      vertical-align: middle;
      &:hover {
        background: var(--ui-control-hover);
      }

      &:first-of-type {
        margin-left: 6px;
      }
      &:last-of-type {
        margin-right: 15px;
      }
    }
  }

  &:not(.tags-view-container--chrome) .tags-view-wrapper .tags-view-item.active {
    background: var(--ui-accent-soft);
    color: var(--ui-accent);
    font-weight: 550;
  }

  .tags-action-dropdown {
    flex-shrink: 0;
    display: flex;
    align-items: center;
  }

  .tags-action-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: $btn-width;
    height: $tags-bar-height;
    cursor: pointer;
    color: $btn-color;
    font-size: 13px;
    border-left: $divider;
    user-select: none;
    transition:
      background 0.15s,
      color 0.15s;

    &:hover {
      background: $btn-hover-bg;
      color: $btn-hover-color;
    }
  }

  .contextmenu {
    margin: 0;
    background: var(--ui-solid, #fff);
    z-index: 3000;
    position: fixed;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: var(--tags-item-text, #333);
    box-shadow: var(--ui-glass-shadow);
    border: 1px solid var(--ui-divider, #e4e7ed);

    li {
      margin: 0;
      padding: 7px 16px;
      cursor: pointer;

      &:hover {
        background: var(--tags-item-hover, #eee);
      }
    }
  }

  &.tags-view-container--chrome {
    --chrome-strip-bg: var(--ui-chrome, var(--ui-solid));
    --chrome-strip-border: var(--ui-divider, var(--ui-divider));
    --chrome-tab-active-bg: var(--ui-accent-soft);
    --chrome-tab-text: var(--ui-text, #606266);
    --chrome-tab-text-active: var(--ui-accent);
    --chrome-wing-r: 10px;

    overflow: visible;
    background: var(--chrome-strip-bg);
    border-bottom: 1px solid var(--chrome-strip-border);
    align-items: flex-end;

    .tags-nav-btn {
      align-self: stretch;
      height: auto;
      min-height: $tags-bar-height;
      border-color: var(--chrome-strip-border);
    }

    .tags-action-btn {
      border-color: var(--chrome-strip-border);
    }

    .tags-view-wrapper {
      .tags-view-item {
        display: inline-flex !important;
        align-items: center;
        justify-content: center;
        position: relative;
        z-index: 1;
        height: 30px;
        min-height: 30px;
        margin: 0 0 -1px;
        padding: 0 12px;
        font-size: 13px;
        font-weight: 400;
        line-height: 1.2;
        border: none !important;
        border-radius: 0;
        background: transparent !important;
        color: var(--chrome-tab-text);
        padding-top: 0 !important;
        box-shadow: none !important;
        transition:
          background 0.12s ease,
          color 0.12s ease,
          border-radius 0.12s ease;

        &::before,
        &::after {
          content: '' !important;
          display: block !important;
          position: absolute;
          bottom: 0;
          width: var(--chrome-wing-r);
          height: var(--chrome-wing-r);
          margin: 0 !important;
          pointer-events: none;
          background: transparent !important;
          border-radius: 0 !important;
          transition: box-shadow 0.12s ease;
        }

        &::before {
          left: calc(-1 * var(--chrome-wing-r));
          border-bottom-right-radius: var(--chrome-wing-r) !important;
          box-shadow: none;
        }

        &::after {
          right: calc(-1 * var(--chrome-wing-r));
          border-bottom-left-radius: var(--chrome-wing-r) !important;
          box-shadow: none;
        }

        &:first-of-type {
          margin-left: 6px;
        }

        &:last-of-type {
          margin-right: 10px;
        }

        &:not(.active) + .tags-view-item:not(.active) {
          border-left: 1px solid var(--ui-divider, #e4e7ed);
          padding-left: 11px;
        }

        &:hover:not(.active) {
          background: var(--ui-control-hover, #f5f7fa) !important;
          border-radius: 6px 6px 0 0;
          color: var(--ui-text, #303133);
        }

        &.active {
          height: 31px;
          min-height: 31px;
          padding: 0 14px;
          color: var(--chrome-tab-text-active) !important;
          font-weight: 500;
          background: var(--chrome-tab-active-bg) !important;
          border: none !important;
          border-radius: var(--chrome-wing-r) var(--chrome-wing-r) 0 0;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

          &::before {
            box-shadow: calc(var(--chrome-wing-r) * 0.5) calc(var(--chrome-wing-r) * 0.5) 0
              calc(var(--chrome-wing-r) * 0.5) var(--chrome-tab-active-bg);
          }

          &::after {
            box-shadow: calc(var(--chrome-wing-r) * -0.5) calc(var(--chrome-wing-r) * 0.5) 0
              calc(var(--chrome-wing-r) * 0.5) var(--chrome-tab-active-bg);
          }
        }
      }
    }
  }
}

:where(.tags-nav-btn, .tags-action-btn) {
  border: 0;
  background: transparent;
}
</style>

<style lang="scss">
.tags-view-wrapper {
  .tags-view-item {
    .tags-close-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      margin-left: 4px;
      border-radius: 50%;
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      cursor: pointer;

      .el-icon-close {
        width: 1em;
        height: 1em;
        vertical-align: 0;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      &:hover {
        background-color: var(--tags-close-hover, #b4bccc);

        .el-icon-close {
          color: #fff;
        }
      }
    }
  }
}

/* 页签全屏模式样式 */
.main-container.fullscreen-mode {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  margin-left: 0 !important;
  transition: none !important;
}

.main-container.fullscreen-mode .fixed-header {
  display: block !important;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  width: 100% !important;
  z-index: 1000;
  transition: none !important;
}

.main-container.fullscreen-mode .fixed-header .navbar {
  display: none !important;
}

.main-container.fullscreen-mode .app-main {
  position: fixed;
  top: var(--shell-tabs-height);
  left: 0;
  right: 0;
  bottom: 0;
  margin: 0 !important;
  padding: 0 !important;
  height: calc(100vh - var(--shell-tabs-height)) !important;
  min-height: calc(100vh - var(--shell-tabs-height)) !important;
  overflow: auto;
}
</style>
