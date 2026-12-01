import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'

export async function checkRepeatSubmit(root) {
  const require = createRequire(new URL('package.json', root))
  const axios = require('axios')
  const ts = require('typescript')
  const service = axios.create()
  let snapshot
  let transportCalls = 0
  const session = {
    getJSON: () => snapshot && JSON.parse(snapshot),
    setJSON: (_, value) => {
      snapshot = JSON.stringify(value)
    },
  }
  const mocks = {
    axios: { defaults: { headers: {} }, create: () => service },
    i18n: { t: String, i18n: { headers: {}, engine: { getFixedT: () => String } } },
    auth: { getToken: () => undefined },
    time: { getDisplayTimezone: () => 'Asia/Shanghai' },
    cache: { session },
    transportCrypto: {
      async encryptTransportRequest(config) {
        transportCalls++
        return config
      },
    },
  }
  // 加载真实请求拦截器。使用 Axios adapter 记录已发出的请求，隔离响应提示与网络。
  const source = readFileSync(new URL('src/utils/request.ts', root), 'utf8')
  const { outputText } = ts.transpileModule(source.replaceAll('import.meta.env.', 'process.env.'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  })
  runInNewContext(outputText, {
    exports: {},
    require: (id) => mocks[id.split('/').pop()] || {},
    process: { env: {} },
    window: { location: { href: 'https://app.test/index' } },
    URL,
    URLSearchParams,
    FormData,
    console,
  })
  service.interceptors.response.clear()
  const sent = []
  service.defaults.adapter = async (config) => {
    sent.push(service.getUri(config))
    return { data: {}, status: 200, statusText: 'OK', headers: {}, config }
  }
  const duplicate = /alreadyProcessing|yourRequestIsBeingProcessed|utility:request\.processing/
  for (const method of ['post', 'put']) {
    snapshot = undefined
    sent.length = 0
    const url = '/system/plugin/demo/install'
    const submit = (params, options = {}) => service.request({ method, url, params, ...options })
    await submit({ dryRun: true })
    await submit({ dryRun: false })
    await assert.rejects(submit({ dryRun: false }), duplicate)
    assert.deepEqual(sent, [url + '?dryRun=true', url + '?dryRun=false'])

    await submit({ page: 2, filter: 'a b', omitted: null })
    await assert.rejects(submit(new URLSearchParams('filter=a+b&page=2')), duplicate)
    await assert.rejects(submit(undefined, { url: url + '?filter=a%20b&page=2' }), duplicate)
    await submit(new URLSearchParams('item=a&item=b'))
    await submit(new URLSearchParams('item=b&item=a'))
    await assert.rejects(submit(new URLSearchParams('item=b&item=a')), duplicate)
    await submit({ ignored: 1 }, { paramsSerializer: () => 'mode=custom' })
    await assert.rejects(submit({ mode: 'custom' }), duplicate)

    await submit(undefined, { data: { name: 'first' } })
    await submit(undefined, { data: { name: 'second' } })
    const second = { data: { name: 'second' } }
    await assert.rejects(submit(undefined, second), duplicate)
    await submit(undefined, { ...second, headers: { repeatSubmit: false } })
    await submit(undefined, { ...second, headers: { 'X-Timezone': 'UTC' } })
    const previous = JSON.parse(snapshot)
    session.setJSON('sessionObj', { ...previous, time: previous.time - 1000 })
    await submit(undefined, { ...second, headers: { 'X-Timezone': 'UTC' } })
  }
  const shared = { url: '/resource', params: { id: 7 }, data: { label: 'same' } }
  await service.request({ ...shared, method: 'post' })
  await service.request({ ...shared, method: 'put' })
  await assert.rejects(service.request({ ...shared, method: 'put' }), duplicate)
  const before = transportCalls
  const previousSnapshot = snapshot
  await service.post('/large', 'x'.repeat(5 * 1024 * 1024))
  assert.equal(snapshot, previousSnapshot)
  assert.equal(transportCalls, before + 1)
}
