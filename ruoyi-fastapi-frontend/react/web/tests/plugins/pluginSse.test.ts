import { getTransportCryptoPolicy } from '../../src/utils/transportCryptoPolicy'
import { expect, test } from 'vitest'
import { readPluginSse, createPluginSseTransport } from '../../src/utils/pluginSse.ts'
import {
  PLUGIN_BRIDGE_MAX_BYTES,
  PLUGIN_BRIDGE_MAX_STREAM_BYTES,
} from '../../src/utils/pluginBridge.js'

test('decodes SSE chunks and terminates interrupted or revoked streams', async () => {
  const encoder = new TextEncoder()
  const collect = async <T>(source: AsyncIterable<T>) => {
    const output = []
    for await (const event of source) output.push(event)
    return output
  }
  const chunks = (values: Uint8Array[], onCancel = () => {}) =>
    new ReadableStream({
      start(controller) {
        for (const value of values) controller.enqueue(value)
        controller.close()
      },
      cancel: onCancel,
    })
  const input =
    '\uFEFF: heartbeat\r\nid: 1\r\nevent: tick\r\ndata: 你好😀\r\ndata: second\r\n\r\n' +
    'id: ignored\0id\ndata:\n\n' +
    'id:\revent:\rdata: reset\r\r' +
    'data: unfinished'
  const bytes = encoder.encode(input)
  const expected = [
    { id: '1', event: 'tick', data: '你好😀\nsecond' },
    { id: '1', event: 'message', data: '' },
    { id: '', event: 'message', data: 'reset' },
  ]
  for (const size of [1, 2, 7, bytes.length]) {
    const split = []
    for (let offset = 0; offset < bytes.length; offset += size)
      split.push(bytes.slice(offset, offset + size))
    expect(await collect(readPluginSse(chunks(split)))).toStrictEqual(expected)
  }
  await expect(collect(readPluginSse(chunks([new Uint8Array([0xff])])))).rejects.toThrow()
  await expect(collect(readPluginSse(chunks([new Uint8Array([0xe4, 0xb8])])))).rejects.toThrow()
  await expect(
    collect(readPluginSse(chunks([encoder.encode('data: ' + 'a'.repeat(PLUGIN_BRIDGE_MAX_BYTES))])))
  ).rejects.toThrow(/64 KiB/)
  await expect(
    collect(readPluginSse(chunks([encoder.encode('data: a\n'.repeat(9000))])))
  ).rejects.toThrow(/64 KiB/)
  await expect(
    collect(readPluginSse(chunks([new Uint8Array(PLUGIN_BRIDGE_MAX_STREAM_BYTES + 1)])))
  ).rejects.toThrow(/10 MiB/)
  let cancelled = false
  const infinite = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode('data: one\n\ndata: two\n\n'))
    },
    cancel() {
      cancelled = true
    },
  })
  for await (const event of readPluginSse(infinite)) {
    expect(event.data).toBe('one')
    break
  }
  expect(cancelled).toBe(true)
  expect(infinite.locked).toBe(false)

  // 读取中断不能伪装成正常 EOF；异常结束仍释放字节流锁。
  let interrupt: () => void = () => {
    throw new Error('Stream has not started')
  }
  const brokenBody = new ReadableStream({
    start(controller) {
      interrupt = () => controller.error(new Error('network disconnected'))
      controller.enqueue(encoder.encode('data: first\n\n'))
    },
  })
  const brokenStream = readPluginSse(brokenBody)
  expect((await brokenStream.next()).value.data).toBe('first')
  interrupt()
  await expect(brokenStream.next()).rejects.toThrow(/network disconnected/)
  expect(brokenBody.locked).toBe(false)

  const fetched: Parameters<typeof fetch>[] = []
  let encrypted = false
  let response = () =>
    new Response('id: 5\ndata: result\n\n', {
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
    })
  const stream = createPluginSseTransport({
    loadPolicy: async () => ({
      transportCryptoEnabled: encrypted,
      transportCryptoActive: encrypted,
      transportCryptoMode: encrypted ? 'required' : 'off',
      enabledPaths: [],
      requiredPaths: [],
      excludePaths: [],
      envelopeVersion: '1',
      publicKeyUrl: '/transport/crypto/public-key',
      requestEnvelopeAlgorithm: '',
      responseEnvelopeAlgorithm: '',
      maxEncryptedGetUrlLength: 0,
      configExpireAt: 0,
      retryAt: 0,
    }),
    shouldEncryptRequest: (_, policy) => policy.transportCryptoActive,
    serializeParams: (params) =>
      new URLSearchParams(
        Object.entries(params).map(([key, value]) => [key, String(value)])
      ).toString(),
    getTimezone: () => 'Asia/Shanghai',
    getLocale: () => 'zh-CN',
    origin: 'https://test',
    fetchImpl: async (...args) => {
      fetched.push(args)
      return response()
    },
  })
  const config = {
    url: '/prefix/apps/demo/api/events',
    params: { count: 5 },
    lastEventId: '4',
    csrfToken: 'host-only',
    signal: new AbortController().signal,
  }
  expect(await collect(stream(config))).toStrictEqual([
    { id: '5', event: 'message', data: 'result' },
  ])
  expect(fetched[0][0]).toBe('https://test/prefix/apps/demo/api/events?count=5')
  expect(fetched[0][1]?.headers).toStrictEqual({
    Accept: 'text/event-stream',
    'X-Plugin-CSRF': 'host-only',
    'X-Timezone': 'Asia/Shanghai',
    'Accept-Language': 'zh-CN',
    'Last-Event-ID': '4',
  })
  expect(fetched[0][1]?.credentials).toBe('same-origin')
  expect(fetched[0][1]?.redirect).toBe('error')
  encrypted = true
  await expect(collect(stream(config))).rejects.toThrow(/策略例外/)
  expect(fetched.length).toBe(1)
  encrypted = false
  for (const url of [
    'https://evil.test/api',
    '//evil.test/api',
    '/apps/demo/api?x=1',
    '/apps/demo/api#x',
  ])
    await expect(collect(stream({ ...config, url }))).rejects.toThrow(/地址无效/)
  const aborted = new AbortController()
  aborted.abort()
  await expect(collect(stream({ ...config, signal: aborted.signal }))).rejects.toThrow(/取消/)
  expect(fetched.length).toBe(1)
  for (const value of [
    new Response('{}', { headers: { 'Content-Type': 'application/json' } }),
    new Response('error', { status: 401 }),
    new Response(null, { status: 204 }),
  ]) {
    response = () => value
    await expect(collect(stream(config))).rejects.toThrow(/响应无效/)
  }

  // 宿主保留的关闭事件必须转换为失败，不能交给业务或当作正常 EOF。
  response = () =>
    new Response(
      'id: 1\ndata: first\n\nevent: ruoyi.plugin.closed\ndata: {"code":403,"reason":"access_revoked"}\n\n',
      {
        headers: { 'Content-Type': 'text/event-stream' },
      }
    )
  const revoked = stream(config)
  expect((await revoked.next()).value.data).toBe('first')
  await expect(revoked.next()).rejects.toSatisfy(
    (error) => error.name === 'PluginStreamClosedError'
  )
  for (const partial of [
    'data: unfinished\n',
    'data: unfinished\r',
    'data: unfinished\n\nevent: custom\ndata: partial\n',
  ]) {
    response = () =>
      new Response(partial + 'event: ruoyi.plugin.closed\ndata: {"code":403}\n\n', {
        headers: { 'Content-Type': 'text/event-stream' },
      })
    const values: string[] = []
    await expect(async () => {
      for await (const event of stream(config)) values.push(event.data)
    }).rejects.toSatisfy((error) => error.name === 'PluginStreamClosedError')
    expect(values).toStrictEqual(partial.includes('\n\n') ? ['unfinished'] : [])
  }
  // 策略加载期间切换语言不会改变已发起连接的协商信息；下一条连接采用新语言。
  const gate = Promise.withResolvers<void>()
  let currentLocale = 'en-US'
  let currentTimezone = 'UTC'
  const snapshots: Headers[] = []
  const localizedStream = createPluginSseTransport({
    loadPolicy: async () => {
      await gate.promise
      return getTransportCryptoPolicy()
    },
    shouldEncryptRequest: () => false,
    serializeParams: () => '',
    getTimezone: () => currentTimezone,
    getLocale: () => currentLocale,
    origin: 'https://test',
    fetchImpl: async (_, options) => {
      snapshots.push(new Headers(options?.headers))
      return new Response('data: ready\n\n', { headers: { 'Content-Type': 'text/event-stream' } })
    },
  })
  const firstConnection = collect(localizedStream(config))
  currentLocale = 'zh-CN'
  currentTimezone = 'Asia/Shanghai'
  gate.resolve()
  await firstConnection
  await collect(localizedStream(config))
  expect(snapshots[0].get('Accept-Language')).toBe('en-US')
  expect(snapshots[0].get('X-Timezone')).toBe('UTC')
  expect(snapshots[1].get('Accept-Language')).toBe('zh-CN')
  expect(snapshots[1].get('X-Timezone')).toBe('Asia/Shanghai')
})
