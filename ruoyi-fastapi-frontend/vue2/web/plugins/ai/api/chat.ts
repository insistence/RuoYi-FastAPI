import request from '@/utils/request'
import type { ApiResponse, DataResponse } from '@/types/api/contracts'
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
