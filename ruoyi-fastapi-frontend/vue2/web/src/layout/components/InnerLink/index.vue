<template>
  <div
    :style="'height:' + height"
    v-loading="loading"
    :element-loading-text="$t('layout:loadingPage')"
  >
    <iframe
      :id="iframeId"
      style="width: 100%; height: 100%"
      :src="src"
      frameborder="no"
    ></iframe>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  props: {
    src: {
      type: String,
      default: '/',
    },
    iframeId: {
      type: String,
    },
  },
  data() {
    return {
      loading: false,
      height: document.documentElement.clientHeight - 94.5 + 'px;',
    }
  },
  mounted() {
    const iframe = document.getElementById(this.iframeId ?? '')
    if (!(iframe instanceof HTMLIFrameElement)) return
    this.loading = true
    iframe.onload = () => {
      this.loading = false
    }
  },
})
</script>
