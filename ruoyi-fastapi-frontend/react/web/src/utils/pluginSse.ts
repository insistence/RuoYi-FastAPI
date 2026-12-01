import type { JsonValue, PluginStreamEvent } from './pluginBridge'
import type { TransportPolicy } from './transportCryptoPolicy'
import { i18n, t as translate } from '../i18n/index.ts'
import { PLUGIN_BRIDGE_MAX_BYTES, PLUGIN_BRIDGE_MAX_STREAM_BYTES } from './pluginBridge.js'

/**
 * 增量读取 UTF-8 SSE，限制单条事件和总字节数，不缓存完整响应。
 * EOF 丢弃尚未以空行结束的事件；重连由调用方根据业务游标决定。
 *
 * @param {ReadableStream<Uint8Array>} body 响应字节流
 * @returns {AsyncGenerator<Object>} 按服务端顺序解析的事件
 */
export async function* readPluginSse(
  body: ReadableStream<Uint8Array>,
  t: (key: string) => string = translate
): AsyncGenerator<PluginStreamEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  const encoder = new TextEncoder()
  let total = 0
  let line = ''
  let skipLf = false
  let size = 0
  let data: string[] = []
  let event = ''
  let id = ''
  const consume = () => {
    size += encoder.encode(line).byteLength + 1
    if (size > PLUGIN_BRIDGE_MAX_BYTES)
      throw new Error(t('pluginAdmin:realtime.eventContentExceeds64Kib'))
    if (!line) {
      const value = data.length ? { event: event || 'message', data: data.join('\n'), id } : null
      data = []
      event = ''
      size = 0
      return value
    }
    const colon = line.indexOf(':')
    const field = colon < 0 ? line : line.slice(0, colon)
    let value = colon < 0 ? '' : line.slice(colon + 1)
    if (value.startsWith(' ')) value = value.slice(1)
    if (field === 'data') data.push(value)
    if (field === 'event') event = value
    if (field === 'id' && !value.includes('\0')) id = value
    return null
  }
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) {
        decoder.decode()
        break
      }
      total += chunk.value.byteLength
      if (total > PLUGIN_BRIDGE_MAX_STREAM_BYTES)
        throw new Error(t('pluginAdmin:realtime.eventStreamExceeds10Mib'))
      let text = decoder.decode(chunk.value, { stream: true })
      if (!text) continue
      if (skipLf && text.startsWith('\n')) text = text.slice(1)
      skipLf = text.endsWith('\r')
      let offset = 0
      for (const match of text.matchAll(/\r\n|\r|\n/g)) {
        line += text.slice(offset, match.index)
        const value = consume()
        line = ''
        offset = match.index + match[0].length
        if (value) yield value
      }
      line += text.slice(offset)
      if (size + encoder.encode(line).byteLength > PLUGIN_BRIDGE_MAX_BYTES)
        throw new Error(t('pluginAdmin:realtime.eventContentExceeds64Kib'))
    }
  } finally {
    try {
      await reader.cancel()
    } finally {
      reader.releaseLock()
    }
  }
}

/**
 * 创建宿主专用 SSE 传输器；加密策略明确允许明文事件流时才发起请求。
 * Cookie 和 CSRF 仅由宿主发送，不暴露给插件消息。
 *
 * @param {Object} options 宿主策略、参数编码、时区和 fetch 依赖
 * @returns {Function} 接收受限配置并返回异步事件迭代器的函数
 */
export function createPluginSseTransport({
  loadPolicy,
  shouldEncryptRequest,
  serializeParams,
  getTimezone,
  getLocale,
  fetchImpl = globalThis.fetch,
  origin = globalThis.location?.origin,
}: {
  loadPolicy: () => Promise<TransportPolicy>
  shouldEncryptRequest: (config: { url: string }, policy: TransportPolicy) => boolean
  serializeParams: (params: Record<string, JsonValue>) => string
  getTimezone: () => string
  getLocale: () => string
  fetchImpl?: typeof fetch
  origin?: string
}) {
  return async function* ({
    url,
    params,
    lastEventId,
    csrfToken,
    signal,
  }: {
    url: string
    params?: Record<string, JsonValue>
    lastEventId?: string
    csrfToken: string
    signal: AbortSignal
  }): AsyncGenerator<PluginStreamEvent> {
    const locale = getLocale()
    const timezone = getTimezone()
    const t = i18n.engine.getFixedT(locale)
    const endpoint = new URL(url, origin)
    if (
      endpoint.origin !== origin ||
      !url.startsWith('/') ||
      url.startsWith('//') ||
      endpoint.search ||
      endpoint.hash
    )
      throw new Error(t('pluginAdmin:realtime.invalidLiveApiUrl'))
    const policy = await loadPolicy()
    if (shouldEncryptRequest({ url }, policy))
      throw new Error(t('pluginAdmin:realtime.theLiveApiHasNoConfiguredTransportPolicyException'))
    if (signal.aborted) throw new Error(t('pluginAdmin:realtime.liveConnectionCancelled'))
    endpoint.search = serializeParams(params || {})
    const response = await fetchImpl(endpoint.href, {
      method: 'GET',
      credentials: 'same-origin',
      redirect: 'error',
      cache: 'no-store',
      headers: {
        'Accept-Language': locale,
        Accept: 'text/event-stream',
        'X-Plugin-CSRF': csrfToken,
        'X-Timezone': timezone,
        ...(lastEventId ? { 'Last-Event-ID': lastEventId } : {}),
      },
      signal,
    })
    if (
      !response.ok ||
      response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
        'text/event-stream' ||
      !response.body
    ) {
      await response.body?.cancel()
      throw new Error(t('pluginAdmin:realtime.invalidLiveApiResponse'))
    }
    for await (const event of readPluginSse(response.body, t)) {
      if (event.event === 'ruoyi.plugin.closed') {
        const error = new Error(t('pluginAdmin:realtime.theHostClosedTheLiveConnection'))
        error.name = 'PluginStreamClosedError'
        throw error
      }
      yield event
    }
  }
}
