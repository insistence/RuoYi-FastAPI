import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { test } from 'node:test'

const require = createRequire(import.meta.url)
const Vue = require('vue')
const Vuex = require('vuex')
Vue.use(Vuex)
const { createLoader } = require('../support/load-module.cjs')
const source = (path) => fileURLToPath(new URL(`../../src/${path}`, import.meta.url))

test('dictionary consumers retain their array and ignore late responses after invalidation or logout', async () => {
  let token = 'account-one'
  const requests = []
  const load = createLoader({
    '@/api/system/dict/data': { getDicts: () => new Promise((resolve) => requests.push(resolve)) },
    '@/utils/auth': { getToken: () => token },
    '@/i18n/adapter': { resolveText: (text) => text },
  })
  const module = load(source('store/modules/dict.ts')).default
  const store = new Vuex.Store({ modules: { dict: module } })
  const DictData = load(source('utils/dict/DictData.ts')).default
  const DictMeta = {
    parse: (type) => ({
      type,
      request: () => store.dispatch('dict/loadDict', type),
      responseConverter: (rows) =>
        rows.map((row) => new DictData(row.dictLabel, row.dictValue, row)),
    }),
  }
  const loadDict = createLoader({
    './DictOptions': { mergeOptions() {} },
    './DictData': { __esModule: true, default: DictData },
    './DictMeta': { __esModule: true, default: DictMeta },
    '@/utils/ruoyi': { mergeRecursive: (_defaults, options) => options },
  })
  const install = loadDict(source('utils/dict/index.ts')).default
  const LocalVue = Vue.extend()
  install(LocalVue, {})
  const first = new LocalVue({ store, dicts: ['status'] })
  const second = new LocalVue({ store, dicts: ['status'] })
  const held = first.dict.type.status
  assert.equal(requests.length, 1)
  store.commit('dict/REMOVE_DICT', 'status')
  await Vue.nextTick()
  assert.equal(requests.length, 2)
  requests[1]({ data: [{ dictLabel: 'new', dictLabelI18n: { 'en-US': 'New' }, dictValue: '1' }] })
  await new Promise(setImmediate)
  assert.equal(held[0].label, 'new')
  assert.equal(second.dict.type.status[0].label, 'new')
  requests[0]({ data: [{ dictLabel: 'old', dictLabelI18n: {}, dictValue: '1' }] })
  await new Promise(setImmediate)
  assert.equal(held[0].label, 'new')
  assert.equal(first.dict.type.status, held, 'existing consumer references stay attached')
  store.commit('dict/REMOVE_DICT', 'status')
  await Vue.nextTick()
  token = null
  store.commit('dict/CLEAN_DICT')
  await Vue.nextTick()
  requests[2]({ data: [{ dictLabel: 'old account', dictValue: '1' }] })
  await new Promise(setImmediate)
  assert.equal(held.length, 0)
  assert.equal(requests.length, 3)
  first.$destroy()
  second.$destroy()
})
