<template>
  <div
    class="monitor-status"
    :role="failed ? 'alert' : 'status'"
  >
    <p>{{ failed ? errorText : $t('common:loading') }}</p>
    <el-button
      v-if="failed"
      type="primary"
      @click="$emit('retry')"
      >{{ $t('common:retry') }}</el-button
    >
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

export default defineComponent({
  props: { failed: Boolean, errorText: { type: String, required: true } },
})
</script>

<style scoped>
.monitor-status {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 12px;
  min-height: 180px;
  border: 1px solid var(--ui-glass-edge);
  border-radius: var(--ui-radius-panel);
  background: var(--ui-glass-sheen) var(--ui-surface-raised);
  box-shadow: var(--ui-glass-shadow);
  color: var(--ui-text-muted);
}
.monitor-status p {
  margin: 0;
}
</style>
