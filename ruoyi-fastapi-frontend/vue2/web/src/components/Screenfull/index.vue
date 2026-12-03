<template>
  <button
    type="button"
    :title="$t('layout:tags.fullscreen')"
    :aria-label="$t('layout:tags.fullscreen')"
    :aria-pressed="isFullscreen ? 'true' : 'false'"
    @click="click"
  >
    <svg-icon
      class-name="navbar-icon"
      :icon-class="isFullscreen ? 'navbar-fullscreen-exit' : 'navbar-fullscreen'"
    />
  </button>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { Message } from 'element-ui'
import { t } from '@/i18n/adapter'

import screenfull from 'screenfull'

export default defineComponent({
  name: 'Screenfull',
  data() {
    return {
      isFullscreen: false,
    }
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    this.destroy()
  },
  methods: {
    click() {
      if (!screenfull.isEnabled) {
        Message({
          message: t('system:interface.yourBrowserDoesNotSupportFullscreen'),
          type: 'warning',
        })
        return false
      }
      screenfull.toggle().catch(() => Message.warning(t('layout:navbar.fullscreenUnavailable')))
    },
    change() {
      this.isFullscreen = screenfull.isFullscreen
    },
    init() {
      if (screenfull.isEnabled) {
        screenfull.on('change', this.change)
      }
    },
    destroy() {
      if (screenfull.isEnabled) {
        screenfull.off('change', this.change)
      }
    },
  },
})
</script>
