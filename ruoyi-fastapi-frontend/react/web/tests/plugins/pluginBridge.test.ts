import { createMessageWindows } from './fixtures/messageWindows'
import { expect, test } from 'vitest'
import {
  createPluginClient,
  createPluginHostBridge,
  normalizePluginBase,
  PLUGIN_BRIDGE_MAX_BYTES,
  PLUGIN_BRIDGE_MAX_FILE_BYTES,
  validatePluginApiPath,
  validatePluginRoute,
  validatePluginSession,
} from '../../src/utils/pluginBridge.js'
import type { PluginProgress, PluginStreamEvent } from '../../src/utils/pluginBridge.js'
import { normalizeTransportPath } from '../../src/utils/transportPath.ts'

// 文件通过真实结构化克隆进入宿主，表单由宿主重建且仍使用受限会话。
async function checkFileTransfers() {
  const requests: RequestConfig[] = []
  const events: PluginProgress[] = []
  const pair = await setup({
    request: async (config) => {
      requests.push(config)
      if (config.responseType === 'blob') {
        config.onDownloadProgress({ loaded: 6, total: 6 })
        return new Blob(['报告'], { type: 'text/plain' })
      }
      if (!config.data) throw new Error('Expected upload body')
      expect(config.data.get('category')).toBe('test')
      const file = config.data.get('attachment')
      if (!(file instanceof File)) throw new Error('Expected attachment file')
      expect(file.name).toBe('报告.txt')
      expect(await file.text()).toBe('报告')
      config.onUploadProgress({ loaded: 3, total: 6 })
      config.onUploadProgress({ loaded: 6, total: 6 })
      return { received: file.size }
    },
  })
  try {
    const result = await pair.child.upload(
      {
        path: 'files/upload',
        file: new Blob(['报告']),
        filename: '报告.txt',
        fieldName: 'attachment',
        fields: { category: 'test' },
      },
      {
        onProgress: (event) => {
          events.push(event)
          throw new Error('插件回调错误')
        },
      }
    )
    expect(result).toStrictEqual({ received: 6 })
    expect(events.at(-1)).toStrictEqual({ phase: 'upload', loaded: 6, total: 6 })
    const blob = await pair.child.download(
      { path: 'files/report', params: { month: '10' } },
      { onProgress: (event) => events.push(event) }
    )
    expect(await blob.text()).toBe('报告')
    expect(blob.type).toBe('text/plain')
    expect(events.at(-1)).toStrictEqual({ phase: 'download', loaded: 6, total: 6 })
    for (const config of requests) {
      expect(config.headers.isToken).toBe(false)
      expect(config.headers['X-Plugin-CSRF']).toBe(sessionData.csrfToken)
      expect(config.headers.Authorization).toBe(undefined)
      expect(config.headers.encrypt).toBe(false)
      expect(config.timeout).toBe(120000)
      expect(config.pluginBridge).toBe(true)
    }
    expect(requests[0].headers['Content-Type']).toBe(undefined)
    expect(requests[0].url).toBe('/apps/demo/api/files/upload')
    expect(pair.child.context?.capabilities?.files?.maxBytes).toBe(PLUGIN_BRIDGE_MAX_FILE_BYTES)
  } finally {
    pair.destroy()
  }
}

const ORIGIN = 'https://example.test'
const sessionData = {
  pluginId: 'demo',
  bridgeVersion: 1,
  uiBase: '/apps/demo/ui/',
  apiBase: '/apps/demo/api/',
  csrfToken: 'csrf-token-for-tests-only',
  expiresIn: 300,
}
const flush = () => new Promise((resolve) => setImmediate(resolve))

type HostOptions = Parameters<typeof createPluginHostBridge>[0]
type RequestConfig = {
  url: string
  headers: Record<string, unknown>
  baseURL: string
  timeout: number
  pluginBridge: boolean
  responseType?: string
  data?: FormData
  signal: AbortSignal
  onDownloadProgress(event: { loaded: number; total?: number }): void
  onUploadProgress(event: { loaded: number; total?: number }): void
}

