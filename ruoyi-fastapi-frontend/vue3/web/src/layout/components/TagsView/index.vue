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
      :aria-label="$t('layout:tags.first')"
      :disabled="!canScrollLeft"
      @click="scrollLeft"
    >
      <el-icon><arrow-left /></el-icon>
    </button>

    <!-- 标签滚动区 -->
    <scroll-pane
      ref="scrollPaneRef"
      class="tags-view-wrapper"
      @scroll="handleScroll"
      @update-arrows="updateArrowState"
    >
      <router-link
        v-for="tag in visitedViews"
        :key="tag.path"
        v-bind="{ 'data-path': tag.path }"
        :class="{ active: isActive(tag), 'has-icon': tagsIcon }"
        :to="{ path: tag.path, query: tag.query }"
        class="tags-view-item"
        @click.middle="!isAffix(tag) ? closeSelectedTag(tag) : ''"
        @contextmenu.prevent="openMenu(tag, $event)"
      >
        <menu-glyph
          v-if="tagsIcon && tag.meta && tag.meta.icon && tag.meta.icon !== '#'"
          :name="tag.meta.icon"
          style="margin-right: 3px"
        />
        {{ getTagTitle(tag) }}
        <span
          v-if="!isAffix(tag)"
          @click.prevent.stop="closeSelectedTag(tag)"
          class="tags-close-btn"
        >
          <close class="el-icon-close" />
        </span>
      </router-link>
    </scroll-pane>

    <!-- 右切换箭头 -->
    <button
      type="button"
      class="tags-nav-btn tags-nav-btn--right"
      :aria-label="$t('layout:tags.last')"
      :disabled="!canScrollRight"
      @click="scrollRight"
    >
      <el-icon><arrow-right /></el-icon>
    </button>

    <!-- 下拉操作菜单 -->
    <el-dropdown
      class="tags-action-dropdown"
      trigger="click"
      placement="bottom-end"
      @command="handleDropdownCommand"
    >
      <button
        type="button"
        class="tags-action-btn"
        :aria-label="$t('layout:tags.actions')"
      >
        <el-icon><Grid /></el-icon>
      </button>
      <template #dropdown>
        <el-dropdown-menu class="tags-dropdown-menu">
          <el-dropdown-item
            v-if="!isAffix(selectedDropdownTag)"
            command="close"
            ><close style="width: 1em; height: 1em" />{{
              $t('layout:tags.close')
            }}</el-dropdown-item
          >
          <el-dropdown-item command="closeOthers"
            ><circle-close style="width: 1em; height: 1em" />{{
              $t('layout:tags.closeOthers')
            }}</el-dropdown-item
          >
          <el-dropdown-item
            command="closeLeft"
            :disabled="isFirstView()"
            ><back style="width: 1em; height: 1em" />{{
              $t('layout:tags.closeLeft')
            }}</el-dropdown-item
          >
          <el-dropdown-item
            command="closeRight"
            :disabled="isLastView()"
            ><right style="width: 1em; height: 1em" />{{
              $t('layout:tags.closeRight')
            }}</el-dropdown-item
          >
          <el-dropdown-item command="closeAll"
            ><circle-close style="width: 1em; height: 1em" />{{
              $t('layout:tags.closeAll')
            }}</el-dropdown-item
          >
          <el-dropdown-item
            command="fullscreen"
            divided
            ><full-screen style="width: 1em; height: 1em" />{{
              $t('layout:tags.fullscreen')
            }}</el-dropdown-item
          >
        </el-dropdown-menu>
      </template>
    </el-dropdown>

    <!-- 刷新按钮 -->
    <button
      type="button"
      class="tags-action-btn"
      :aria-label="$t('layout:tags.refreshPage')"
      :title="$t('layout:tags.refreshPage')"
      @click="refreshSelectedTag(selectedDropdownTag)"
    >
      <el-icon><refresh-right /></el-icon>
    </button>

    <!-- 右键上下文菜单 -->
    <ul
      v-show="visible"
      :style="{ left: left + 'px', top: top + 'px' }"
      class="contextmenu"
    >
      <li @click="refreshSelectedTag(selectedTag)">
        <refresh-right style="width: 1em; height: 1em" />{{ $t('layout:tags.refreshPage') }}
      </li>
      <li
        v-if="!isAffix(selectedTag)"
        @click="closeSelectedTag(selectedTag)"
      >
        <close style="width: 1em; height: 1em" />{{ $t('layout:tags.close') }}
      </li>
      <li @click="closeOthersTags">
        <circle-close style="width: 1em; height: 1em" />{{ $t('layout:tags.closeOthers') }}
      </li>
      <li
        v-if="!isFirstView()"
        @click="closeLeftTags"
      >
        <back style="width: 1em; height: 1em" />{{ $t('layout:tags.closeLeft') }}
      </li>
      <li
        v-if="!isLastView()"
        @click="closeRightTags"
      >
        <right style="width: 1em; height: 1em" />{{ $t('layout:tags.closeRight') }}
      </li>
      <li @click="closeAllTags(selectedTag)">
        <circle-close style="width: 1em; height: 1em" />{{ $t('layout:tags.closeAll') }}
      </li>
    </ul>
  </div>
