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
import { onBeforeUnmount, shallowRef, ref } from 'vue'

export function useMonitorReadout<T>(fetchData: () => Promise<{ data: T }>) {
  const data = shallowRef<T>()
  const loading = ref(true)
  const failed = ref(false)
  let mounted = true
  onBeforeUnmount(() => {
    mounted = false
  })
  async function reload() {
    loading.value = true
    failed.value = false
    try {
      const response = await fetchData()
      if (mounted) data.value = response.data
    } catch {
      if (mounted) failed.value = true
    } finally {
      if (mounted) loading.value = false
    }
  }
  void reload()
  return { data, loading, failed, reload }
}
</script>

<script setup lang="ts">
defineProps<{ failed: boolean; errorText: string }>()
defineEmits<{ retry: [] }>()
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
