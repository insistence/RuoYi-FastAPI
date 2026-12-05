import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { expect, test } from 'vitest'

const require = createRequire(import.meta.url)
const Vue = require('vue')
const Vuex = require('vuex')
Vue.use(Vuex)
const { createLoader } = require('../support/load-module.cts')
const source = (path: string) => fileURLToPath(new URL(`../../src/${path}`, import.meta.url))

test('dictionary consumers retain their array and ignore late responses after invalidation or logout', async () => {
  let token: string | null = 'account-one'
  const requests: Array<(value: unknown) => void> = []
  const load = createLoader({
    '@/api/system/dict/data': { getDicts: () => new Promise((resolve) => requests.push(resolve)) },
    '@/utils/auth': { getToken: () => token },
    '@/i18n/adapter': { resolveText: (text: string) => text },
  })
  const module = load(source('store/modules/dict.ts')).default
  const store = new Vuex.Store({ modules: { dict: module } })
  const DictData = load(source('utils/dict/DictData.ts')).default
  const DictMeta = {
    parse: (type: string) => ({
      type,
      request: () => store.dispatch('dict/loadDict', type),
      responseConverter: (rows: Array<{ dictLabel: string; dictValue: string }>) =>
        rows.map((row) => new DictData(row.dictLabel, row.dictValue, row)),
    }),
  }
  const loadDict = createLoader({
    './DictOptions': { mergeOptions() {} },
    './DictData': { __esModule: true, default: DictData },
    './DictMeta': { __esModule: true, default: DictMeta },
    '@/utils/ruoyi': { mergeRecursive: (_defaults: unknown, options: unknown) => options },
  })
  const install = loadDict(source('utils/dict/index.ts')).default
  const LocalVue = Vue.extend()
  install(LocalVue, {})
  const first = new LocalVue({ store, dicts: ['status'] })
  const second = new LocalVue({ store, dicts: ['status'] })
  const held = first.dict.type.status
  expect(requests.length).toBe(1)
  store.commit('dict/REMOVE_DICT', 'status')
  await Vue.nextTick()
  expect(requests.length).toBe(2)
  requests[1]({ data: [{ dictLabel: 'new', dictLabelI18n: { 'en-US': 'New' }, dictValue: '1' }] })
  await new Promise(setImmediate)
  expect(held[0].label).toBe('new')
  expect(second.dict.type.status[0].label).toBe('new')
  requests[0]({ data: [{ dictLabel: 'old', dictLabelI18n: {}, dictValue: '1' }] })
  await new Promise(setImmediate)
  expect(held[0].label).toBe('new')
  expect(first.dict.type.status, 'existing consumer references stay attached').toBe(held)
  store.commit('dict/REMOVE_DICT', 'status')
  await Vue.nextTick()
  token = null
  store.commit('dict/CLEAN_DICT')
  await Vue.nextTick()
  requests[2]({ data: [{ dictLabel: 'old account', dictValue: '1' }] })
  await new Promise(setImmediate)
  expect(held.length).toBe(0)
  expect(requests.length).toBe(3)
  first.$destroy()
  second.$destroy()
})