</template>

<script lang="ts" setup>
import MenuGlyph from '../MenuGlyph.vue'
import type { AppRouteRecord, VisitedView } from '@/types/router/types'
import tab from '@/plugins/tab'
import { resolveRouteTitle } from '@/i18n/adapter'
import ScrollPane from './ScrollPane.vue'
import { getNormalPath } from '@/utils/ruoyi'
import useTagsViewStore from '@/store/modules/tagsView'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'

const visible = ref(false)
const top = ref(0)
const left = ref(0)
const selectedTag = ref<VisitedView>()
const affixTags = ref<VisitedView[]>([])
const scrollPaneRef = ref<InstanceType<typeof ScrollPane>>()
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
const isFullscreen = ref(false)

const route = useRoute()
const router = useRouter()
const settingsStore = useSettingsStore()

const visitedViews = computed(() => useTagsViewStore().visitedViews)
const routes = computed(() => usePermissionStore().routes)
const tagsIcon = computed(() => useSettingsStore().tagsIcon)
const tagsViewPersist = computed(() => useSettingsStore().tagsViewPersist)
const tagsViewStyle = computed(() => useSettingsStore().tagsViewStyle)

// 下拉菜单针对当前激活的 tag
const selectedDropdownTag = computed(() => visitedViews.value.find((v) => isActive(v)))

watch(route, () => {
  addTags()
  moveToCurrentTag()
})
watch(visible, (value) => {
  if (value) {
    document.body.addEventListener('click', closeMenu)
  } else {
    document.body.removeEventListener('click', closeMenu)
  }
})
watch(
  () => visitedViews.value.map(getTagTitle),
  () => {
    nextTick(() => {
      moveToCurrentTag()
      updateArrowState()
    })
  }
)
onMounted(() => {
  initTags()
  addTags()
  window.addEventListener('resize', updateArrowState)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})
onBeforeUnmount(() => {
  document.body.removeEventListener('click', closeMenu)
  window.removeEventListener('resize', updateArrowState)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})

function getTagTitle(tag: VisitedView) {
  if (typeof tag.customTitle === 'string') return tag.customTitle
  const current = router.resolve(
    tag.fullPath || { path: tag.path, query: tag.query, hash: tag.hash }
  )
  return resolveRouteTitle(current.meta.title || current.meta.titleKey ? current : tag)
}

