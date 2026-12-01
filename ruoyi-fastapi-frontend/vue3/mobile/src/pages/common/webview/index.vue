<template>
  <view v-if="url">
    <web-view
      :webview-styles="webviewStyles"
      :src="url"
    ></web-view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { resolveWebviewUrl } from '@/utils/webview'
import { onLoad } from '@dcloudio/uni-app'

const url = ref('')
const webviewStyles = ref({
  progress: {
    color: '#FF3333',
  },
})

defineProps({
  src: {
    type: String,
    default: null,
  },
})

onLoad((event?: { url?: string; title?: string }) => {
  url.value = resolveWebviewUrl(event?.url)
  if (typeof event?.title === 'string') {
    uni.setNavigationBarTitle({
      title: event.title,
    })
  }
})
</script>
