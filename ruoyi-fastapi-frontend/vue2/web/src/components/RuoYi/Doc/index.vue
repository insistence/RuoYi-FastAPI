<template>
  <div>
    <svg-icon
      icon-class="question"
      @click="goto"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'RuoYiDoc',
  data() {
    return {
      url: 'http://doc.ruoyi.vip/ruoyi-vue',
    }
  },
  methods: {
    goto() {
      window.open(this.url)
    },
  },
})
</script>
