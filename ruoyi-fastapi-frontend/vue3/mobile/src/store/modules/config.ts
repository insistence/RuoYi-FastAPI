import { defineStore } from 'pinia'
import { ref } from 'vue'
import appConfig from '@/config'

export const useConfigStore = defineStore('config', () => {
  const config = ref(appConfig)
  const setConfig = (val: typeof appConfig) => {
    config.value = val
  }
  return {
    config,
    setConfig,
  }
})
