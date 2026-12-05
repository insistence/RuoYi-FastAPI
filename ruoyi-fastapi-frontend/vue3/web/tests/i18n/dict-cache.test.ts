import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { transformSync } from 'esbuild'
import { computed, reactive, watch, nextTick, effectScope } from 'vue'

function read(path: string) {
  const source = readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8')
    .replace(/^import .*$/gm, '')
    .replace(/^export default .*$/gm, '')
    .replace(/^export /gm, '')
  return transformSync(source, { loader: 'ts', target: 'es2022' }).code
}

test('dictionary invalidation updates held refs and rejects late requests across edits and logout', async () => {
  let token: string | null = 'account-one'
  const requests: ((reply: {
    data: { dictLabel: string; dictValue: string; dictLabelI18n?: Record<string, string> }[]
  }) => void)[] = []
  const getDicts = () => new Promise((resolve) => requests.push(resolve))
  const defineStore =
    (
      _id: string,
      definition: { state: () => Record<string, unknown>; actions: Record<string, unknown> }
    ) =>
    () => {
      const state = reactive(definition.state())
      for (const [name, action] of Object.entries(definition.actions)) {
        if (typeof action !== 'function') throw new TypeError('Expected a store action: ' + name)
        state[name] = action.bind(state)
      }
      return state
    }
  const useStore = new Function(
    'getDicts',
    'getToken',
    'defineStore',
    read('store/modules/dict.ts') + '; return useDictStore'
  )(getDicts, () => token, defineStore)
  const store = useStore()
  const useDict = new Function(
    'localizeDictionary',
    'useDictStore',
    'computed',
    'watch',
    'resolveText',
    read('utils/dict.ts') + '; return useDict'
  )(
    (rows: unknown[]) => rows,
    () => store,
    computed,
    watch,
    (text: string) => text
  )
  const scope = effectScope()
  const held = scope.run(() => useDict('status')).status
  scope.run(() => useDict('status'))
  expect(requests.length, 'concurrent consumers share the pending request').toBe(1)
  store.removeDict('status')
  await nextTick()
  expect(requests.length).toBe(2)
  requests[1]({ data: [{ dictLabel: 'new', dictLabelI18n: { 'en-US': 'New' }, dictValue: '1' }] })
  await new Promise(setImmediate)
  expect(held.value[0].originalLabel).toBe('new')
  requests[0]({ data: [{ dictLabel: 'old', dictLabelI18n: {}, dictValue: '1' }] })
  await new Promise(setImmediate)
  expect(held.value[0].originalLabel, 'late response cannot replace refreshed data').toBe('new')
  store.removeDict('status')
  await nextTick()
  token = null
  store.cleanDict()
  await nextTick()
  requests[2]({ data: [{ dictLabel: 'previous account', dictValue: '1' }] })
  await new Promise(setImmediate)
  expect(held.value).toStrictEqual([])
  expect(requests.length, 'logout does not refetch protected dictionaries').toBe(3)
  scope.stop()
})
