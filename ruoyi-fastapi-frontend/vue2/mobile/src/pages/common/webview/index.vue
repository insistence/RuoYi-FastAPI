<template>
  <view v-if="url">
    <web-view
      :webview-styles="webviewStyles"
      :src="url"
    ></web-view>
  </view>
</template>

<script lang="ts">
import Vue from 'vue'
import { resolveWebviewUrl } from '@/utils/webview'
export default Vue.extend({
  data() {
    return {
      url: '',
      webviewStyles: {
        progress: {
          color: '#FF3333',
        },
      },
    }
  },
  props: {
    src: {
      type: [String],
      default: null,
    },
  },
  onLoad(event: { url?: string; title?: string } = {}) {
    this.url = resolveWebviewUrl(event.url)
    if (event.title) {
      uni.setNavigationBarTitle({
        title: event.title,
      })
    }
  },
})
</script>