async function setup({
  request = async () => ({ code: 200, data: 'ok' }),
  now = Date.now,
  timeoutMs = 15000,
  transferTimeoutMs = 120000,
  stream,
  streamTimeoutMs = 300000,
}: Pick<HostOptions, 'now' | 'timeoutMs' | 'transferTimeoutMs' | 'stream' | 'streamTimeoutMs'> & {
  request?: (config: RequestConfig) => Promise<unknown>
} = {}) {
  const { hostWindow, childWindow } = createMessageWindows(ORIGIN)
  let target = childWindow
  let theme = 'light'
  const routes: string[] = []
  const host = createPluginHostBridge({
    pluginId: 'demo',
    session: validatePluginSession(sessionData, 'demo', '', now()),
    getTarget: () => target,
    request: (config) => request(config as RequestConfig),
    stream,
    getContext: () => ({
      theme: { mode: theme },
      language: 'zh-CN',
      timeZone: 'Asia/Shanghai',
      route: '/',
    }),
    onRoute: (route) => routes.push(route),
    eventTarget: hostWindow,
    origin: ORIGIN,
    now,
    timeoutMs,
    transferTimeoutMs,
    streamTimeoutMs,
  })
  const child = createPluginClient({
    pluginId: 'demo',
    eventTarget: childWindow,
    parentWindow: hostWindow,
    origin: ORIGIN,
    transferTimeoutMs,
    streamTimeoutMs,
  })
  await child.ready
  return {
    hostWindow,
    childWindow,
    host,
    child,
    routes,
    replaceTarget: () => {
      target = createMessageWindows(ORIGIN).childWindow
    },
    changeTheme: () => {
      theme = 'dark'
      host.updatePreferences()
    },
    destroy: () => {
      host.destroy()
      child.destroy()
    },
  }
}

test('validates plugin routes, session data and request paths', () => {
  expect(normalizePluginBase('/deployment/')).toBe('/deployment')
  for (const base of ['//evil.test', 'https://evil.test', '/a/../b', '/%2e', '/x\\y', '/x//y']) {
    expect(() => normalizePluginBase(base)).toThrow()
  }
  expect(validatePluginSession(sessionData, 'demo', '', 100).expiresAt).toBe(300100)
  expect(
    validatePluginSession(
      { ...sessionData, uiBase: '/prefix/apps/demo/ui/', apiBase: '/prefix/apps/demo/api/' },
      'demo',
      '/prefix'
    ).apiBase
  ).toBe('/prefix/apps/demo/api/')
  for (const changes of [
    { uiBase: '//evil.test/apps/demo/ui/' },
    { uiBase: 'https://example.test/apps/demo/ui/' },
    { apiBase: '/apps/other/api/' },
    { apiBase: '/prefix/apps/demo/api/' },
    { apiBase: '/apps/demo/api/../' },
    { pluginId: 'other' },
    { expiresIn: 0 },
    { expiresIn: 5000 },
    { bridgeVersion: 2 },
    { csrfToken: 'bad\nheader' },
  ])
    expect(() => validatePluginSession({ ...sessionData, ...changes }, 'demo')).toThrow()
  for (const path of ['', 'status', 'model/v1.2', 'reports/2026-10/'])
    expect(validatePluginApiPath(path)).toBe(path)
  for (const path of [
    '/status',
    '//evil.test',
    'https://evil.test',
    '..',
    'a/../b',
    'a/./b',
    'a//b',
    'a\\b',
    '%2e%2e/admin',
    '%252e%252e',
    'a%2fb',
    'a?x=1',
    'a#hash',
    'a\n',
  ]) {
    expect(() => validatePluginApiPath(path), path).toThrow()
  }
  expect(validatePluginRoute('/reports/today')).toBe('/reports/today')
  expect(() => validatePluginRoute('//outside')).toThrow()
  expect(() => validatePluginRoute('/../admin')).toThrow()
  expect(normalizeTransportPath('/root/apps/demo/api/status', '/dev-api', '/root')).toBe(
    '/apps/demo/api/status'
  )
  expect(normalizeTransportPath('/root/plugin/runtime/demo/session', '/dev-api', '/root')).toBe(
    '/plugin/runtime/demo/session'
  )
  expect(normalizeTransportPath('/dev-api/system/user', '/dev-api')).toBe('/system/user')
  expect(normalizeTransportPath('/dev-api-other/user', '/dev-api')).toBe('/dev-api-other/user')
  expect(normalizeTransportPath('/rooted/apps/demo/api/status', '/dev-api', '/root')).toBe(
    '/rooted/apps/demo/api/status'
  )
})

