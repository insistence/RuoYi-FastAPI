<template>
  <section class="app-main">
    <router-view v-slot="{ Component, route }">
      <transition
        name="fade-transform"
        mode="out-in"
      >
        <keep-alive :include="tagsViewStore.cachedViews">
          <component
            v-if="!route.meta.link"
            :is="Component"
            :key="route.path"
          />
        </keep-alive>
      </transition>
    </router-view>
    <iframe-toggle />
    <copyright />
  </section>
</template>

<script lang="ts" setup>
import copyright from './Copyright/index.vue'
import iframeToggle from './IframeToggle/index.vue'
import useTagsViewStore from '@/store/modules/tagsView'

const route = useRoute()
const tagsViewStore = useTagsViewStore()

onMounted(() => {
  addIframe()
})

watchEffect(() => {
  addIframe()
})

function addIframe() {
  if (route.meta.link) {
    useTagsViewStore().addIframeView(route)
  }
}
</script>

<style lang="scss" scoped>
.app-main {
  --shell-header-offset: var(--shell-navbar-height);
  --shell-footer-height: 0px;
  --shell-bottom-space: calc(var(--shell-footer-height) + env(safe-area-inset-bottom, 0px));
  --shell-main-height: calc(100dvh - var(--shell-header-offset));
  --shell-content-height: calc(var(--shell-main-height) - var(--shell-bottom-space));
  background: transparent;
  min-height: var(--shell-main-height);
  padding-bottom: var(--shell-bottom-space);
  width: 100%;
  position: relative;
  overflow: hidden;
}

.hasTagsView .app-main {
  --shell-header-offset: calc(var(--shell-navbar-height) + var(--shell-tabs-height));
}

.app-main:has(> .copyright) {
  --shell-footer-height: 36px;
}

.fixed-header + .app-main {
  margin-top: var(--shell-header-offset);
  height: var(--shell-main-height);
  min-height: 0;
  overflow-y: auto;
}

.app-main:fullscreen {
  --shell-header-offset: 0px;
  overflow-y: auto;
}

@media screen and (max-width: 991px) {
  .fixed-header + .app-main {
    overscroll-behavior-y: none;
  }
}
</style>

<style lang="scss">
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background-color: #f1f1f1;
}

::-webkit-scrollbar-thumb {
  background-color: #c0c0c0;
  border-radius: 3px;
}
</style>
