import { createMessageWindows } from './fixtures/messageWindows'
import { expect, test } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import {
  createPluginClient,
  createPluginHostBridge,
  PLUGIN_BRIDGE_SDK_VERSION,
  PLUGIN_BRIDGE_VERSION,
  validatePluginSession,
} from '../../src/utils/pluginBridge.js'
import * as legacySdk from './fixtures/bridge-b0d16a3e/pluginBridge.js'
import { createJsonOnlyHost } from './fixtures/json-only-host.ts'

const ORIGIN = 'https://compatibility.test'
const metadata = JSON.parse(
  readFileSync(new URL('../../src/utils/pluginBridge.sdk.json', import.meta.url), 'utf8')
)
const declarations = readFileSync(
  new URL('../../src/utils/pluginBridge.d.ts', import.meta.url),
  'utf8'
)
const sourceCommit = 'b0d16a3eae1979afabb838245c00e1f816aa59e9'
const legacyRoot = new URL('./fixtures/bridge-b0d16a3e/', import.meta.url)
const provenance = JSON.parse(readFileSync(new URL('provenance.json', legacyRoot), 'utf8'))

// 完整快照保留提交中的原始字节，由目录内 .gitattributes 禁止自动换行转换。
test('checks SDK metadata against the pinned historical snapshot', () => {
  expect(provenance.sourceCommit).toBe(sourceCommit)
  expect(provenance.sourcePath).toBe('ruoyi-fastapi-frontend/src/utils/pluginBridge.js')
  expect(provenance.sdkVersion, '该历史快照没有独立 SDK 版本号').toBe(null)
  expect(provenance.bridgeVersion).toBe(1)
  expect(
    createHash('sha256')
      .update(readFileSync(new URL('pluginBridge.js', legacyRoot), 'utf8'))
      .digest('hex')
  ).toBe(provenance.sha256)
  expect(Object.hasOwn(legacySdk, 'PLUGIN_BRIDGE_SDK_VERSION')).toBe(false)
  expect(metadata).toStrictEqual({
    schemaVersion: 1,
    sdkVersion: PLUGIN_BRIDGE_SDK_VERSION,
    bridgeVersion: PLUGIN_BRIDGE_VERSION,
    capabilities: { files: 1, streams: 1 },
  })
  expect(PLUGIN_BRIDGE_SDK_VERSION).toBe('1.0.0')
  expect(PLUGIN_BRIDGE_VERSION, '源码交付版本不能改变 bridge v1 消息协议').toBe(1)
  expect(
    declarations.includes(`export const PLUGIN_BRIDGE_SDK_VERSION: '${metadata.sdkVersion}'`)
  ).toBeTruthy()
  expect(
    declarations.includes(`export const PLUGIN_BRIDGE_VERSION: ${metadata.bridgeVersion}`)
  ).toBeTruthy()
})

function clientOptions({ hostWindow, childWindow }: ReturnType<typeof createMessageWindows>) {
  return {
    pluginId: 'demo',
    eventTarget: childWindow,
    parentWindow: hostWindow,
    origin: ORIGIN,
    timeoutMs: 1000,
  }
}

