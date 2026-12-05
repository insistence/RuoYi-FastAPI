import { expect } from 'vitest'

// 最小 bridge v1 JSON 宿主协议夹具，不是历史宿主实现的源码快照。
// 固定旧消息形状；可传入未知能力版本，验证新客户端不会据此发起未协商请求。
interface JsonHostOptions {
  hostWindow: Window
  childWindow: Window
  origin: string
  capabilities?: unknown
}
interface JsonBridgeMessage {
  namespace: string
  version: number
  pluginId: string
  type: string
  id?: string
  instance: string
  payload: Record<string, unknown>
}
export function createJsonOnlyHost({
  hostWindow,
  childWindow,
  origin,
  capabilities,
}: JsonHostOptions) {
  const instance = 'json-host-protocol-v1'
  const calls: Array<{ type: string }> = []
  const send = (type: string, payload: unknown, id?: string) => {
    childWindow.postMessage(
      {
        namespace: 'ruoyi.plugin',
        version: 1,
        pluginId: 'demo',
        type,
        instance,
        payload,
        ...(id === undefined ? {} : { id }),
      },
      origin
    )
  }
  const listener = (event: MessageEvent<JsonBridgeMessage>) => {
    expect(event.origin).toBe(origin)
    expect(event.source).toBe(childWindow)
    const message = event.data
    expect(message.namespace).toBe('ruoyi.plugin')
    expect(message.version).toBe(1)
    expect(message.pluginId).toBe('demo')
    expect(
      Object.keys(message).every((key) =>
        ['namespace', 'version', 'pluginId', 'type', 'instance', 'payload', 'id'].includes(key)
      )
    ).toBe(true)
    if (message.type === 'ready') {
      expect(message.instance).toBe('')
      expect(Object.keys(message.payload)).toStrictEqual(['clientId'])
      send('initialize', {
        clientId: message.payload.clientId,
        uiBase: '/apps/demo/ui/',
        apiBase: '/apps/demo/api/',
        ...(capabilities === undefined ? {} : { capabilities }),
      })
      return
    }
    expect(message.instance).toBe(instance)
    if (message.type === 'cancel') return
    calls.push(message)
    send(
      'result',
      message.type === 'request'
        ? { ok: true, data: { accepted: message.payload } }
        : { ok: false, message: 'JSON 协议夹具不支持该请求' },
      message.id
    )
  }
  hostWindow.addEventListener('message', listener)
  return {
    calls,
    destroy: () => hostWindow.removeEventListener('message', listener),
  }
}
