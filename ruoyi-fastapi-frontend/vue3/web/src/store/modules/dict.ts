import { defineStore } from 'pinia'
import { getDicts } from '@/api/system/dict/data'
import { getToken } from '@/utils/auth'

export interface DictOption {
  originalLabel: string
  label: string
  labelI18n: Record<string, string>
  value: string
  elTagType?: string | null
  elTagClass?: string | null
}

interface DictEntry {
  key: string
  value: DictOption[]
}

const pending = new Map<
  string,
  { revision: number; token: string; promise: Promise<DictOption[] | null> }
>()

const useDictStore = defineStore('dict', {
  state: () => ({
    dict: [] as DictEntry[],
    revision: 0,
  }),
  actions: {
    async loadDict(type: string): Promise<DictOption[] | null> {
      const token = getToken()
      if (!token) return []
      const cached = this.getDict(type)
      if (cached) return cached
      const revision = this.revision
      const previous = pending.get(type)
      if (previous?.revision === revision && previous.token === token) return previous.promise
      const promise = getDicts(type)
        .then((response) => {
          if (this.revision !== revision || getToken() !== token) return null
          const rows = response.data.map((item): DictOption => ({
            originalLabel: item.dictLabel ?? '',
            label: item.dictLabel ?? '',
            labelI18n: Object.fromEntries(
              Object.entries(item.dictLabelI18n ?? {}).filter(
                (entry): entry is [string, string] => typeof entry[1] === 'string'
              )
            ),
            value: item.dictValue ?? '',
            elTagType: item.listClass,
            elTagClass: item.cssClass,
          }))
          this.setDict(type, rows)
          return rows
        })
        .finally(() => {
          if (pending.get(type)?.promise === promise) pending.delete(type)
        })
      pending.set(type, { revision, token, promise })
      return promise
    },
    getDict(key: string) {
      return this.dict.find((entry) => entry.key === key)?.value
    },
    setDict(key: string, value: DictOption[]) {
      if (!key) return
      const index = this.dict.findIndex((item) => item.key === key)
      if (index !== -1) this.dict.splice(index, 1)
      this.dict.push({ key, value })
    },
    removeDict(key: string) {
      this.revision++
      const index = this.dict.findIndex((item) => item.key === key)
      if (index === -1) return false
      this.dict.splice(index, 1)
      return true
    },
    cleanDict() {
      this.revision++
      this.dict = []
    },
  },
})

export default useDictStore
