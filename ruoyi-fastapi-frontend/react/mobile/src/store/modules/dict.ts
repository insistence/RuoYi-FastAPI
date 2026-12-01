import { create } from 'zustand'
export interface DictOption {
  label: string
  value: string
  listClass?: string | null
  cssClass?: string | null
}

interface DictState {
  dict: Partial<Record<string, DictOption[]>>
  getDict: (key: string) => DictOption[] | undefined
  setDict: (key: string, values: DictOption[]) => void
  clearDict: () => void
}

export default create<DictState>((set, get) => ({
  dict: {},
  getDict: (key) => get().dict[key],
  setDict: (key, values) => set({ dict: { ...get().dict, [key]: values } }),
  clearDict: () => set({ dict: {} }),
}))
