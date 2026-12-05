import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import type { expect as assert } from 'vitest'

export async function checkRepeatSubmit(root: URL, expect: typeof assert) {
  const require = createRequire(new URL('package.json', root))
  const axios = require('axios')
  const ts = require('typescript')
  const service = axios.create()
  let snapshot: string | undefined
  let transportCalls = 0
  const session = {
    getJSON: () => snapshot && JSON.parse(snapshot),
    setJSON: (_key: string, value: unknown) => {
      snapshot = JSON.stringify(value)
    },
  }
  const mocks: Record<string, unknown> = {
    axios: { defaults: { headers: {} }, create: () => service },
    i18n: { t: String, i18n: { headers: {}, engine: { getFixedT: () => String } } },
    auth: { getToken: () => undefined },
    time: { getDisplayTimezone: () => 'Asia/Shanghai' },
    cache: { session },
    transportCrypto: {
      async encryptTransportRequest(config: unknown) {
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
    require: (id: string) => mocks[id.split('/').at(-1)!] || {},
    process: { env: {} },
    window: { location: { href: 'https://app.test/index' } },
    URL,
    URLSearchParams,
    FormData,
    console,
  })
  service.interceptors.response.clear()
  const sent: string[] = []
  service.defaults.adapter = async (config: Record<string, unknown>) => {
    sent.push(service.getUri(config))
    return { data: {}, status: 200, statusText: 'OK', headers: {}, config }
  }
  const duplicate = /alreadyProcessing|yourRequestIsBeingProcessed|utility:request\.processing/
  for (const method of ['post', 'put']) {
    snapshot = undefined
    sent.length = 0
    const url = '/system/plugin/demo/install'
    const submit = (params: unknown, options: Record<string, unknown> = {}) =>
      service.request({ method, url, params, ...options })
    await submit({ dryRun: true })
    await submit({ dryRun: false })
    await expect(submit({ dryRun: false })).rejects.toThrow(duplicate)
    expect(sent).toStrictEqual([url + '?dryRun=true', url + '?dryRun=false'])

    await submit({ page: 2, filter: 'a b', omitted: null })
    await expect(submit(new URLSearchParams('filter=a+b&page=2'))).rejects.toThrow(duplicate)
    await expect(submit(undefined, { url: url + '?filter=a%20b&page=2' })).rejects.toThrow(
      duplicate
    )
    await submit(new URLSearchParams('item=a&item=b'))
    await submit(new URLSearchParams('item=b&item=a'))
    await expect(submit(new URLSearchParams('item=b&item=a'))).rejects.toThrow(duplicate)
    await submit({ ignored: 1 }, { paramsSerializer: () => 'mode=custom' })
    await expect(submit({ mode: 'custom' })).rejects.toThrow(duplicate)

    await submit(undefined, { data: { name: 'first' } })
    await submit(undefined, { data: { name: 'second' } })
    const second = { data: { name: 'second' } }
    await expect(submit(undefined, second)).rejects.toThrow(duplicate)
    await submit(undefined, { ...second, headers: { repeatSubmit: false } })
    await submit(undefined, { ...second, headers: { 'X-Timezone': 'UTC' } })
    const previous = session.getJSON()
    session.setJSON('sessionObj', { ...previous, time: previous.time - 1000 })
    await submit(undefined, { ...second, headers: { 'X-Timezone': 'UTC' } })
  }
  const shared = { url: '/resource', params: { id: 7 }, data: { label: 'same' } }
  await service.request({ ...shared, method: 'post' })
  await service.request({ ...shared, method: 'put' })
  await expect(service.request({ ...shared, method: 'put' })).rejects.toThrow(duplicate)
  const before = transportCalls
  const previousSnapshot = snapshot
  await service.post('/large', 'x'.repeat(5 * 1024 * 1024))
  expect(snapshot).toBe(previousSnapshot)
  expect(transportCalls).toBe(before + 1)
}
