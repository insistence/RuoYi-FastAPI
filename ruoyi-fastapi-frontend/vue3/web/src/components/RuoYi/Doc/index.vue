<template>
  <div>
    <svg-icon
      icon-class="question"
      @click="goto"
    />
  </div>
</template>

<script lang="ts" setup>
const url = ref('http://doc.ruoyi.vip/ruoyi-vue')

function goto() {
  window.open(url.value)
}
</script>
