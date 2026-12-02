<template>
  <button
    type="button"
    :disabled="!isSupported"
    :aria-label="$t('layout:tags.fullscreen')"
    :aria-pressed="isFullscreen"
    @click="toggleFullscreen"
  >
    <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" />
  </button>
</template>

<script lang="ts" setup>
import { useFullscreen } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { t } from '@/i18n/adapter'

const { isFullscreen, isSupported, toggle } = useFullscreen()

async function toggleFullscreen() {
  try {
    await toggle()
  } catch {
    ElMessage.warning(t('layout:navbar.fullscreenUnavailable'))
  }
}
</script>
