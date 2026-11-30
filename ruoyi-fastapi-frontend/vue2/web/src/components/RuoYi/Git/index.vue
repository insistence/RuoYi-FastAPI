<template>
  <div>
    <svg-icon
      icon-class="github"
      @click="goto"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'RuoYiGit',
  data() {
    return {
      url: 'https://gitee.com/insistence2022/RuoYi-FastAPI',
    }
  },
  methods: {
    goto() {
      window.open(this.url)
    },
  },
})
</script>
