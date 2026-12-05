<template>
  <section class="app-main">
    <transition
      name="fade-transform"
      mode="out-in"
    >
      <keep-alive :include="cachedViews">
        <router-view
          v-if="!$route.meta?.link"
          :key="key"
        />
      </keep-alive>
    </transition>
    <iframe-toggle />
    <copyright />
  </section>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import store from '@/store'
import copyright from './Copyright/index.vue'
import iframeToggle from './IframeToggle/index.vue'

export default defineComponent({
  name: 'AppMain',
  components: { iframeToggle, copyright },
  computed: {
    cachedViews() {
      return store.state.tagsView.cachedViews
    },
    key() {
      return this.$route.path
    },
  },
  watch: {
    $route() {
      this.addIframe()
    },
  },
  mounted() {
    this.addIframe()
  },
  methods: {
    addIframe() {
      const { name } = this.$route
      if (name && this.$route.meta?.link) {
        store.dispatch('tagsView/addIframeView', this.$route)
      }
    },
  },
})
</script>

<style lang="scss" scoped>
.app-main {
  --shell-header-offset: var(--shell-navbar-height);
  background: transparent;
  min-height: calc(100vh - var(--shell-header-offset));
  width: 100%;
  position: relative;
  overflow: hidden;
}

.fixed-header + .app-main {
  overflow-y: auto;
  scrollbar-gutter: auto;
  height: calc(100vh - var(--shell-header-offset));
  min-height: 0px;
}

.app-main:has(.copyright) {
  padding-bottom: 36px;
}

.fixed-header + .app-main {
  margin-top: var(--shell-header-offset);
}

.hasTagsView {
  .app-main {
    --shell-header-offset: calc(var(--shell-navbar-height) + var(--shell-tabs-height));
    min-height: calc(100vh - var(--shell-header-offset));
  }

  .fixed-header + .app-main {
    margin-top: var(--shell-header-offset);
    height: calc(100vh - var(--shell-header-offset));
    min-height: 0px;
  }
}

/* 移动端fixed-header优化 */
@media screen and (max-width: 991px) {
  .fixed-header + .app-main {
    padding-bottom: max(60px, calc(constant(safe-area-inset-bottom) + 40px));
    padding-bottom: max(60px, calc(env(safe-area-inset-bottom) + 40px));
    overscroll-behavior-y: none;
  }

  .hasTagsView .fixed-header + .app-main {
    padding-bottom: max(60px, calc(constant(safe-area-inset-bottom) + 40px));
    padding-bottom: max(60px, calc(env(safe-area-inset-bottom) + 40px));
    overscroll-behavior-y: none;
  }
}

@supports (-webkit-touch-callout: none) {
  @media screen and (max-width: 991px) {
    .fixed-header + .app-main {
      padding-bottom: max(17px, calc(constant(safe-area-inset-bottom) + 10px));
      padding-bottom: max(17px, calc(env(safe-area-inset-bottom) + 10px));
      height: calc(100svh - var(--shell-header-offset));
      height: calc(100dvh - var(--shell-header-offset));
    }

    .hasTagsView .fixed-header + .app-main {
      padding-bottom: max(17px, calc(constant(safe-area-inset-bottom) + 10px));
      padding-bottom: max(17px, calc(env(safe-area-inset-bottom) + 10px));
      height: calc(100svh - var(--shell-header-offset));
      height: calc(100dvh - var(--shell-header-offset));
    }
  }
}
</style>

<style lang="scss">
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background-color: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--ui-divider);
  border-radius: 3px;
}
</style>