test('验证握手、接口请求和上下文同步，不向子页面传递宿主令牌或 CSRF 令牌', async () => {
  const requests: RequestConfig[] = []
  const pair = await setup({
    request: async (config) => {
      requests.push(config)
      return { code: 200, data: [1, 2] }
    },
  })
  expect(pair.child.context?.apiBase).toBe('/apps/demo/api/')
  expect(pair.child.context).not.toHaveProperty('csrfToken')
  const result = await pair.child.request({
    method: 'POST',
    path: 'status',
    data: { value: 3 },
    params: { page: 1 },
  })
  expect(result).toStrictEqual({ code: 200, data: [1, 2] })
  expect(requests[0].url).toBe('/apps/demo/api/status')
  expect(requests[0].baseURL).toBe('')
  expect(requests[0].headers).toStrictEqual({
    isToken: false,
    'X-Plugin-CSRF': sessionData.csrfToken,
    repeatSubmit: false,
  })
  expect(requests[0].headers.Authorization).toBe(undefined)
  expect(requests[0].pluginBridge).toBe(true)
  pair.changeTheme()
  await flush()
  expect(pair.child.context?.theme?.mode).toBe('dark')
  pair.child.navigate('/details')
  await flush()
  expect(pair.routes).toStrictEqual(['/details'])
  pair.host.updateRoute('/back')
  await flush()
  expect(pair.child.context?.route).toBe('/back')
  const events: string[] = []
  pair.child.subscribe((event) => events.push(event.type))
  pair.host.refresh()
  await flush()
  expect(events).toStrictEqual(['refresh'])
  pair.destroy()
  expect(pair.hostWindow.listeners.size).toBe(0)
  expect(pair.childWindow.listeners.size).toBe(0)
})

test('拒绝伪造来源、旧页面随机标识、无效字段和接口路径越界', async () => {
  let calls = 0
  const pair = await setup({
    request: async () => {
      calls += 1
      return {}
    },
  })
  const initialization = pair.childWindow.messages.find((message) => message.type === 'initialize')
  const message = {
    namespace: 'ruoyi.plugin',
    version: 1,
    pluginId: 'demo',
    type: 'request',
    instance: initialization?.instance,
    id: 'test',
    payload: { method: 'GET', path: 'status' },
  }
  const emit = (data: unknown, origin = ORIGIN, source: unknown = pair.childWindow) =>
    pair.hostWindow.dispatch({ data, origin, source })
  emit(message, 'https://evil.test')
  emit(message, ORIGIN, {})
  emit({ ...message, instance: 'previous-frame' })
  emit({ ...message, version: 2 })
  emit({ ...message, pluginId: 'other' })
  emit({ ...message, headers: { Authorization: 'bad' } })
  await flush()
  expect(calls).toBe(0)
  for (const payload of [
    { method: 'GET', path: '/admin' },
    { method: 'GET', path: 'status', headers: { Authorization: 'bad' } },
    { method: 'GET', path: 'status', baseURL: 'https://evil.test' },
    { method: 'GET', path: 'status', data: {} },
    { method: 'TRACE', path: 'status' },
    { method: 'POST', path: 'status', data: 'x'.repeat(PLUGIN_BRIDGE_MAX_BYTES + 1) },
    { method: 'POST', path: 'status', data: JSON.parse('{"__proto__":{"bad":true}}') },
  ]) {
    emit({ ...message, payload })
    await flush()
    expect(pair.childWindow.messages.at(-1)?.payload.ok).toBe(false)
  }
  expect(calls).toBe(0)
  pair.replaceTarget()
  emit(message)
  await flush()
  expect(calls).toBe(0)
  pair.destroy()
})

