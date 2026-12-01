import type { IsoTimestamp, PageQuery } from '@/types/api/contracts'

export interface AiModel {
  modelId?: number | null
  modelCode?: string | null
  modelName?: string | null
  provider?: string | null
  modelSort?: number | null
  apiKey?: string | null
  baseUrl?: string | null
  maxTokens?: number | null
  temperature?: number | null
  supportReasoning?: 'Y' | 'N' | null
  supportImages?: 'Y' | 'N' | null
  modelType?: string | null
  status?: '0' | '1' | null
  userId?: number | null
  deptId?: number | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export interface AiModelPageQuery extends AiModel, PageQuery {}
export type AiModelWrite = AiModel & { modelCode: string; baseUrl: string }

export interface ChatSendRequest {
  stream: boolean
  temperature?: number | null
  sessionId?: string | null
  modelId: number
  message: string
  isReasoning?: boolean | null
  images?: string[] | null
}

export interface ChatConfig {
  chatConfigId?: number | null
  userId?: number | null
  temperature?: number | null
  addHistoryToContext?: '0' | '1' | null
  numHistoryRuns?: number | null
  systemPrompt?: string | null
  metricsDefaultVisible?: '0' | '1' | null
  visionEnabled?: '0' | '1' | null
  imageMaxSizeMb?: number | null
  createTime?: IsoTimestamp | null
  updateTime?: IsoTimestamp | null
}

export interface ChatSessionSummary {
  sessionId: string
  sessionTitle?: string | null
  sessionType?: string | null
  userId?: string | null
  createdAt?: IsoTimestamp | null
  updatedAt?: IsoTimestamp | null
}

export interface ChatMetrics {
  inputTokens?: number | null
  totalTokens?: number | null
  outputTokens?: number | null
  reasoningTokens?: number | null
  duration?: number | null
  timeToFirstToken?: number | null
}

export interface ChatMessage {
  id?: string | null
  role?: string | null
  content?: string | null
  images?: string[] | null
  metrics?: ChatMetrics | null
  createdAt?: IsoTimestamp | null
  fromHistory?: boolean | null
  reasoningContent?: string | null
  stopAfterToolCall?: boolean | null
}

export interface ChatSession extends ChatSessionSummary {
  agentId?: string | null
  sessionData?: {
    sessionState?: Record<string, unknown> | null
    sessionMetrics?: ChatMetrics | null
  } | null
  agentData?: {
    agentId?: string | null
    model?: {
      id?: string | null
      name?: string | null
      provider?: string | null
      temperature?: number | null
    } | null
  } | null
  messages?: ChatMessage[] | null
}

/** NDJSON events from AiChatService. Streaming fields use the wire spelling. */
export type ChatEvent =
  | { type: 'content' | 'reasoning'; content: string }
  | { type: 'meta'; session_id: string }
  | { type: 'run_info'; run_id: string }
  | { type: 'metrics'; metrics: ChatMetrics }
  | { type: 'error'; error: string }
