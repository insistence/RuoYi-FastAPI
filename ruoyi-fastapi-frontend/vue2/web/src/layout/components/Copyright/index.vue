<template>
  <footer
    v-if="visible"
    class="copyright"
  >
    <span>{{ content }}</span>
  </footer>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import store from '@/store'
export default defineComponent({
  computed: {
    visible() {
      return store.state.settings.footerVisible
    },
    content() {
      return store.state.settings.footerContent
    },
  },
})
</script>

<style scoped>
.copyright {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 36px;
  padding: 10px 20px;
  text-align: right;
  background-color: var(--ui-chrome);
  color: var(--ui-text-muted);
  font-size: 14px;
  border-top: 1px solid var(--ui-divider);
  z-index: 999;
}
</style>
