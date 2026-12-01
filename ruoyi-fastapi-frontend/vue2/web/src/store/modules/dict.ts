import type { DictState, ModuleContext } from '@/types/store/types'
import type { DictEntry } from '@/types/store/types'
import { getDicts } from '@/api/system/dict/data'
import { getToken } from '@/utils/auth'

const pending = new Map<
  string,
  { revision: number; token: string; promise: Promise<DictEntry['value'] | null> }
>()

const state: DictState = {
  dict: new Array(),
  revision: 0,
}
const mutations = {
  SET_DICT: (state: DictState, { key, value }: DictEntry) => {
    if (key !== null && key !== '') {
      const index = state.dict.findIndex((item) => item.key === key)
      if (index !== -1) state.dict.splice(index, 1)
      state.dict.push({
        key: key,
        value: value,
      })
    }
  },
  REMOVE_DICT: (state: DictState, key: string) => {
    state.revision++
    try {
      for (let i = 0; i < state.dict.length; i++) {
        if (state.dict[i].key == key) {
          state.dict.splice(i, 1)
          return true
        }
      }
    } catch (e) {}
  },
  CLEAN_DICT: (state: DictState) => {
    state.revision++
    state.dict = new Array()
  },
}

const actions = {
  async loadDict({ state, commit }: ModuleContext<DictState>, type: string) {
    const token = getToken()
    if (!token) return []
    const cached = state.dict.find((item) => item.key === type)?.value
    if (cached) return cached
    const revision = state.revision
    const previous = pending.get(type)
    if (previous?.revision === revision && previous.token === token) return previous.promise
    const promise = getDicts(type)
      .then((response) => {
        if (state.revision !== revision || getToken() !== token) return null
        commit('SET_DICT', { key: type, value: response.data })
        return response.data
      })
      .finally(() => {
        if (pending.get(type) === request) pending.delete(type)
      })
    const request = { revision, token, promise }
    pending.set(type, request)
    return request.promise
  },
  // 设置字典
  setDict({ commit }: ModuleContext<DictState>, data: DictEntry) {
    commit('SET_DICT', data)
  },
  // 删除字典
  removeDict({ commit }: ModuleContext<DictState>, key: string) {
    commit('REMOVE_DICT', key)
  },
  // 清空字典
  cleanDict({ commit }: ModuleContext<DictState>) {
    commit('CLEAN_DICT')
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
}
