<template>
  <div
    :class="classObj"
    class="app-wrapper"
  >
    <div
      v-if="device === 'mobile' && sidebar.opened"
      class="drawer-bg"
      @click="handleClickOutside"
    />
    <sidebar
      v-if="!sidebar.hide"
      class="sidebar-container"
    />
    <div
      :class="{ hasTagsView: needTagsView, sidebarHide: sidebar.hide }"
      class="main-container"
    >
      <div :class="{ 'fixed-header': fixedHeader }">
        <navbar @setLayout="setLayout" />
        <tags-view v-if="needTagsView" />
      </div>
      <app-main />
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useMediaQuery } from '@vueuse/core'
import Sidebar from './components/Sidebar/index.vue'
import { AppMain, Navbar, Settings, TagsView } from './components'
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'

const settingsStore = useSettingsStore()
const sidebar = computed(() => useAppStore().sidebar)
const device = computed(() => useAppStore().device)
const needTagsView = computed(() => settingsStore.tagsView)
const fixedHeader = computed(() => settingsStore.fixedHeader)

const classObj = computed(() => ({
  hideSidebar: !sidebar.value.opened,
  openSidebar: sidebar.value.opened,
  withoutAnimation: sidebar.value.withoutAnimation,
  mobile: device.value === 'mobile',
}))

const mobileViewport = useMediaQuery('(max-width: 991px)')
watch(
  mobileViewport,
  (mobile) => {
    const app = useAppStore()
    app.toggleDevice(mobile ? 'mobile' : 'desktop')
    if (mobile) app.closeSideBar({ withoutAnimation: true })
  },
  { immediate: true }
)

function handleClickOutside() {
  useAppStore().closeSideBar({ withoutAnimation: false })
}

const settingRef = ref<InstanceType<typeof Settings>>()
function setLayout() {
  settingRef.value?.openSetting()
}
</script>

<style lang="scss" scoped>
@use '@/assets/styles/mixin.scss' as mix;
@use '@/assets/styles/palette' as vars;

.app-wrapper {
  @include mix.clearfix;
  position: relative;
  width: 100%;
  min-height: 100dvh;
  --shell-sidebar-width: clamp(220px, 16vw, 248px);
  --shell-navbar-height: 58px;
  --shell-tabs-height: 40px;
  background: var(--ui-canvas, var(--el-bg-color-page));

  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}

@media (max-width: 991px) {
  .app-wrapper {
    --shell-navbar-height: 52px;
    --shell-tabs-height: 36px;
  }
}

.main-container:has(.fixed-header) {
  height: 100dvh;
  overflow: hidden;
}

.drawer-bg {
  background: var(--ui-mask);
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  width: calc(100% - var(--shell-sidebar-width, #{vars.$base-sidebar-width}));
  transition: width 0.28s;
}

.hideSidebar .fixed-header {
  width: calc(100% - 54px);
}

.sidebarHide .fixed-header {
  width: 100%;
}

.mobile .fixed-header {
  width: 100%;
}
</style>