test('页面超时、销毁或会话过期后，不再返回旧请求的结果', async () => {
  {
    let now = 0
    const pending = Promise.withResolvers<unknown>()
    const calls: RequestConfig[] = []
    const pair = await setup({
      now: () => now,
      request: (config) => {
        calls.push(config)
        return pending.promise
      },
    })
    const promise = pair.child.request({ method: 'GET', path: 'slow' })
    const rejected = expect(promise).rejects.toThrow(/失效/)
    await flush()
    pair.host.destroy({ logout: true })
    await rejected
    expect(calls[0].signal.aborted).toBe(true)
    pending.resolve({ secret: 'late-result' })
    await flush()
    expect(pair.childWindow.messages.some((message) => message.type === 'result')).toBe(false)
    expect(pair.childWindow.listeners.size).toBe(0)
    pair.destroy()
  }
  {
    const pending = Promise.withResolvers<unknown>()
    const calls: RequestConfig[] = []
    const pair = await setup({
      request: (config) => {
        calls.push(config)
        return pending.promise
      },
      timeoutMs: 10,
    })
    await expect(pair.child.request({ method: 'GET', path: 'slow' })).rejects.toThrow(/超时/)
    expect(calls[0].signal.aborted).toBe(true)
    pending.resolve({ late: true })
    await flush()
    expect(pair.childWindow.messages.filter((message) => message.type === 'result').length).toBe(1)
    pair.destroy()
  }
  {
    let now = 0
    let calls = 0
    const pair = await setup({
      now: () => now,
      request: async () => {
        calls += 1
        return {}
      },
    })
    now = 301000
    const controller = new AbortController()
    const promise = pair.child.request(
      { method: 'GET', path: 'status' },
      { signal: controller.signal }
    )
    const rejected = expect(promise).rejects.toThrow(/取消/)
    await flush()
    expect(calls).toBe(0)
    controller.abort()
    await rejected
    pair.destroy()
  }
})

test('会话续期只更新宿主侧会话和 CSRF 令牌，不重新启动子页面 SDK', async () => {
  const calls: RequestConfig[] = []
  const pair = await setup({
    request: async (config) => {
      calls.push(config)
      return {}
    },
  })
  pair.host.setSession(
    validatePluginSession({ ...sessionData, csrfToken: 'renewed-csrf-token-test' }, 'demo')
  )
  await pair.child.request({ method: 'GET', path: 'status' })
  expect(calls[0].headers['X-Plugin-CSRF']).toBe('renewed-csrf-token-test')
  expect(pair.childWindow.messages.filter((message) => message.type === 'initialize').length).toBe(
    1
  )
  expect(() =>
    Reflect.apply(pair.host.setSession, pair.host, [
      { ...sessionData, apiBase: '/apps/other/api/' },
    ])
  ).toThrow()
  pair.destroy()
})

test('iframe 重载会保留 WindowProxy，但必须更换文档随机标识并取消旧请求', async () => {
  // 旧文档迟到的 ready 消息不能恢复旧连接。
  {
    const pending = Promise.withResolvers<unknown>()
    const captured: RequestConfig[] = []
    const pair = await setup({
      request: (config) => {
        captured.push(config)
        return config.url.endsWith('/slow') ? pending.promise : Promise.resolve({ code: 200 })
      },
    })
    const oldReady = pair.hostWindow.messages.find((message) => message.type === 'ready')
    const oldInit = pair.childWindow.messages.find((message) => message.type === 'initialize')
    const oldPromise = pair.child.request({ method: 'GET', path: 'slow' })
    const oldRejected = expect(oldPromise).rejects.toThrow(/关闭/)
    await flush()
    // 在同一个子窗口 WindowProxy 上模拟新文档的 SDK。
    const fresh = createPluginClient({
      pluginId: 'demo',
      eventTarget: pair.childWindow,
      parentWindow: pair.hostWindow,
      origin: ORIGIN,
    })
    await fresh.ready
    expect(captured[0].signal.aborted).toBe(true)
    const newInit = pair.childWindow.messages
      .filter((message) => message.type === 'initialize')
      .at(-1)
    if (!newInit || !oldInit) throw new Error('Missing initialization message')
    expect(newInit.instance).not.toBe(oldInit.instance)
    pair.hostWindow.dispatch({ data: oldReady, origin: ORIGIN, source: pair.childWindow })
    pending.resolve({ data: 'from-old-page' })
    await flush()
    expect(
      pair.childWindow.messages.filter((message) => message.type === 'initialize').length
    ).toBe(2)
    expect(pair.childWindow.messages.some((message) => message.type === 'result')).toBe(false)
    pair.child.destroy()
    await oldRejected
    expect(await fresh.request({ method: 'GET', path: 'status' })).toStrictEqual({ code: 200 })
    fresh.destroy()
    pair.destroy()
  }
})

