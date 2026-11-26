<template>
  <div>
    <svg-icon
      icon-class="github"
      @click="goto"
    />
  </div>
</template>

<script lang="ts" setup>
const url = ref('https://gitee.com/insistence2022/RuoYi-FastAPI')

function goto() {
  window.open(url.value)
}
</script>
