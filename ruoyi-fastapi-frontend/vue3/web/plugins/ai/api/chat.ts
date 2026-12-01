import request from '@/utils/request'
import { getToken } from '@/utils/auth'
import { i18n } from '@/i18n'
import type { ApiResponse, DataResponse, UploadResponse } from '@/types/api/contracts'
import type {
  ChatConfig,
  ChatEvent,
  ChatMetrics,
  ChatSendRequest,
  ChatSession,
  ChatSessionSummary,
} from './types'

// 获取会话列表
export function listChatSession() {
  return request<DataResponse<ChatSessionSummary[]>>({
    url: '/ai/chat/session/list',
    method: 'get',
  })
}

// 删除会话
export function delChatSession(sessionId: string) {
  return request<ApiResponse>({
    url: '/ai/chat/session/' + sessionId,
    method: 'delete',
  })
}

// 获取会话详情
export function getChatSession(sessionId: string) {
  return request<DataResponse<ChatSession>>({
    url: '/ai/chat/session/' + sessionId,
    method: 'get',
  })
}

// 获取用户对话配置
export function getUserChatConfig() {
  return request<DataResponse<ChatConfig>>({
    url: '/ai/chat/config',
    method: 'get',
  })
}

// 保存用户对话配置
export function saveUserChatConfig(data: ChatConfig) {
  return request<ApiResponse>({
    url: '/ai/chat/config',
    method: 'put',
    data: data,
  })
}

// 取消对话
export function cancelChatRun(runId: string) {
  return request<ApiResponse>({
    url: '/ai/chat/cancel',
    method: 'post',
    data: {
      runId: runId,
    },
  })
}

function chatHeaders() {
  return { ...i18n.headers, Authorization: 'Bearer ' + getToken() }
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
  let event: unknown
  try {
    event = JSON.parse(line)
  } catch (error) {
    console.error('Parse error', error)
    return
  }
  if (!event || typeof event !== 'object' || !('type' in event)) return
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

/** 后端以事件流响应传输逐行 JSON。 */
export async function* streamChat(
  payload: ChatSendRequest,
  signal: AbortSignal
): AsyncGenerator<ChatEvent> {
  const response = await fetch(import.meta.env.VITE_APP_BASE_API + '/ai/chat/send', {
    method: 'POST',
    headers: { ...chatHeaders(), 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify(payload),
  })
  if (!response.ok || !response.body)
    throw new Error(response.statusText || String(response.status))

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        const event = parseChatEvent(line)
        if (event) yield event
      }
    }
    const lastEvent = parseChatEvent(buffer + decoder.decode())
    if (lastEvent) yield lastEvent
  } finally {
    reader.releaseLock()
  }
}

export async function uploadChatImage(
  file: File
): Promise<Partial<Pick<UploadResponse, 'code' | 'fileName' | 'msg'>>> {
  const form = new FormData()
  form.append('file', file)
  const response = await fetch(import.meta.env.VITE_APP_BASE_API + '/common/upload', {
    method: 'POST',
    headers: chatHeaders(),
    body: form,
  })
  const data: unknown = await response.json()
  if (!data || typeof data !== 'object') return {}
  return {
    code: 'code' in data && typeof data.code === 'number' ? data.code : undefined,
    fileName: 'fileName' in data && typeof data.fileName === 'string' ? data.fileName : undefined,
    msg: 'msg' in data && typeof data.msg === 'string' ? data.msg : undefined,
  }
}