test('验证并发上限和取消行为，服务端异常只返回可展示的错误文本', async () => {
  {
    const requests: RequestConfig[] = []
    const pair = await setup({
      request: (config) => {
        requests.push(config)
        return new Promise(() => {})
      },
    })
    const promises = Array.from({ length: 8 }, () =>
      pair.child.request({ method: 'GET', path: 'wait' })
    )
    const rejected = promises.map((promise) => expect(promise).rejects.toThrow(/关闭/))
    await flush()
    await expect(pair.child.request({ method: 'GET', path: 'extra' })).rejects.toThrow(/过多/)
    pair.child.destroy()
    await Promise.all(rejected)
    await flush()
    expect(requests.length).toBe(8)
    expect(requests.every((config) => config.signal.aborted)).toBe(true)
    pair.host.destroy()
  }
  {
    const pair = await setup({
      request: async () => {
        throw new Error('secret master token stack trace')
      },
    })
    await expect(pair.child.request({ method: 'GET', path: 'failure' })).rejects.toMatchObject({
      name: 'Error',
      message: '插件请求失败，请重试',
    })
    expect(JSON.stringify(pair.childWindow.messages).includes('secret master')).toBe(false)
    pair.destroy()
  }
})

test('宿主无响应时，SDK 应在握手超时后移除监听', async () => {
  const pair = createMessageWindows(ORIGIN)
  const child = createPluginClient({
    pluginId: 'demo',
    eventTarget: pair.childWindow,
    parentWindow: pair.hostWindow,
    origin: ORIGIN,
    timeoutMs: 10,
  })
  await expect(child.ready).rejects.toThrow(/初始化超时/)
  expect(pair.childWindow.listeners.size).toBe(0)
})

test('首次握手期间支持取消请求，握手前后的排队请求使用相同并发上限', async () => {
  const pair = createMessageWindows(ORIGIN)
  const child = createPluginClient({
    pluginId: 'demo',
    eventTarget: pair.childWindow,
    parentWindow: pair.hostWindow,
    origin: ORIGIN,
  })
  const controller = new AbortController()
  const promise = child.request({ method: 'GET', path: 'status' }, { signal: controller.signal })
  const cancelled = expect(promise).rejects.toThrow(/已取消/)
  controller.abort()
  await cancelled
  expect(pair.hostWindow.messages.some((message) => message.type === 'request')).toBe(false)

  const pending = Array.from({ length: 8 }, () => child.request({ method: 'GET', path: 'status' }))
  const rejected = pending.map((entry) => expect(entry).rejects.toThrow(/关闭/))
  await expect(child.request({ method: 'GET', path: 'overflow' })).rejects.toThrow(/过多/)
  child.destroy()
  await Promise.all(rejected)
  expect(pair.childWindow.listeners.size).toBe(0)
})

test('transfers structured file payloads through the host', checkFileTransfers)

test('无效文件在子页面和宿主两侧分别拒绝，下载也不能返回错误信封或过大响应', async () => {
  {
    let calls = 0
    const pair = await setup({
      request: async () => {
        calls += 1
        return {}
      },
    })
    const valid = { path: 'upload', file: new Blob(['test']) }
    for (const changes of [
      { file: 'not a file' },
      { file: new Blob([new Uint8Array(PLUGIN_BRIDGE_MAX_FILE_BYTES + 1)]) },
      { filename: '../secret' },
      { filename: 'bad\nname' },
      { fieldName: 'a\r\nb' },
      { fields: { file: 'duplicate' } },
      { fields: { number: 1 } },
      { params: null },
      { path: '//outside.test' },
      { method: 'GET' },
      { headers: { Authorization: 'forged' } },
    ])
      await expect(
        Reflect.apply(pair.child.upload, pair.child, [{ ...valid, ...changes }])
      ).rejects.toThrow()
    await expect(pair.child.download({ path: '../outside' })).rejects.toThrow()
    await expect(
      Reflect.apply(pair.child.download, pair.child, [{ path: 'ok' }, { onProgress: true }])
    ).rejects.toThrow()
    const init = pair.childWindow.messages.find((message) => message.type === 'initialize')
    pair.hostWindow.dispatch({
      origin: ORIGIN,
      source: pair.childWindow,
      data: {
        namespace: 'ruoyi.plugin',
        version: 1,
        pluginId: 'demo',
        instance: init?.instance,
        type: 'upload',
        id: 'forged-file',
        payload: {
          method: 'POST',
          path: 'upload',
          file: 'bad',
          fieldName: 'file',
          filename: 'x',
          fields: {},
        },
      },
    })
    await flush()
    expect(calls).toBe(0)
    expect(
      pair.childWindow.messages.find((message) => message.id === 'forged-file')?.payload.ok
    ).toBe(false)
    pair.destroy()
  }
  for (const body of [
    new Blob([new Uint8Array(PLUGIN_BRIDGE_MAX_FILE_BYTES + 1)]),
    new Blob(['{"code":401,"msg":"secret token"}'], { type: 'application/json' }),
    { headers: { authorization: 'secret' } },
  ]) {
    const pair = await setup({ request: async () => body })
    await expect(pair.child.download({ path: 'report' })).rejects.toThrow(/插件请求失败/)
    expect(JSON.stringify(pair.childWindow.messages).includes('secret')).toBe(false)
    pair.destroy()
  }
  {
    const pair = await setup({
      request: async () => new Blob(['{"report":true}'], { type: 'application/json' }),
    })
    expect(await (await pair.child.download({ path: 'report' })).text()).toBe('{"report":true}')
    pair.destroy()
  }
})

