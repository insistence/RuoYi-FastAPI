<template>
  <footer
    v-if="visible"
    class="copyright"
  >
    <span>{{ content }}</span>
  </footer>
</template>

<script lang="ts" setup>
import useSettingsStore from '@/store/modules/settings'

const settingsStore = useSettingsStore()

const visible = computed(() => settingsStore.footerVisible)
const content = computed(() => settingsStore.footerContent)
</script>

<style scoped>
.copyright {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--shell-bottom-space);
  padding: 10px 20px;
  padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px));
  text-align: right;
  background-color: var(--ui-surface-raised);
  color: var(--ui-text-muted);
  font-size: 14px;
  border-top: 1px solid var(--ui-divider);
  z-index: 999;
}
</style>
