<template>
  <div class="app-container chat-container">
    <el-container class="chat-layout">
      <!-- 侧边栏：会话历史 -->
      <el-aside class="session-sidebar">
        <div class="sidebar-header">
          <el-button
            type="primary"
            class="new-chat-btn"
            icon="Plus"
            @click="clearChat"
            >{{ t('plugin.ai:newConversation') }}</el-button
          >
        </div>
        <div
          class="session-list"
          v-loading="sessionLoading"
        >
          <div
            v-for="session in sessionList"
            :key="session.sessionId"
            :class="['session-item', { active: currentSessionId === session.sessionId }]"
          >
            <button
              type="button"
              class="session-open"
              :aria-current="currentSessionId === session.sessionId ? 'true' : undefined"
              @click="loadSession(session.sessionId)"
            >
              <span class="session-icon">
                <el-icon><ChatDotRound /></el-icon>
              </span>
              <span class="session-info">
                <span class="session-title">
                  {{ session.sessionTitle || t('plugin.ai:newConversation') }}
                </span>
                <span class="session-time">
                  {{ parseTime(session.createdAt) }}
                </span>
              </span>
            </button>
            <el-button
              class="delete-btn"
              type="danger"
              link
              icon="Delete"
              :aria-label="t('plugin.ai:delete')"
              @click.stop="handleDeleteSession(session.sessionId)"
            ></el-button>
          </div>
          <div
            v-if="sessionList.length === 0 && !sessionLoading"
            class="empty-session"
          >
            {{ t('plugin.ai:noConversationHistory') }}
          </div>
        </div>
      </el-aside>

      <!-- 主区域：对话框 -->
      <el-main class="chat-main">
        <div class="chat-header">
          <div class="header-left">
            <span class="header-title">{{ t('plugin.ai:aIAssistant') }}</span>
          </div>
          <div class="header-right">
            <el-tooltip
              :content="t('plugin.ai:globalSettings')"
              placement="bottom"
            >
              <el-button
                icon="Setting"
                :aria-label="t('plugin.ai:globalSettings')"
                circle
                @click="openConfigDialog"
              ></el-button>
            </el-tooltip>
            <el-select
              v-model="currentModelId"
              :placeholder="t('plugin.ai:chooseAModel')"
              size="large"
              class="model-picker"
            >
              <el-option
                v-for="item in modelOptions"
                :key="item.modelId ?? undefined"
                :label="`${item.provider}/${item.modelCode}`"
                :value="item.modelId ?? 0"
              />
            </el-select>
          </div>
        </div>

        <div
          class="chat-history"
          ref="chatHistoryRef"
          @scroll="handleScroll"
        >
          <div
            class="chat-content"
            ref="chatContentRef"
            :class="{ 'is-empty': messageList.length === 0 }"
          >
            <div
              v-if="messageList.length === 0"
              class="welcome-screen"
            >
              <div class="welcome-icon">
                <el-icon size="40"><Service /></el-icon>
              </div>
              <h2>{{ t('plugin.ai:helloIAmYourAIAssistant') }}</h2>
              <p>{{ t('plugin.ai:enterAQuestionBelowToStartAConversation') }}</p>
            </div>

            <div
              v-for="(msg, index) in messageList"
              :key="index"
              :class="['message-row', msg.role === 'user' ? 'message-user' : 'message-ai']"
            >
              <div class="message-avatar">
                <el-avatar
                  :icon="msg.role === 'user' ? 'UserFilled' : 'Service'"
                  :size="40"
                  :class="msg.role === 'user' ? 'avatar-user' : 'avatar-ai'"
                ></el-avatar>
              </div>
              <div class="message-content-wrapper">
                <div class="message-sender">
                  {{ msg.role === 'user' ? t('plugin.ai:me') : t('plugin.ai:aIAssistant') }}
                  <span
                    class="message-time"
                    v-if="msg.createdAt"
                    >{{ parseTime(msg.createdAt) }}</span
                  >
                </div>
                <div class="message-bubble">
                  <div v-if="msg.role === 'user'">
                    <div
                      v-if="msg.images && msg.images.length > 0"
                      class="user-images"
                    >
                      <el-image
                        v-for="(img, idx) in msg.images"
                        :key="idx"
                        :src="getImageUrl(img)"
                        :preview-src-list="msg.images.map(getImageUrl)"
                        fit="cover"
                        preview-teleported
                        class="user-image-item"
                      />
                    </div>
                    <div class="user-text">{{ msg.content }}</div>
                  </div>
                  <AiMessage
                    v-else
                    :content="msg.content ?? undefined"
                    :reasoning-content="msg.reasoningContent ?? undefined"
                    :loading="loading && index === messageList.length - 1"
                  />
                </div>
                <div class="message-footer">
                  <div class="footer-actions">
                    <el-tooltip
                      :content="t('plugin.ai:copy')"
                      placement="top"
                    >
                      <el-button
                        link
                        type="info"
                        :icon="DocumentCopy"
                        :aria-label="t('plugin.ai:copy')"
                        size="small"
                        @click="copyText(msg.content)"
                      ></el-button>
                    </el-tooltip>
                    <div
                      v-if="userConfig.metricsDefaultVisible == '0' && hasMetrics(msg)"
                      class="message-metrics"
                    >
                      <span
                        v-if="msg.metrics?.duration !== null && msg.metrics?.duration !== undefined"
                        >{{ t('plugin.ai:duration')
                        }}{{ formatNumber(msg.metrics.duration, 3) }} s</span
                      >
                      <span
                        v-if="
                          msg.metrics?.inputTokens !== null &&
                          msg.metrics?.inputTokens !== undefined
                        "
                        >{{ t('plugin.ai:input') }}{{ msg.metrics.inputTokens }} tokens</span
                      >
                      <span
                        v-if="
                          msg.metrics?.outputTokens !== null &&
                          msg.metrics?.outputTokens !== undefined
                        "
                        >{{ t('plugin.ai:output') }}{{ msg.metrics.outputTokens }} tokens</span
                      >
                      <span
                        v-if="
                          msg.metrics?.totalTokens !== null &&
                          msg.metrics?.totalTokens !== undefined
                        "
                        >{{ t('plugin.ai:total') }}{{ msg.metrics.totalTokens }} tokens</span
                      >
                      <span
                        v-if="
                          msg.metrics?.reasoningTokens !== null &&
                          msg.metrics?.reasoningTokens !== undefined
                        "
                        >{{ t('plugin.ai:reasoning')
                        }}{{ msg.metrics.reasoningTokens }} tokens</span
                      >
                    </div>
                  </div>
                  <div
                    v-if="msg.role === 'assistant'"
                    class="model-info"
                  >
                    <el-tag
                      size="small"
                      type="info"
                      effect="plain"
                      v-if="currentSessionAgentData?.model"
                    >
                      {{ currentSessionAgentData.model.provider }} /
                      {{ currentSessionAgentData.model.id }}
                    </el-tag>
                    <el-tag
                      size="small"
                      type="info"
                      effect="plain"
                      v-else-if="currentModelInfo"
                    >
                      {{ currentModelInfo.provider }} /
                      {{ currentModelInfo.modelCode }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="chat-input-area">
          <div class="input-wrapper">
            <el-input
              v-model="inputMessage"
              type="textarea"
              :rows="3"
              resize="none"
              :placeholder="t('plugin.ai:enterYourQuestionEnterToSendShiftEnterForA')"
              @keydown.enter.exact.prevent="handleSend"
              :disabled="loading"
            />
            <div
              class="selected-images"
              v-if="userConfig.visionEnabled == '0' && inputImages.length"
            >
              <el-image
                v-for="(img, idx) in inputImages"
                :key="idx"
                :src="getImageUrl(img)"
                :preview-src-list="inputImages.map(getImageUrl)"
                fit="cover"
                preview-teleported
                class="selected-image-item"
              />
            </div>
            <div class="input-actions">
              <div class="left-actions">
                <el-tooltip
                  v-if="
                    currentModelInfo &&
                    currentModelInfo.supportImages === 'Y' &&
                    userConfig.visionEnabled == '0'
                  "
                  :content="t('plugin.ai:uploadImages')"
                  placement="top"
                >
                  <el-button
                    circle
                    text
                    :icon="Picture"
                    :aria-label="t('plugin.ai:uploadImages')"
                    @click="triggerImageUpload"
                  />
                </el-tooltip>
                <el-button
                  v-if="currentModelInfo && currentModelInfo.supportReasoning === 'Y'"
                  class="toggle-chip"
                  size="small"
                  :type="chatConfig.isReasoning ? 'primary' : ''"
                  :plain="!chatConfig.isReasoning"
                  @click="chatConfig.isReasoning = !chatConfig.isReasoning"
                >
                  <template #icon>
                    <svg-icon icon-class="deepthink" />
                  </template>
                  {{ t('plugin.ai:deepReasoning') }}</el-button
                >
              </div>
              <el-button
                :type="loading ? 'danger' : 'primary'"
                :icon="loading ? 'VideoPause' : 'Promotion'"
                @click="handleMainAction"
                :disabled="!loading && !inputMessage.trim() && !inputImages.length"
              >
                {{ loading ? t('plugin.ai:stop') : t('plugin.ai:send') }}
              </el-button>
            </div>
          </div>
        </div>
      </el-main>
    </el-container>

    <!-- 全局配置弹窗 -->
    <el-dialog
      v-model="showConfigDialog"
      :title="t('plugin.ai:globalUserSettings')"
      width="700px"
      append-to-body
      class="chat-config-dialog"
    >
      <el-form
        :model="editingUserConfig"
        label-width="150px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:defaultTemperature')">
              <el-input-number
                v-model="editingUserConfig.temperature"
                :min="0"
                :max="2"
                :step="0.1"
                :precision="1"
                :placeholder="t('plugin.ai:defaultTemperature')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:includeConversationHistory')">
              <el-switch
                active-value="0"
                inactive-value="1"
                :model-value="editingUserConfig.addHistoryToContext ?? undefined"
                @update:model-value="
                  editingUserConfig.addHistoryToContext = $event === '1' ? '1' : '0'
                "
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="t('plugin.ai:historyRounds')"
              v-if="editingUserConfig.addHistoryToContext == '0'"
            >
              <el-input-number
                v-model="editingUserConfig.numHistoryRuns"
                :min="1"
                :max="20"
                :placeholder="t('plugin.ai:historyRounds')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:showMetricsByDefault')">
              <el-switch
                active-value="0"
                inactive-value="1"
                :model-value="editingUserConfig.metricsDefaultVisible ?? undefined"
                @update:model-value="
                  editingUserConfig.metricsDefaultVisible = $event === '1' ? '1' : '0'
                "
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:enableVision')">
              <el-switch
                active-value="0"
                inactive-value="1"
                :model-value="editingUserConfig.visionEnabled ?? undefined"
                @update:model-value="editingUserConfig.visionEnabled = $event === '1' ? '1' : '0'"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="t('plugin.ai:maximumImageSize')"
              v-if="editingUserConfig.visionEnabled"
            >
              <el-input-number
                v-model="editingUserConfig.imageMaxSizeMb"
                :min="1"
                :max="50"
                :placeholder="t('plugin.ai:imageSize')"
                style="width: 100%"
              >
                <template #suffix>
                  <span>MB</span>
                </template>
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="t('plugin.ai:systemPrompt')">
              <el-input
                v-model="editingUserConfig.systemPrompt"
                type="textarea"
                :rows="4"
                :placeholder="t('plugin.ai:setTheGlobalSystemPrompt')"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showConfigDialog = false">{{ t('plugin.ai:cancel') }}</el-button>
          <el-button
            type="primary"
            @click="handleSaveConfig"
            >{{ t('plugin.ai:save') }}</el-button
          >
        </span>
      </template>
    </el-dialog>
    <input
      v-if="userConfig.visionEnabled"
      ref="imageInputRef"
      type="file"
      hidden
      accept="image/*"
      multiple
      class="chat-image-input"
      @change="handleImageInputChange"
    />
  </div>
</template>

<script setup lang="ts" name="AiChat">
import type {
  AiModel,
  ChatConfig,
  ChatMessage,
  ChatSession,
  ChatSessionSummary,
} from '../../api/types'
import { i18n } from '@/i18n'
import { parseTime } from '@/utils/ruoyi'
import { formatNumber } from '@/i18n/numbers'
import { t } from '../../i18n'
import { listModelAll } from '../../api/model'
import {
  listChatSession,
  delChatSession,
  getChatSession,
  getUserChatConfig,
  saveUserChatConfig,
  cancelChatRun,
  streamChat,
  uploadChatImage,
} from '../../api/chat'
import AiMessage from './components/AiMessage.vue'
import { Picture, DocumentCopy } from '@element-plus/icons-vue'
import { v4 as uuidv4 } from 'uuid'
import { useResizeObserver } from '@vueuse/core'
import { preloadCodeBlockRuntime } from 'markstream-vue'

preloadCodeBlockRuntime()

const proxy = getCurrentInstance()!.proxy!

const modelOptions = ref<AiModel[]>([])
const currentModelId = ref<number>()
const messageList = ref<ChatMessage[]>([])
const inputMessage = ref('')
const inputImages = ref<string[]>([])
const loading = ref(false)
const chatHistoryRef = ref<HTMLElement | null>(null)
const chatContentRef = ref<HTMLElement | null>(null)
const currentSessionId = ref<string | null>(null)
const showConfigDialog = ref(false)
const imageInputRef = ref<HTMLInputElement | null>(null)
const sessionList = ref<ChatSessionSummary[]>([])
const sessionLoading = ref(false)
const abortController = shallowRef<AbortController | null>(null)
const currentRunId = ref<string | null>(null)
const isAutoScroll = ref(true)
const currentSessionAgentData = ref<ChatSession['agentData']>(null)
const isProgrammaticScroll = ref(false)
let scrollTimeout: ReturnType<typeof setTimeout> | null = null

function generateSessionId() {
  return uuidv4()
}

const chatConfig = reactive({ isReasoning: true })

const userConfig = reactive<ChatConfig>({
  chatConfigId: undefined,
  userId: undefined,
  temperature: undefined,
  addHistoryToContext: '0',
  numHistoryRuns: 3,
  systemPrompt: '',
  metricsDefaultVisible: '1',
  visionEnabled: '0',
  imageMaxSizeMb: 5,
  createTime: undefined,
  updateTime: undefined,
})

const editingUserConfig = reactive<ChatConfig>({
  chatConfigId: undefined,
  userId: undefined,
  temperature: undefined,
  addHistoryToContext: '0',
  numHistoryRuns: 3,
  systemPrompt: '',
  metricsDefaultVisible: '1',
  visionEnabled: '0',
  imageMaxSizeMb: 5,
  createTime: undefined,
  updateTime: undefined,
})

const currentModelInfo = computed(() => {
  if (!currentModelId.value) return null
  return modelOptions.value.find((m) => m.modelId === currentModelId.value)
})

function loadUserConfig() {
  getUserChatConfig().then((res) => {
    if (res.data) {
      Object.assign(userConfig, res.data)
      Object.assign(editingUserConfig, res.data)
    }
  })
}

function openConfigDialog() {
  Object.assign(editingUserConfig, userConfig)
  showConfigDialog.value = true
}

function handleSaveConfig() {
  const payload = { ...editingUserConfig }
  saveUserChatConfig(payload).then(() => {
    proxy.$modal.msgSuccess(t('plugin.ai:settingsSaved'))
    showConfigDialog.value = false
    loadUserConfig()
  })
}

function hasMetrics(msg: ChatMessage) {
  const m = msg?.metrics
  if (!m) return false
  return (
    (m.inputTokens !== null && m.inputTokens !== undefined) ||
    (m.outputTokens !== null && m.outputTokens !== undefined) ||
    (m.totalTokens !== null && m.totalTokens !== undefined) ||
    (m.reasoningTokens !== null && m.reasoningTokens !== undefined) ||
    (m.duration !== null && m.duration !== undefined)
  )
}

function getImageUrl(url?: string | null) {
  if (!url) return ''
  if (url.startsWith('http') || url.startsWith('https') || url.startsWith('blob:')) {
    return url
  }
  return import.meta.env.VITE_APP_BASE_API + url
}

function getModels() {
  listModelAll().then((res) => {
    modelOptions.value = res.data
    if (modelOptions.value.length > 0) {
      currentModelId.value = modelOptions.value[0].modelId ?? undefined
    }
  })
}

function getSessions() {
  sessionLoading.value = true
  listChatSession().then((res) => {
    sessionList.value = res.data
    // 按创建时间倒序排序
    if (sessionList.value && sessionList.value.length > 0) {
      sessionList.value.sort((a, b) => {
        const dateA = Date.parse(a.createdAt ?? '') || 0
        const dateB = Date.parse(b.createdAt ?? '') || 0
        return dateB - dateA
      })
    }
    sessionLoading.value = false
  })
}

function loadSession(sessionId: string) {
  if (currentSessionId.value === sessionId) return
  currentSessionId.value = sessionId
  messageList.value = []
  loading.value = true
  getChatSession(sessionId).then((res) => {
    messageList.value = res.data.messages ?? []
    currentSessionAgentData.value = res.data.agentData
    loading.value = false
    isAutoScroll.value = true
    scrollToBottom()
  })
}

function handleDeleteSession(sessionId: string) {
  proxy.$modal
    .confirm(t('plugin.ai:deleteThisConversation'))
    .then(function () {
      return delChatSession(sessionId)
    })
    .then(() => {
      getSessions()
      if (currentSessionId.value === sessionId) {
        clearChat()
      }
      proxy.$modal.msgSuccess(t('plugin.ai:deletedSuccessfully'))
    })
    .catch(() => {})
}

async function sendRequest(text: string, images: string[]) {
  const modelId = currentModelId.value
  if (!modelId) {
    proxy.$modal.msgError(t('plugin.ai:chooseAModelFirst'))
    return
  }

  const requestLocale = i18n.locale
  loading.value = true
  const assistantMessage = reactive<ChatMessage>({
    role: 'assistant',
    content: '',
    reasoningContent: '',
  })
  messageList.value.push(assistantMessage)
  scrollToBottom()
  isAutoScroll.value = true

  const controller = new AbortController()
  abortController.value = controller
  try {
    const events = streamChat(
      {
        modelId,
        message: text,
        images,
        sessionId: currentSessionId.value,
        isReasoning: chatConfig.isReasoning,
      },
      controller.signal
    )
    let needRefreshSessions = false
    for await (const event of events) {
      if (abortController.value !== controller) break
      switch (event.type) {
        case 'content':
          assistantMessage.content = (assistantMessage.content ?? '') + event.content
          break
        case 'reasoning':
          assistantMessage.reasoningContent =
            (assistantMessage.reasoningContent ?? '') + event.content
          break
        case 'meta':
          currentSessionId.value = event.session_id
          if (!sessionList.value.some((session) => session.sessionId === event.session_id)) {
            needRefreshSessions = true
          }
          break
        case 'run_info':
          currentRunId.value = event.run_id
          break
        case 'metrics':
          assistantMessage.metrics = event.metrics
          break
        case 'error':
          proxy.$modal.msgError(event.error)
          break
      }
    }
    if (needRefreshSessions) getSessions()
  } catch (error) {
    if (
      abortController.value !== controller ||
      (error instanceof Error && error.name === 'AbortError')
    )
      return
    proxy.$modal.msgError(
      t('plugin.ai:requestFailed', {
        message: error instanceof Error ? error.message : String(error),
        lng: requestLocale,
      })
    )
  } finally {
    if (abortController.value === controller) {
      loading.value = false
      abortController.value = null
    }
  }
}

function clearChat() {
  messageList.value = []
  currentSessionId.value = generateSessionId()
  currentSessionAgentData.value = null
}

function copyText(text?: string | null) {
  if (!text) {
    proxy.$modal.msgWarning(t('plugin.ai:emptyContent'))
    return
  }
  navigator.clipboard
    .writeText(text)
    .then(() => {
      proxy.$modal.msgSuccess(t('plugin.ai:copied'))
    })
    .catch(() => {
      proxy.$modal.msgError(t('plugin.ai:copyFailed'))
    })
}

function triggerImageUpload() {
  if (!userConfig.visionEnabled || loading.value) return
  const input = imageInputRef.value
  if (input) {
    input.value = ''
    input.click()
  }
}

async function handleImageInputChange(event: Event) {
  if (!(event.target instanceof HTMLInputElement)) return
  const files = Array.from(event.target.files ?? [])
  if (!files.length) return
  if (files.length + inputImages.value.length > 10) {
    proxy.$modal.msgError(t('plugin.ai:youCanUploadUpTo10Images'))
    return
  }
  const maxSize = (userConfig.imageMaxSizeMb || 5) * 1024 * 1024
  for (const file of files) {
    if (file.size > maxSize) {
      proxy.$modal.msgError(t('plugin.ai:imageTooLarge', { size: userConfig.imageMaxSizeMb }))
      return
    }
  }
  try {
    proxy.$modal.loading(t('plugin.ai:uploadingImages'))
    for (const file of files) {
      const data = await uploadChatImage(file)
      if (data.code === 200 && data.fileName) {
        inputImages.value.push(data.fileName)
      } else {
        proxy.$modal.msgError(data.msg || t('plugin.ai:imageUploadFailed'))
      }
    }
  } catch (e) {
    proxy.$modal.msgError(t('plugin.ai:imageUploadFailed'))
  } finally {
    proxy.$modal.closeLoading()
  }
}

async function handleSend() {
  const text = inputMessage.value.trim()
  const images = inputImages.value
  if (!text && !images.length) return
  if (!currentModelId.value) {
    proxy.$modal.msgError(t('plugin.ai:chooseAModelFirst'))
    return
  }

  const imageList = images.slice()
  messageList.value.push({ role: 'user', content: text, images: imageList })
  inputMessage.value = ''
  inputImages.value = []
  currentRunId.value = null

  await sendRequest(text, imageList)
}

function stopGeneration() {
  if (abortController.value) {
    const controller = abortController.value
    abortController.value = null
    loading.value = false

    // Send cancellation signal to backend first
    if (currentRunId.value) {
      cancelChatRun(currentRunId.value)
        .then(() => {})
        .catch((err) => {
          console.error('Failed to cancel run:', err)
        })
        .finally(() => {
          // Abort the connection after attempting to cancel on server
          // This ensures the server has time to handle the cancellation and save data
          controller.abort()
        })
    } else {
      controller.abort()
    }
  }
}

function handleScroll(e: Event) {
  if (isProgrammaticScroll.value || !(e.target instanceof HTMLElement)) return

  const { scrollTop, scrollHeight, clientHeight } = e.target
  const distanceToBottom = scrollHeight - scrollTop - clientHeight

  // If user scrolls up (distance from bottom > 100px), disable auto-scroll
  if (distanceToBottom > 100) {
    isAutoScroll.value = false
  } else if (distanceToBottom < 20) {
    // If user scrolls back to bottom, re-enable auto-scroll
    isAutoScroll.value = true
  }
}

function scrollToBottom() {
  if (isAutoScroll.value && chatHistoryRef.value) {
    isProgrammaticScroll.value = true

    // Force scroll to bottom immediately
    chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight

    // Double check in next frames to catch layout shifts (like Mermaid rendering)
    requestAnimationFrame(() => {
      if (chatHistoryRef.value && isAutoScroll.value) {
        chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight
      }
    })

    // Reset flag after a short delay, clearing any previous timer
    if (scrollTimeout) clearTimeout(scrollTimeout)

    scrollTimeout = setTimeout(() => {
      isProgrammaticScroll.value = false
      scrollTimeout = null
    }, 100)
  }
}

function handleMainAction() {
  if (loading.value) {
    stopGeneration()
  } else {
    handleSend()
  }
}

// 监听内容变化，自动滚动
useResizeObserver(chatContentRef, () => {
  if (isAutoScroll.value) {
    scrollToBottom()
  }
})

onMounted(() => {
  getModels()
  getSessions()
  loadUserConfig()
})
</script>

<style src="../mobile-dialog.css"></style>

<style scoped lang="scss">
.chat-container {
  container-type: inline-size;
  height: calc(100dvh - var(--shell-header-offset, 84px));
  min-height: 430px;
  padding: var(--workspace-inset);
  overflow: hidden;
}

.chat-layout {
  height: 100%;
  gap: 12px;
}

.session-sidebar,
.chat-main {
  border: 1px solid var(--ui-glass-edge);
  border-radius: var(--ui-radius-panel);
  background: var(--ui-glass-sheen) var(--ui-surface);
  box-shadow: var(--ui-glass-shadow);
  -webkit-backdrop-filter: var(--ui-glass-filter);
  backdrop-filter: var(--ui-glass-filter);
}

.session-sidebar {
  width: clamp(205px, 20%, 260px);
  background-color: var(--ui-chrome);
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .sidebar-header {
    padding: 14px;
    border-bottom: 1px solid var(--ui-divider);

    .new-chat-btn {
      width: 100%;
      border-radius: 8px;
      height: 40px;
      font-size: 14px;
    }
  }

  .session-list {
    flex: 1;
    overflow-y: auto;
    padding: 10px;

    &::-webkit-scrollbar {
      width: 4px;
    }
    &::-webkit-scrollbar-thumb {
      background: var(--ui-control-border);
      border-radius: 2px;
    }

    .session-item {
      display: flex;
      align-items: center;
      padding-right: 4px;
      margin-bottom: 4px;
      background-color: transparent;
      border-radius: 8px;
      position: relative;
      border: 1px solid transparent;

      &:hover {
        background-color: var(--ui-control-hover);
      }

      &.active {
        background-color: var(--ui-accent-soft);
        border-color: var(--ui-accent-border);
        .session-icon,
        .session-title {
          color: var(--ui-accent-ink);
        }
      }

      .session-open {
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 0;
        padding: 11px 6px 11px 10px;
        border: 0;
        border-radius: inherit;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
      }

      .session-open:focus-visible {
        outline: 2px solid var(--ui-focus-ring);
        outline-offset: -2px;
      }

      .session-icon {
        margin-right: 10px;
        color: var(--el-text-color-secondary);
        display: flex;
        align-items: center;
      }

      .session-info {
        flex: 1;
        overflow: hidden;

        .session-title {
          display: block;
          font-size: 14px;
          color: var(--el-text-color-primary);
          margin-bottom: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .session-time {
          display: block;
          font-size: 12px;
          color: var(--el-text-color-secondary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }

      .delete-btn {
        opacity: 0;
        transition: opacity 0.2s;
        padding: 4px;
      }

      &:hover .delete-btn,
      &:focus-within .delete-btn {
        opacity: 1;
      }
    }

    .empty-session {
      text-align: center;
      color: var(--el-text-color-secondary);
      font-size: 13px;
      margin-top: 40px;
    }
  }
}

.chat-main {
  padding: 0;
  height: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;

  .chat-header {
    flex: none;
    min-height: 68px;
    gap: 12px;
    background-color: var(--ui-chrome);
    border-bottom: 1px solid var(--ui-divider);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;

    .header-right {
      display: flex;
      gap: 10px;
      align-items: center;
      min-width: 0;
    }

    .model-picker {
      width: clamp(120px, 18vw, 210px);
    }

    .header-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }

  .chat-history {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 20px;

    .chat-content {
      min-height: 100%;
      padding-bottom: 20px;

      &.is-empty {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
    }

    .welcome-screen {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: var(--el-text-color-secondary);
      text-align: center;

      .welcome-icon {
        display: grid;
        place-items: center;
        width: 72px;
        height: 72px;
        border: 1px solid var(--ui-glass-edge);
        border-radius: 22px;
        background: var(--ui-glass-sheen) var(--ui-surface-raised);
        box-shadow: var(--ui-glass-shadow);
        color: var(--ui-accent-ink);
      }

      h2 {
        margin: 16px 0 6px;
        color: var(--ui-text);
        font-size: clamp(18px, 2vw, 23px);
        font-weight: 600;
      }

      p {
        margin: 0;
        line-height: 1.6;
      }
    }

    .message-row {
      display: flex;
      max-width: 900px;
      margin-bottom: 24px;
      margin-left: auto;
      margin-right: auto;

      .message-avatar {
        flex-shrink: 0;
        margin-right: 12px;
        margin-top: 2px;

        .avatar-user {
          background-color: var(--ui-accent);
          color: var(--ui-on-accent);
        }

        .avatar-ai {
          background-color: var(--ui-success);
          color: var(--ui-on-status);
        }
      }

      .message-content-wrapper {
        flex: 1;
        display: flex;
        flex-direction: column;
        max-width: calc(100% - 52px);

        .message-sender {
          font-size: 12px;
          color: var(--el-text-color-secondary);
          margin-bottom: 4px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .message-time {
          font-size: 11px;
        }

        .message-bubble {
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 15px;
          line-height: 1.6;
          max-width: 100%;
          min-width: 60px;
        }

        .message-footer {
          margin-top: 6px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;

          .message-metrics {
            font-size: 12px;
            color: var(--el-text-color-secondary);
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }

          .footer-actions {
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .model-info {
            margin-left: auto;
          }
        }
      }

      &.message-user {
        flex-direction: row-reverse;
        padding-left: 52px;

        .message-avatar {
          margin-left: 12px;
          margin-right: 0;
        }

        .message-content-wrapper {
          align-items: flex-end;

          .message-sender {
            flex-direction: row-reverse;
          }

          .message-bubble {
            background-color: var(--ui-accent);
            color: var(--ui-on-accent);
            border-top-right-radius: 2px;

            .user-text {
              white-space: pre-wrap;
              word-break: break-word;
            }

            .user-images {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;
              margin-bottom: 8px;
              justify-content: flex-end;

              .user-image-item {
                width: 100px;
                height: 100px;
                border-radius: 4px;
                cursor: pointer;
                background-color: var(--ui-control-bg);
              }
            }
          }

          .message-footer {
            justify-content: flex-end;

            .footer-actions {
              flex-direction: row-reverse;
            }
          }
        }
      }

      &.message-ai {
        padding-right: 52px;

        .message-content-wrapper {
          align-items: stretch;

          .message-bubble {
            background-color: var(--ui-surface-raised);
            color: var(--ui-text);
            border: 1px solid var(--ui-glass-edge);
            border-top-left-radius: 2px;
          }
        }
      }
    }
  }

  .chat-input-area {
    padding: 0 clamp(12px, 2vw, 26px) 16px;

    .input-wrapper {
      max-width: 900px;
      margin: 0 auto;
      border: 1px solid var(--ui-glass-edge);
      border-radius: var(--ui-radius-panel);
      padding: 12px;
      background: var(--ui-glass-sheen) var(--ui-surface-raised);
      box-shadow: var(--ui-glass-shadow);

      &:focus-within {
        outline: 2px solid var(--ui-focus-ring);
        outline-offset: -1px;
      }

      .selected-images {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;

        .selected-image-item {
          width: 60px;
          height: 60px;
          border-radius: 4px;
          cursor: pointer;
          border: 1px solid var(--ui-divider);
          background-color: var(--ui-control-bg);
        }
      }

      :deep(.el-textarea__inner) {
        border: none;
        box-shadow: none;
        padding: 0;
        resize: none;
        max-height: 200px;
        background-color: transparent;
        color: var(--el-text-color-primary);

        &:focus {
          box-shadow: none;
        }
      }

      .input-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--ui-divider);

        .left-actions {
          display: flex;
          align-items: center;

          .toggle-chip {
            border-radius: 999px;
            margin-left: 0;
          }
        }
      }
    }
  }
}

@container (max-width: 680px) {
  .chat-layout {
    flex-direction: column;
    gap: 8px;
  }

  .session-sidebar {
    width: 100%;
    flex-direction: row;
    align-items: stretch;

    .sidebar-header {
      display: grid;
      align-content: center;
      padding: 6px 8px;
      border: 0;
      border-inline-end: 1px solid var(--ui-divider);

      .new-chat-btn {
        height: 34px;
        padding-inline: 10px;
      }
    }

    .session-list {
      display: flex;
      align-items: center;
      gap: 4px;
      min-width: 0;
      padding: 4px 6px;
      overflow: auto hidden;

      .session-item {
        flex: 0 0 auto;
        max-width: 180px;
        margin: 0;

        .session-open {
          padding-block: 5px;
        }
        .session-icon {
          display: none;
        }
        .session-info .session-title {
          margin: 0;
        }
      }

      .empty-session {
        margin: 0 auto;
      }
    }
  }

  .chat-main {
    min-height: 0;
    .chat-header {
      min-height: 54px;
      padding-inline: 12px;
    }
    .chat-history {
      padding: 14px 10px;
      .message-row.message-ai,
      .message-row.message-user {
        padding-inline: 0;
      }
    }
    .chat-input-area {
      padding: 0 8px 8px;
    }
  }
}

@media (hover: none) {
  .session-sidebar .session-list .session-item .delete-btn {
    opacity: 1;
  }
}

@media (max-width: 640px) {
  :global(.chat-config-dialog .el-col-12) {
    flex-basis: 100%;
    max-width: 100%;
  }
}

.chat-config-dialog {
  :deep(.el-dialog__body) {
    padding-top: 10px;
    padding-bottom: 10px;
  }

  :deep(.el-form-item) {
    margin-bottom: 16px;
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
}
</style>