test('历史客户端使用固定源码；宿主使用当前源码，实际交换 JSON、Blob 与逐条 SSE 消息', async () => {
  const pair = createMessageWindows(ORIGIN)
  const requests: Array<{ url: unknown; headers: Record<string, unknown> }> = []
  type HostOptions = Parameters<typeof createPluginHostBridge>[0]
  const streams: Array<Parameters<NonNullable<HostOptions['stream']>>[0]> = []
  const session = validatePluginSession(
    {
      pluginId: 'demo',
      bridgeVersion: 1,
      uiBase: '/apps/demo/ui/',
      apiBase: '/apps/demo/api/',
      csrfToken: 'compatibility-csrf-only',
      expiresIn: 300,
    },
    'demo'
  )
  const host = createPluginHostBridge({
    pluginId: 'demo',
    session,
    getTarget: () => pair.childWindow,
    eventTarget: pair.hostWindow,
    origin: ORIGIN,
    request: async (config) => {
      requests.push({ url: config.url, headers: config.headers as Record<string, unknown> })
      if (config.responseType === 'blob') return new Blob(['legacy download'])
      if (config.data instanceof FormData) {
        const file = config.data.get('file')
        if (!(file instanceof File)) throw new Error('Expected upload file')
        expect(await file.text()).toBe('legacy upload')
        expect(config.data.get('category')).toBe('compatibility')
        return { received: file.size }
      }
      return { code: 200, data: config.data }
    },
    stream: async function* (config) {
      streams.push(config)
      yield { event: 'tick', data: 'first', id: '5' }
      yield { event: 'tick', data: 'second', id: '6' }
    },
  })
  const client = legacySdk.createPluginClient(clientOptions(pair)) as Pick<
    ReturnType<typeof createPluginClient>,
    'ready' | 'request' | 'upload' | 'download' | 'stream' | 'destroy'
  >
  try {
    const context = await client.ready
    expect(context.capabilities?.files?.version).toBe(metadata.capabilities.files)
    expect(context.capabilities?.streams?.version).toBe(metadata.capabilities.streams)
    expect(
      await client.request({ method: 'POST', path: 'echo', data: { value: 'legacy' } })
    ).toStrictEqual({
      code: 200,
      data: { value: 'legacy' },
    })
    expect(
      await client.upload({
        path: 'files/upload',
        file: new Blob(['legacy upload']),
        fields: { category: 'compatibility' },
      })
    ).toStrictEqual({ received: 13 })
    expect(await (await client.download({ path: 'files/report' })).text()).toBe('legacy download')
    const events: unknown[] = []
    await client.stream(
      { path: 'events', params: { count: 6 }, lastEventId: '4' },
      {
        async onEvent(event) {
          await Promise.resolve()
          events.push(event)
        },
      }
    )
    expect(events).toStrictEqual([
      { event: 'tick', data: 'first', id: '5' },
      { event: 'tick', data: 'second', id: '6' },
    ])
    expect(requests.map((config) => config.url)).toStrictEqual([
      '/apps/demo/api/echo',
      '/apps/demo/api/files/upload',
      '/apps/demo/api/files/report',
    ])
    for (const config of requests) {
      expect(config.headers.isToken).toBe(false)
      expect(config.headers.Authorization).toBe(undefined)
      expect(config.headers['X-Plugin-CSRF']).toBe(session.csrfToken)
    }
    expect(streams.length).toBe(1)
    expect(streams[0].url).toBe('/apps/demo/api/events')
    expect(streams[0].params).toStrictEqual({ count: 6 })
    expect(streams[0].lastEventId).toBe('4')
    expect(streams[0].csrfToken).toBe(session.csrfToken)
    for (const message of [...pair.hostWindow.messages, ...pair.childWindow.messages]) {
      expect(message.version).toBe(1)
      expect(message.sdkVersion).toBe(undefined)
      expect(message.payload?.csrfToken).toBe(undefined)
    }
  } finally {
    client.destroy()
    host.destroy()
  }
  expect(pair.hostWindow.listeners.size).toBe(0)
  expect(pair.childWindow.listeners.size).toBe(0)
})
test('旧 JSON 协议夹具不公布新增能力；未知版本也必须在客户端拒绝，而非先发送再失败', async () => {
  for (const capabilities of [
    undefined,
    { files: { version: 2 }, streams: { version: 2 } },
    { files: { version: '1' }, streams: { version: '1' } },
  ]) {
    const pair = createMessageWindows(ORIGIN)
    const host = createJsonOnlyHost({ ...pair, origin: ORIGIN, capabilities })
    const client = createPluginClient(clientOptions(pair))
    try {
      await client.ready
      const payload = { method: 'GET' as const, path: 'info', params: { page: 1 } }
      expect(await client.request(payload)).toStrictEqual({ accepted: payload })
      await expect(
        client.upload({ path: 'files/upload', file: new Blob(['test']) })
      ).rejects.toThrow(/不支持文件传输/)
      await expect(client.download({ path: 'files/report' })).rejects.toThrow(/不支持文件传输/)
      await expect(client.stream({ path: 'events' }, { onEvent() {} })).rejects.toThrow(
        /不支持实时事件流/
      )
      expect(await client.request(payload)).toStrictEqual({ accepted: payload })
      expect(host.calls.map((message) => message.type)).toStrictEqual(['request', 'request'])
      expect(pair.hostWindow.messages.map((message) => message.type)).toStrictEqual([
        'ready',
        'request',
        'request',
      ])
    } finally {
      client.destroy()
      host.destroy()
    }
    expect(pair.hostWindow.listeners.size).toBe(0)
    expect(pair.childWindow.listeners.size).toBe(0)
  }
})