test('超限进度立即取消传输；取消和超时之后，迟到进度及响应均被丢弃', async () => {
  for (const mode of ['oversize', 'cancel', 'timeout', 'reload']) {
    const delayed = Promise.withResolvers<unknown>()
    const transfers: RequestConfig[] = []
    const events: PluginProgress[] = []
    const pair = await setup({
      transferTimeoutMs: mode === 'timeout' ? 10 : 120000,
      request: (value) => {
        transfers.push(value)
        return delayed.promise
      },
    })
    const controller = new AbortController()
    const promise = pair.child.download(
      { path: 'report' },
      { signal: controller.signal, onProgress: (event) => events.push(event) }
    )
    const rejected = expect(promise).rejects.toThrow()
    await flush()
    const config = transfers[0]
    if (mode === 'oversize') config.onDownloadProgress({ loaded: PLUGIN_BRIDGE_MAX_FILE_BYTES + 1 })
    if (mode === 'cancel') controller.abort()
    if (mode === 'reload') {
      pair.hostWindow.dispatch({
        origin: ORIGIN,
        source: pair.childWindow,
        data: {
          namespace: 'ruoyi.plugin',
          version: 1,
          pluginId: 'demo',
          instance: '',
          type: 'ready',
          payload: { clientId: 'new-file-document' },
        },
      })
      pair.child.destroy()
    }
    await rejected
    await flush()
    expect(config.signal.aborted).toBe(true)
    config.onDownloadProgress({ loaded: 3, total: 3 })
    delayed.resolve(new Blob(['old']))
    await flush()
    expect(events.length).toBe(0)
    pair.destroy()
  }
})

test('未公布文件能力的旧宿主立即报兼容错误；握手前调用仍可正常排队', async () => {
  for (const filesSupported of [false, true]) {
    const pair = createMessageWindows(ORIGIN)
    const child = createPluginClient({
      pluginId: 'demo',
      eventTarget: pair.childWindow,
      parentWindow: pair.hostWindow,
      origin: ORIGIN,
    })
    const pending = child.download({ path: 'report' })
    const clientId = pair.hostWindow.messages[0].payload.clientId
    pair.childWindow.dispatch({
      origin: ORIGIN,
      source: pair.hostWindow,
      data: {
        namespace: 'ruoyi.plugin',
        version: 1,
        pluginId: 'demo',
        type: 'initialize',
        instance: 'host-instance',
        payload: {
          clientId,
          ...(filesSupported ? { capabilities: { files: { version: 1 } } } : {}),
        },
      },
    })
    if (filesSupported) {
      await flush()
      const request = pair.hostWindow.messages.find((message) => message.type === 'download')
      expect(request).toBeTruthy()
      const rejected = expect(pending).rejects.toThrow(/关闭/)
      child.destroy()
      await rejected
    } else {
      await expect(pending).rejects.toThrow(/不支持文件传输/)
      child.destroy()
    }
  }
})

