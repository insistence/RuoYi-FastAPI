import { defineStore } from 'pinia'

export interface DictOption {
  originalLabel: string
  label: string
  labelI18n: Record<string, string | null>
  value: string
  elTagType?: string | null
  elTagClass?: string | null
}

const useDictStore = defineStore('dict', {
  state: () => ({
    dict: [] as { key: string; value: DictOption[] }[],
  }),
  actions: {
    getDict(key: string) {
      return this.dict.find((entry) => entry.key === key)?.value
    },
    setDict(key: string, value: DictOption[]) {
      if (!key) return
      const entry = this.dict.find((entry) => entry.key === key)
      if (entry) entry.value = value
      else this.dict.push({ key, value })
    },
    removeDict(key: string) {
      const index = this.dict.findIndex((entry) => entry.key === key)
      if (index < 0) return false
      this.dict.splice(index, 1)
      return true
    },
    cleanDict() {
      this.dict = []
    },
    initDict() {},
  },
})

export default useDictStore
