<template>
  <div
    class="inner-link"
    v-loading="loading"
    :element-loading-text="$t('common:loading')"
  >
    <iframe
      :id="iframeId"
      :src="src"
      ref="iframeRef"
      frameborder="no"
    ></iframe>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps({
  src: {
    type: String,
    default: '/',
  },
  iframeId: {
    type: String,
  },
})

const loading = ref(true)
const iframeRef = ref<HTMLIFrameElement>()

onMounted(() => {
  if (iframeRef.value) {
    iframeRef.value.onload = () => {
      loading.value = false
    }
  }
})
</script>

<style scoped>
.inner-link {
  height: var(--shell-content-height);
}

.inner-link iframe {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