test('实时事件按回调 Promise 确认逐条传递，查询、游标与会话信息只交给宿主适配器', async () => {
  const gate = Promise.withResolvers<void>()
  const events: PluginStreamEvent[] = []
  let produced = 0
  const streams: Parameters<NonNullable<HostOptions['stream']>>[0][] = []
  const pair = await setup({
    stream: async function* (value) {
      streams.push(value)
      for (let i = 1; i <= 3; i++) {
        produced++
        yield { event: 'tick', data: String(i), id: String(i) }
      }
    },
  })
  const result = pair.child.stream(
    { path: 'events', params: { count: 3 }, lastEventId: '0' },
    {
      onEvent: async (event) => {
        events.push(event)
        if (event.id === '1') await gate.promise
      },
    }
  )
  await flush()
  expect(produced).toBe(1)
  expect(events.length).toBe(1)
  const config = streams[0]
  expect(config.url).toBe('/apps/demo/api/events')
  expect(config.params).toStrictEqual({ count: 3 })
  expect(config.lastEventId).toBe('0')
  expect(config.csrfToken).toBe(sessionData.csrfToken)
  expect(pair.child.context?.capabilities?.streams?.maxConcurrent).toBe(2)
  const streamMessage = pair.hostWindow.messages.find((message) => message.type === 'stream')
  for (const payload of [{ sequence: 2 }, { sequence: 1, extra: true }]) {
    pair.hostWindow.dispatch({
      origin: ORIGIN,
      source: pair.childWindow,
      data: { ...streamMessage, type: 'stream-ack', payload },
    })
  }
  await flush()
  expect(produced, '无效确认不能提前读取下一条事件').toBe(1)
  gate.resolve()
  expect(await result).toBe(undefined)
  await flush()
  expect(events.map((event) => event.id)).toStrictEqual(['1', '2', '3'])
  expect(config.signal.aborted).toBe(true)
  pair.destroy()
})

test('绕过 SDK 直接发送消息仍受宿主路径、字段和连接数校验', async () => {
  let opened = 0
  const pair = await setup({
    stream: async function* ({ signal }) {
      opened++
      await new Promise((resolve) => signal.addEventListener('abort', resolve, { once: true }))
    },
  })
  const initialize = pair.childWindow.messages.find((message) => message.type === 'initialize')
  const sendStream = (id: string, payload: unknown) =>
    pair.hostWindow.dispatch({
      origin: ORIGIN,
      source: pair.childWindow,
      data: { ...initialize, type: 'stream', id, payload },
    })
  sendStream('malformed-stream', { path: 'events', headers: { Authorization: 'forbidden' } })
  await flush()
  expect(opened).toBe(0)
  expect(pair.childWindow.messages.at(-1)?.payload.ok).toBe(false)
  for (const id of ['stream-one', 'stream-two', 'stream-three']) sendStream(id, { path: 'events' })
  await flush()
  expect(opened).toBe(2)
  expect(
    pair.childWindow.messages.find((message) => message.id === 'stream-three')?.payload.message
  ).toMatch(/连接过多/)
  pair.destroy()
})

test('初始化尚未完成时也计入实时连接数；取消排队请求后可重新排队', async () => {
  const pair = createMessageWindows(ORIGIN)
  const child = createPluginClient({
    pluginId: 'demo',
    eventTarget: pair.childWindow,
    parentWindow: pair.hostWindow,
    origin: ORIGIN,
  })
  const controller = new AbortController()
  const first = child.stream({ path: 'events' }, { onEvent() {}, signal: controller.signal })
  const second = child.stream({ path: 'events' }, { onEvent() {} })
  const firstRejected = expect(first).rejects.toThrow(/取消/)
  const secondRejected = expect(second).rejects.toThrow(/关闭/)
  await expect(child.stream({ path: 'events' }, { onEvent() {} })).rejects.toThrow(/连接过多/)
  controller.abort()
  await firstRejected
  const replacement = expect(child.stream({ path: 'events' }, { onEvent() {} })).rejects.toThrow(
    /关闭/
  )
  child.destroy()
  await Promise.all([secondRejected, replacement])
})

