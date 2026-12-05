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
