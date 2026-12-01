import { create } from 'zustand'
import config from '@/config'
export const useConfigStore = create<{
  config: typeof config
  setConfig: (value: typeof config) => void
}>((set) => ({
  config,
  setConfig: (value) => set({ config: value }),
}))