test('宿主主动关闭使用固定提示，不泄露鉴权异常，也不交付保留的控制消息', async () => {
  const pair = await setup({
    stream: async function* () {
      yield { id: '1', event: 'tick', data: 'first' }
      const error = new Error('secret authentication details')
      error.name = 'PluginStreamClosedError'
      throw error
    },
  })
  const events: PluginStreamEvent[] = []
  await expect(
    pair.child.stream(
      { path: 'events' },
      {
        onEvent: (event) => {
          events.push(event)
        },
      }
    )
  ).rejects.toThrow(/宿主关闭/)
  expect(events.length).toBe(1)
  expect(JSON.stringify(pair.childWindow.messages).includes('secret')).toBe(false)
  pair.destroy()
})

test('无能力协商的旧宿主不接收流请求；接口路径、任意请求头与游标注入均被拒绝', async () => {
  const pair = await setup()
  await expect(pair.child.stream({ path: 'events' }, { onEvent() {} })).rejects.toThrow(
    /不支持实时/
  )
  for (const payload of [
    { path: '../other' },
    { path: 'events', headers: {} },
    { path: 'events', method: 'POST' },
    { path: 'events', lastEventId: 'bad\nvalue' },
  ])
    await expect(pair.child.stream(payload, { onEvent() {} })).rejects.toThrow()
  await expect(Reflect.apply(pair.child.stream, pair.child, [{ path: 'events' }])).rejects.toThrow(
    /回调/
  )
  pair.destroy()
})

test('第三个实时连接被拒绝，普通 JSON 请求仍可进行；取消会关闭底层迭代器', async () => {
  const controllers = [new AbortController(), new AbortController()]
  let closed = 0
  const pair = await setup({
    stream: async function* ({ signal }) {
      try {
        yield { event: 'tick', data: 'one', id: '1' }
        await new Promise((resolve) => signal.addEventListener('abort', resolve, { once: true }))
      } finally {
        closed++
      }
    },
  })
  const requests = controllers.map((controller) =>
    pair.child.stream({ path: 'events' }, { signal: controller.signal, onEvent() {} })
  )
  const rejected = requests.map((promise) => expect(promise).rejects.toThrow(/取消/))
  await flush()
  await expect(pair.child.stream({ path: 'events' }, { onEvent() {} })).rejects.toThrow(
    /实时连接过多/
  )
  expect(await pair.child.request({ method: 'GET', path: 'ok' })).toStrictEqual({
    code: 200,
    data: 'ok',
  })
  for (const controller of controllers) controller.abort()
  await Promise.all(rejected)
  await flush()
  expect(closed).toBe(2)
  pair.destroy()
})

test('处理失败、超时、页面重载和退出均取消旧流，迟到事件不能更新当前页面', async () => {
  for (const mode of ['callback', 'timeout', 'reload', 'logout', 'oversize']) {
    const delivered: string[] = []
    const signals: AbortSignal[] = []
    let closed = false
    const pair = await setup({
      streamTimeoutMs: mode === 'timeout' ? 20 : 300000,
      stream: async function* (config) {
        signals.push(config.signal)
        try {
          yield {
            event: 'tick',
            id: '1',
            data: mode === 'oversize' ? 'x'.repeat(PLUGIN_BRIDGE_MAX_BYTES) : 'one',
          }
          if (!config.signal.aborted)
            await new Promise((resolve) =>
              config.signal.addEventListener('abort', resolve, { once: true })
            )
          yield { event: 'tick', id: '2', data: 'late' }
        } finally {
          closed = true
        }
      },
    })
    const request = pair.child.stream(
      { path: 'events' },
      {
        onEvent: (event) => {
          delivered.push(event.id)
          if (mode === 'callback') return Promise.reject(new Error('plugin callback failed'))
        },
      }
    )
    const rejected = expect(request).rejects.toThrow()
    await flush()
    if (mode === 'logout') pair.host.destroy({ logout: true })
    if (mode === 'reload') {
      pair.hostWindow.dispatch({
        origin: ORIGIN,
        source: pair.childWindow,
        data: {
          namespace: 'ruoyi.plugin',
          version: 1,
          pluginId: 'demo',
          instance: '',
          type: 'ready',
          payload: { clientId: 'new-stream-document' },
        },
      })
      pair.child.destroy()
    }
    await rejected
    await flush()
    expect(signals[0].aborted).toBe(true)
    expect(closed).toBe(true)
    expect(delivered).toStrictEqual(mode === 'oversize' ? [] : ['1'])
    pair.destroy()
  }
})
