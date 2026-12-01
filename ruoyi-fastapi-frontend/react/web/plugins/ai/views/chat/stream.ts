import type { ChatEvent, ChatMetrics } from '../../api/types'
import { t as translate } from '../../../../src/i18n/index.ts'
/** Parse the backend's newline-delimited JSON, including a final line without a newline. */
export async function readChatStream(
  body: ReadableStream<Uint8Array> | null,
  onEvent: (event: ChatEvent) => void,
  signal?: AbortSignal,
  t: (key: string) => string = translate
) {
  if (!body) throw new Error(t('plugin.ai:theServerDidNotReturnConversationContent'))
  const reader = body.getReader(),
    decoder = new TextDecoder()
  let buffer = '',
    completed = false
  const emit = (line: string) => {
    const event = parseChatEvent(line)
    if (event) onEvent(event)
  }
  try {
    while (!signal?.aborted) {
      const { done, value } = await reader.read()
      if (done) {
        buffer += decoder.decode()
        if (buffer.trim()) emit(buffer)
        completed = true
        break
      }
      buffer += decoder.decode(value, { stream: true })
      let newline
      while ((newline = buffer.indexOf('\n')) !== -1) {
        emit(buffer.slice(0, newline))
        buffer = buffer.slice(newline + 1)
      }
    }
  } finally {
    if (!completed) await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

function isChatMetrics(value: unknown): value is ChatMetrics {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const fields = value as Record<string, unknown>
  const numericKeys: (keyof ChatMetrics)[] = [
    'inputTokens',
    'totalTokens',
    'outputTokens',
    'reasoningTokens',
    'duration',
    'timeToFirstToken',
  ]
  return numericKeys.every((key) => fields[key] == null || typeof fields[key] === 'number')
}

function parseChatEvent(line: string): ChatEvent | undefined {
  if (!line.trim()) return
  const event: unknown = JSON.parse(line)
  if (!event || typeof event !== 'object') return
  if ('code' in event && typeof event.code === 'number' && event.code !== 200) {
    return {
      type: 'error',
      error: 'msg' in event && typeof event.msg === 'string' ? event.msg : '',
    }
  }
  if (!('type' in event)) return
  switch (event.type) {
    case 'content':
    case 'reasoning':
      if ('content' in event && typeof event.content === 'string') {
        return { type: event.type, content: event.content }
      }
      break
    case 'meta':
      if ('session_id' in event && typeof event.session_id === 'string') {
        return { type: event.type, session_id: event.session_id }
      }
      break
    case 'run_info':
      if ('run_id' in event && typeof event.run_id === 'string') {
        return { type: event.type, run_id: event.run_id }
      }
      break
    case 'metrics':
      if ('metrics' in event && isChatMetrics(event.metrics)) {
        return { type: event.type, metrics: event.metrics }
      }
      break
    case 'error':
      if ('error' in event && typeof event.error === 'string') {
        return { type: event.type, error: event.error }
      }
      break
  }
}