function isActive(r: VisitedView) {
  return r.path === route.path
}
function isAffix(tag: VisitedView | undefined) {
  return tag?.meta.affix === true
}
function isFirstView() {
  const tag = selectedTag.value ?? selectedDropdownTag.value
  return Boolean(
    tag && (tag.fullPath === '/index' || tag.fullPath === visitedViews.value[1]?.fullPath)
  )
}
function isLastView() {
  const tag = selectedTag.value ?? selectedDropdownTag.value
  return Boolean(tag && tag.fullPath === visitedViews.value.at(-1)?.fullPath)
}
function filterAffixTags(routes: AppRouteRecord[], basePath = ''): VisitedView[] {
  const tags: VisitedView[] = []
  routes.forEach((route) => {
    if (route.meta && route.meta.affix) {
      const tagPath = getNormalPath(basePath + '/' + route.path)
      tags.push({
        fullPath: tagPath,
        path: tagPath,
        name: route.name,
        meta: { ...route.meta },
      })
    }
    if (route.children) {
      const tempTags = filterAffixTags(route.children, route.path)
      if (tempTags.length >= 1) {
        tags.push(...tempTags)
      }
    }
  })
  return tags
}
function initTags() {
  if (tagsViewPersist.value) {
    useTagsViewStore().loadPersistedViews((view) => router.resolve(view))
  }
  const res = filterAffixTags(routes.value)
  affixTags.value = res
  for (const tag of res) {
    if (tag.name) {
      useTagsViewStore().addAffixView(tag)
    }
  }
}
function addTags() {
  const { name } = route
  if (name) {
    useTagsViewStore().addView(route)
  }
}
function moveToCurrentTag() {
  nextTick(() => {
    for (const r of visitedViews.value) {
      if (r.path === route.path) {
        scrollPaneRef.value?.moveToTarget(r)
        if (r.fullPath !== route.fullPath) {
          useTagsViewStore().updateVisitedView(route)
        }
      }
    }
  })
}
function scrollLeft() {
  if (!canScrollLeft.value) return
  scrollPaneRef.value?.scrollToStart()
}
function scrollRight() {
  if (!canScrollRight.value) return
  scrollPaneRef.value?.scrollToEnd()
}
function updateArrowState() {
  nextTick(() => {
    if (scrollPaneRef.value) {
      const state = scrollPaneRef.value.getScrollState()
      canScrollLeft.value = state.canLeft
      canScrollRight.value = state.canRight
    }
  })
}
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    const appMain = document.querySelector<HTMLElement>('.app-main')
    if (appMain) {
      appMain.requestFullscreen()
    }
  } else {
    document.exitFullscreen()
  }
}
function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement
  const appMain = document.querySelector<HTMLElement>('.app-main')
  if (appMain && !settingsStore.isDark) {
    appMain.style.backgroundColor = document.fullscreenElement ? 'var(--el-bg-color-page)' : ''
    appMain.style.overflowY = document.fullscreenElement ? 'auto' : ''
  }
}
function handleDropdownCommand(command: unknown) {
  const tag = selectedDropdownTag.value
  selectedTag.value = tag
  switch (command) {
    case 'refresh':
      refreshSelectedTag(tag)
      break
    case 'fullscreen':
      toggleFullscreen()
      break
    case 'close':
      closeSelectedTag(tag)
      break
    case 'closeOthers':
      closeOthersTags()
      break
    case 'closeLeft':
      closeLeftTags()
      break
    case 'closeRight':
      closeRightTags()
      break
    case 'closeAll':
      closeAllTags(tag)
      break
  }
}
function refreshSelectedTag(view?: VisitedView) {
  tab.refreshPage(view)
  if (route.meta.link) {
    useTagsViewStore().delIframeView(route)
  }
}
function closeSelectedTag(view?: VisitedView) {
  if (!view) return
  tab.closePage(view).then(({ visitedViews }) => {
    if (isActive(view)) {
      toLastView(visitedViews, view)
    }
  })
}
function closeRightTags() {
  tab.closeRightPage(selectedTag.value).then((visitedViews) => {
    if (!visitedViews.find((i) => i.fullPath === route.fullPath)) {
      toLastView(visitedViews)
    }
  })
}
function closeLeftTags() {
  tab.closeLeftPage(selectedTag.value).then((visitedViews) => {
    if (!visitedViews.find((i) => i.fullPath === route.fullPath)) {
      toLastView(visitedViews)
    }
  })
}
function closeOthersTags() {
  if (!selectedTag.value) return
  router.push(selectedTag.value.fullPath).catch(() => {})
  tab.closeOtherPage(selectedTag.value).then(() => {
    moveToCurrentTag()
  })
}
function closeAllTags(view?: VisitedView) {
  tab.closeAllPage().then(({ visitedViews }) => {
    if (affixTags.value.some((tag) => tag.path === route.path)) {
      return
    }
    toLastView(visitedViews, view)
  })
}
function toLastView(visitedViews: VisitedView[], view?: VisitedView) {
  const latestView = visitedViews.slice(-1)[0]
  if (latestView) {
    router.push(latestView.fullPath)
  } else {
    if (view && view.name === 'Dashboard') {
      router.replace({ path: '/redirect' + view.fullPath })
    } else {
      router.push('/')
    }
  }
}
function openMenu(tag: VisitedView, e: MouseEvent) {
  left.value = e.clientX
  top.value = e.clientY
  visible.value = true
  selectedTag.value = tag
}
function closeMenu() {
  visible.value = false
}
function handleScroll() {
  closeMenu()
  updateArrowState()
}
</script>

