<template>
  <div
    :class="classObj"
    class="app-wrapper"
  >
    <button
      type="button"
      :aria-label="$t('layout:settings.sidebar')"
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

<script lang="ts">
import Vue, { defineComponent } from 'vue'
import store from '@/store'
import { AppMain, Navbar, Settings, Sidebar, TagsView } from './components'
import ResizeMixin from './mixin/ResizeHandler'

export default defineComponent({
  name: 'Layout',
  components: {
    AppMain,
    Navbar,
    Settings,
    Sidebar,
    TagsView,
  },
  mixins: [ResizeMixin],
  computed: {
    sidebar: () => store.state.app.sidebar,
    device: () => store.state.app.device,
    needTagsView: () => store.state.settings.tagsView,
    fixedHeader: () => store.state.settings.fixedHeader,
    classObj() {
      return {
        hideSidebar: !this.sidebar.opened,
        openSidebar: this.sidebar.opened,
        withoutAnimation: this.sidebar.withoutAnimation,
        mobile: this.device === 'mobile',
      }
    },
  },
  mounted() {
    window.addEventListener('keydown', this.handleKey)
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this.handleKey)
  },
  methods: {
    handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && this.device === 'mobile' && this.sidebar.opened) {
        this.handleClickOutside()
        document.getElementById('hamburger-container')?.focus()
      }
    },
    handleClickOutside() {
      store.dispatch('app/closeSideBar', { withoutAnimation: false })
    },
    setLayout() {
      ;(this.$refs.settingRef as Vue & { openSetting(): void }).openSetting()
    },
  },
})
</script>

<style lang="scss" scoped>
@import '~@/assets/styles/mixin.scss';

.app-wrapper {
  @include clearfix;
  position: relative;
  width: 100%;
  min-height: 100dvh;
  --current-color: var(--ui-accent);
  --current-color-light: var(--ui-accent-soft);
  --current-color-dark-bg: var(--ui-nav-dark-active);
  --shell-sidebar-width: clamp(220px, 16vw, 248px);
  --shell-navbar-height: 58px;
  --shell-tabs-height: 40px;
  background: var(--ui-canvas, var(--ui-canvas-base));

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
  height: 100vh;
  overflow: hidden;
}

.drawer-bg {
  border: 0;
  padding: 0;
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
  width: calc(100% - var(--shell-sidebar-width, 220px));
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
