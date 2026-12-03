<template>
  <button
    type="button"
    :disabled="!isSupported"
    :aria-label="$t('layout:tags.fullscreen')"
    :aria-pressed="isFullscreen"
    @click="toggleFullscreen"
  >
    <FullscreenExitOutlined
      v-if="isFullscreen"
      aria-hidden="true"
    />
    <FullscreenOutlined
      v-else
      aria-hidden="true"
    />
  </button>
</template>

<script lang="ts" setup>
import { FullscreenExitOutlined, FullscreenOutlined } from '@ant-design/icons-vue'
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