<style lang="scss" scoped>
$tags-bar-height: var(--shell-tabs-height, 40px);

.tags-view-container {
  height: $tags-bar-height;
  width: 100%;
  background: var(--ui-chrome, var(--el-bg-color));
  border-bottom: 1px solid var(--ui-divider, var(--el-border-color-lighter));
  box-shadow: inset 0 -1px var(--ui-glass-edge, transparent);
  display: flex;
  align-items: center;
  overflow: hidden;

  $btn-width: var(--shell-tabs-height, 40px);
  $btn-color: var(--el-text-color-regular);
  $btn-hover-bg: var(--el-fill-color-light);
  $btn-hover-color: var(--el-text-color-primary);
  $divider: 1px solid var(--ui-divider, var(--el-border-color-lighter));

  .tags-nav-btn,
  .tags-action-btn {
    border: 0;
    background: transparent;
    font-family: inherit;
    padding: 0;

    &:focus-visible {
      outline: 2px solid var(--el-color-primary);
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
      color: var(--el-text-color-regular);
      background: transparent;
      padding: 0 12px;
      font-size: 13px;
      margin-left: 2px;
      border-radius: 8px;
      text-decoration: none;
      vertical-align: middle;
      &:hover {
        background: var(--el-fill-color-light);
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
    color: var(--el-color-primary);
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
    background: var(--el-bg-color-overlay, #fff);
    z-index: 3000;
    position: fixed;
    list-style-type: none;
    padding: 5px 0;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 400;
    color: var(--tags-item-text, #333);
    box-shadow: var(--el-box-shadow-light);
    border: 1px solid var(--el-border-color-light, #e4e7ed);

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
    --chrome-strip-bg: var(--ui-chrome, var(--el-bg-color));
    --chrome-strip-border: var(--ui-divider, var(--el-border-color-lighter));
    --chrome-tab-active-bg: var(--el-color-primary-light-9);
    --chrome-tab-text: var(--el-text-color-regular, #606266);
    --chrome-tab-text-active: var(--el-color-primary);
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
          border-left: 1px solid var(--el-border-color-lighter, #e4e7ed);
          padding-left: 11px;
        }

        &:hover:not(.active) {
          background: var(--el-fill-color-light, #f5f7fa) !important;
          border-radius: 6px 6px 0 0;
          color: var(--el-text-color-primary, #303133);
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
