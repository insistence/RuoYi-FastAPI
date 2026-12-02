<template>
  <div class="app-container chat-container">
    <el-container class="chat-layout">
      <!-- 侧边栏：会话历史 -->
      <el-aside
        width="auto"
        class="session-sidebar"
      >
        <div class="sidebar-header">
          <el-button
            type="primary"
            class="new-chat-btn"
            icon="el-icon-plus"
            @click="clearChat"
            >{{ t('plugin.ai:messages.newConversation') }}</el-button
          >
        </div>
        <div
          class="session-list"
          v-loading="sessionLoading"
        >
          <div
            v-for="session in sessionList"
            :key="session.sessionId"
            :class="['session-item', currentSessionId === session.sessionId ? 'active' : '']"
          >
            <button
              type="button"
              class="session-open"
              :aria-current="currentSessionId === session.sessionId ? 'true' : undefined"
              @click="loadSession(session.sessionId)"
            >
              <span class="session-icon">
                <i class="el-icon-chat-dot-round"></i>
              </span>
              <span class="session-info">
                <span class="session-title">
                  {{ session.sessionTitle || t('plugin.ai:expression.newConversation') }}
                </span>
                <span class="session-time">
                  {{ parseTime(session.createdAt) }}
                </span>
              </span>
            </button>
            <el-button
              class="delete-btn"
              type="text"
              icon="el-icon-delete"
              :aria-label="t('plugin.ai:delete')"
              @click.stop="handleDeleteSession(session.sessionId)"
            ></el-button>
          </div>
          <div
            v-if="sessionList.length === 0 && !sessionLoading"
            class="empty-session"
          >
            {{ t('plugin.ai:messages.noConversationHistory') }}
          </div>
        </div>
      </el-aside>

      <!-- 主区域：对话框 -->
      <el-main class="chat-main">
        <div class="chat-header">
          <div class="header-left">
            <span class="header-title">{{ t('plugin.ai:messages.aIAssistant') }}</span>
          </div>
          <div class="header-right">
            <el-tooltip
              :content="t('plugin.ai:messages.globalSettings')"
              placement="bottom"
            >
              <el-button
                icon="el-icon-setting"
                circle
                :aria-label="t('plugin.ai:messages.globalSettings')"
                @click="openConfigDialog"
              ></el-button>
            </el-tooltip>
            <el-select
              v-model="currentModelId"
              :placeholder="t('plugin.ai:messages.chooseAModel')"
              size="large"
              class="model-picker"
            >
              <el-option
                v-for="item in modelOptions"
                :key="item.modelId"
                :label="`${item.provider}/${item.modelCode}`"
                :value="item.modelId"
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
                <i
                  class="el-icon-service"
                  aria-hidden="true"
                ></i>
              </div>
              <h2>{{ t('plugin.ai:messages.helloIAmYourAIAssistant') }}</h2>
              <p>{{ t('plugin.ai:messages.enterAQuestionBelowToStartAConversation') }}</p>
            </div>

            <div
              v-for="(msg, index) in messageList"
              :key="index"
              :class="['message-row', msg.role === 'user' ? 'message-user' : 'message-ai']"
            >
              <div class="message-avatar">
                <el-avatar
                  :icon="msg.role === 'user' ? 'el-icon-user-solid' : 'el-icon-service'"
                  :size="40"
                  :class="msg.role === 'user' ? 'avatar-user' : 'avatar-ai'"
                ></el-avatar>
              </div>
              <div class="message-content-wrapper">
                <div class="message-sender">
                  {{
                    msg.role === 'user'
                      ? t('plugin.ai:expression.me')
                      : t('plugin.ai:expression.aIAssistant')
                  }}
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
                    :is-dark="$store.state.settings.isDark"
                  />
                </div>
                <div class="message-footer">
                  <div class="footer-actions">
                    <el-tooltip
                      :content="t('plugin.ai:messages.copy')"
                      placement="top"
                    >
                      <el-button
                        type="text"
                        icon="el-icon-document-copy"
                        size="small"
                        style="color: #606266"
                        @click="copyText(msg.content)"
                      ></el-button>
                    </el-tooltip>
                    <div
                      v-if="userConfig.metricsDefaultVisible == '0' && hasMetrics(msg)"
                      class="message-metrics"
                    >
                      <span
                        v-if="
                          msg.metrics &&
                          msg.metrics.duration !== null &&
                          msg.metrics.duration !== undefined
                        "
                        >{{ t('plugin.ai:messages.duration') }}
                        {{ formatNumber(msg.metrics.duration, 3) }} s</span
                      >
                      <span
                        v-if="
                          msg.metrics &&
                          msg.metrics.inputTokens !== null &&
                          msg.metrics.inputTokens !== undefined
                        "
                        >{{ t('plugin.ai:messages.input') }}
                        {{ msg.metrics.inputTokens }} tokens</span
                      >
                      <span
                        v-if="
                          msg.metrics &&
                          msg.metrics.outputTokens !== null &&
                          msg.metrics.outputTokens !== undefined
                        "
                        >{{ t('plugin.ai:messages.output') }}
                        {{ msg.metrics.outputTokens }} tokens</span
                      >
                      <span
                        v-if="
                          msg.metrics &&
                          msg.metrics.totalTokens !== null &&
                          msg.metrics.totalTokens !== undefined
                        "
                        >{{ t('plugin.ai:messages.total') }}
                        {{ msg.metrics.totalTokens }} tokens</span
                      >
                      <span
                        v-if="
                          msg.metrics &&
                          msg.metrics.reasoningTokens !== null &&
                          msg.metrics.reasoningTokens !== undefined
                        "
                        >{{ t('plugin.ai:messages.reasoning') }}
                        {{ msg.metrics.reasoningTokens }} tokens</span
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
                      v-if="currentSessionAgentData && currentSessionAgentData.model"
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
              :placeholder="
                t('plugin.ai:messages.enterYourQuestionEnterToSendShiftEnterForANewLine')
              "
              @keydown.enter.native.exact.prevent="handleSend"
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
                  :content="t('plugin.ai:messages.uploadImages')"
                  placement="top"
                >
                  <el-button
                    circle
                    type="text"
                    icon="el-icon-picture-outline"
                    style="color: #606266"
                    @click="triggerImageUpload"
                  />
                </el-tooltip>
                <el-button
                  v-if="currentModelInfo && currentModelInfo.supportReasoning === 'Y'"
                  class="toggle-chip"
                  size="mini"
                  icon="deepthink"
                  :type="chatConfig.isReasoning ? 'primary' : ''"
                  :plain="!chatConfig.isReasoning"
                  @click="chatConfig.isReasoning = !chatConfig.isReasoning"
                >
                  <svg-icon icon-class="deepthink" />
                  {{ t('plugin.ai:messages.deepReasoning') }}
                </el-button>
              </div>
              <el-button
                :type="loading ? 'danger' : 'primary'"
                :icon="loading ? 'el-icon-video-pause' : 'el-icon-s-promotion'"
                @click="handleMainAction"
                :disabled="!loading && !inputMessage.trim() && !inputImages.length"
              >
                {{ loading ? t('plugin.ai:expression.stop') : t('plugin.ai:expression.send') }}
              </el-button>
            </div>
          </div>
        </div>
      </el-main>
    </el-container>

    <!-- 全局配置弹窗 -->
    <el-dialog
      :visible.sync="showConfigDialog"
      :title="t('plugin.ai:messages.globalUserSettings')"
      width="700px"
      append-to-body
      custom-class="chat-config-dialog"
    >
      <el-form
        :model="editingUserConfig"
        label-width="150px"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:messages.defaultTemperature')">
              <el-input-number
                v-model="editingUserConfig.temperature"
                :min="0"
                :max="2"
                :step="0.1"
                :precision="1"
                :placeholder="t('plugin.ai:messages.defaultTemperature')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:messages.includeConversationHistory')">
              <el-switch
                active-value="0"
                inactive-value="1"
                v-model="editingUserConfig.addHistoryToContext"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item
              :label="t('plugin.ai:messages.historyRounds')"
              v-if="editingUserConfig.addHistoryToContext == '0'"
            >
              <el-input-number
                v-model="editingUserConfig.numHistoryRuns"
                :min="1"
                :max="20"
                :placeholder="t('plugin.ai:messages.historyRounds')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:messages.showMetricsByDefault')">
              <el-switch
                active-value="0"
                inactive-value="1"
                v-model="editingUserConfig.metricsDefaultVisible"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item :label="t('plugin.ai:messages.enableVision')">
              <el-switch
                active-value="0"
                inactive-value="1"
                v-model="editingUserConfig.visionEnabled"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="t('plugin.ai:messages.maximumImageSize')"
              v-if="editingUserConfig.visionEnabled"
            >
              <el-input-number
                v-model="editingUserConfig.imageMaxSizeMb"
                :min="1"
                :max="50"
                :placeholder="t('plugin.ai:messages.imageSize')"
                style="width: 100%"
              >
                <template #suffix>
                  <span>MB</span>
                </template>
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item :label="t('plugin.ai:messages.systemPrompt')">
              <el-input
                v-model="editingUserConfig.systemPrompt"
                type="textarea"
                :rows="4"
                :placeholder="t('plugin.ai:messages.setTheGlobalSystemPrompt')"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showConfigDialog = false">{{
            t('plugin.ai:messages.cancel')
          }}</el-button>
          <el-button
            type="primary"
            @click="handleSaveConfig"
            >{{ t('plugin.ai:messages.save') }}</el-button
          >
        </span>
      </template>
    </el-dialog>
    <input
      v-if="userConfig.visionEnabled"
      ref="imageInputRef"
      type="file"
      accept="image/*"
      multiple
      class="chat-image-input"
      @change="handleImageInputChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type {
  AiModel,
  ChatMessage,
  ChatConfig,
  ChatSession,
  ChatSessionSummary,
} from '../../api/types'
import { t } from '../../i18n'

import { i18n } from '@/i18n'
import { parseTime } from '@/utils/ruoyi'
import { formatNumber } from '@/i18n/numbers'

import { listModelAll } from '../../api/model'
import {
  listChatSession,
  delChatSession,
  getChatSession,
  getUserChatConfig,
  saveUserChatConfig,
  cancelChatRun,
} from '../../api/chat'
import { getToken } from '@/utils/auth'
import AiMessage from './components/AiMessage.vue'
import { v4 as uuidv4 } from 'uuid'

export default defineComponent({
  name: 'AiChat',
  components: { AiMessage },
  data() {
    return {
      modelOptions: [] as AiModel[],
      currentModelId: undefined as number | undefined,
      messageList: [] as ChatMessage[],
      inputMessage: '',
      inputImages: [] as string[],
      loading: false,
      currentSessionId: null as string | null,
      showConfigDialog: false,
      sessionList: [] as ChatSessionSummary[],
      sessionLoading: false,
      abortController: null as AbortController | null,
      currentRunId: null as string | null,
      isAutoScroll: true,
      currentSessionAgentData: null as ChatSession['agentData'],
      isProgrammaticScroll: false,
      scrollTimeout: null as ReturnType<typeof setTimeout> | null,
      resizeObserver: undefined as ResizeObserver | undefined,
      chatConfig: {
        temperature: undefined as number | null | undefined,
        isReasoning: true,
      },
      userConfig: {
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
      } as ChatConfig,
      editingUserConfig: {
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
      } as ChatConfig,
    }
  },
  computed: {
    currentModelInfo() {
      if (!this.currentModelId) return null
      return this.modelOptions.find((m) => m.modelId === this.currentModelId)
    },
  },
  watch: {
    currentModelId(newVal: number | undefined) {
      const model = this.modelOptions.find((m) => m.modelId === newVal)
      if (model) {
        this.chatConfig.temperature = model.temperature
      }
    },
  },
  mounted() {
    this.getModels()
    this.getSessions()
    this.loadUserConfig()
    // Initialize ResizeObserver for auto-scroll if supported
    if (window.ResizeObserver && this.$refs.chatContentRef instanceof HTMLElement) {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.isAutoScroll) {
          this.scrollToBottom()
        }
      })
      this.resizeObserver.observe(this.$refs.chatContentRef)
    }
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
    }
    if (this.abortController) {
      this.abortController.abort()
    }
  },
  methods: {
    t,
    generateSessionId() {
      return uuidv4()
    },
    loadUserConfig() {
      getUserChatConfig().then((res) => {
        if (res.data) {
          if (res.data.temperature === null) {
            res.data.temperature = undefined
          }
          if (res.data.numHistoryRuns === null) {
            res.data.numHistoryRuns = undefined
          }
          if (res.data.imageMaxSizeMb === null) {
            res.data.imageMaxSizeMb = undefined
          }
          Object.assign(this.userConfig, res.data)
          Object.assign(this.editingUserConfig, res.data)
        }
      })
    },
    openConfigDialog() {
      Object.assign(this.editingUserConfig, this.userConfig)
      this.showConfigDialog = true
    },
    handleSaveConfig() {
      const payload = { ...this.editingUserConfig }
      saveUserChatConfig(payload).then(() => {
        this.$modal.msgSuccess(t('plugin.ai:messages.settingsSaved'))
        this.showConfigDialog = false
        this.loadUserConfig()
      })
    },
    hasMetrics(msg: ChatMessage) {
      const m = msg && msg.metrics
      if (!m) return false
      return (
        (m.inputTokens !== null && m.inputTokens !== undefined) ||
        (m.outputTokens !== null && m.outputTokens !== undefined) ||
        (m.totalTokens !== null && m.totalTokens !== undefined) ||
        (m.reasoningTokens !== null && m.reasoningTokens !== undefined) ||
        (m.duration !== null && m.duration !== undefined)
      )
    },
    getImageUrl(url: string) {
      if (!url) return ''
      if (url.startsWith('http') || url.startsWith('https') || url.startsWith('blob:')) {
        return url
      }
      return process.env.VUE_APP_BASE_API + url
    },
    parseTime,
    formatNumber,
    getModels() {
      listModelAll().then((res) => {
        this.modelOptions = res.data
        if (this.modelOptions.length > 0) {
          this.currentModelId = this.modelOptions[0].modelId ?? undefined
          const model = this.modelOptions[0]
          this.chatConfig.temperature = model.temperature
        }
      })
    },
    getSessions() {
      this.sessionLoading = true
      listChatSession().then((res) => {
        this.sessionList = res.data
        if (this.sessionList && this.sessionList.length > 0) {
          this.sessionList.sort((a, b) => {
            const dateA = new Date(a.createdAt ?? 0).getTime()
            const dateB = new Date(b.createdAt ?? 0).getTime()
            return dateB - dateA
          })
        }
        this.sessionLoading = false
      })
    },
    loadSession(sessionId: string) {
      if (this.currentSessionId === sessionId) return
      this.currentSessionId = sessionId
      this.messageList = []
      this.loading = true
      getChatSession(sessionId).then((res) => {
        this.messageList = res.data.messages ?? []
        this.currentSessionAgentData = res.data.agentData
        this.loading = false
        this.isAutoScroll = true
        this.scrollToBottom()
      })
    },
    handleDeleteSession(sessionId: string) {
      this.$modal
        .confirm(t('plugin.ai:messages.deleteThisConversation'))
        .then(() => {
          return delChatSession(sessionId)
        })
        .then(() => {
          this.getSessions()
          if (this.currentSessionId === sessionId) {
            this.clearChat()
          }
          this.$modal.msgSuccess(t('plugin.ai:messages.deletedSuccessfully'))
        })
        .catch(() => {})
    },
    async sendRequest(text: string, images?: string[]) {
      const localeHeaders = { ...i18n.headers }
      if (!this.currentModelId) {
        this.$modal.msgError(t('plugin.ai:messages.chooseAModelFirst'))
        return
      }

      this.loading = true
      const imageList = images ? images.slice() : []

      this.messageList.push({
        role: 'assistant',
        content: '',
        reasoningContent: '',
      })
      const aiMsgIndex = this.messageList.length - 1

      this.scrollToBottom()
      this.isAutoScroll = true

      this.abortController = new AbortController()

      try {
        const response = await fetch(process.env.VUE_APP_BASE_API + '/ai/chat/send', {
          method: 'POST',
          headers: {
            ...localeHeaders,
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + getToken(),
          },
          signal: this.abortController.signal,
          body: JSON.stringify({
            modelId: this.currentModelId,
            message: text,
            images: imageList,
            sessionId: this.currentSessionId,
            stream: true,
            temperature: this.chatConfig.temperature,
            isReasoning: this.chatConfig.isReasoning,
          }),
        })

        if (!response.ok || !response.body)
          throw new Error(response.statusText || String(response.status))
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let aiContent = ''
        let aiReasoning = ''
        let buffer = ''
        let needRefreshSessions = false

        while (true) {
          if (!this.abortController) break
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.trim()) continue
            try {
              const data = JSON.parse(line)
              if (data.type === 'content') {
                aiContent += data.content
                this.$set(this.messageList[aiMsgIndex], 'content', aiContent)
              } else if (data.type === 'reasoning') {
                aiReasoning += data.content
                this.$set(this.messageList[aiMsgIndex], 'reasoningContent', aiReasoning)
              } else if (data.type === 'meta') {
                this.currentSessionId = data.session_id
                if (!this.sessionList.find((s) => s.sessionId === data.session_id)) {
                  needRefreshSessions = true
                }
              } else if (data.type === 'run_info') {
                this.currentRunId = data.run_id
              } else if (data.type === 'metrics') {
                this.$set(this.messageList[aiMsgIndex], 'metrics', data.metrics)
              } else if (data.type === 'error') {
                this.$modal.msgError(data.error)
              }
            } catch (e) {
              console.error('Parse error', e)
            }
          }
        }

        if (needRefreshSessions) {
          this.getSessions()
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          // User aborted
        } else {
          this.$modal.msgError(
            t('plugin.ai:requestFailed', {
              message: err instanceof Error ? err.message : String(err),
            })
          )
        }
      } finally {
        this.loading = false
        this.abortController = null
      }
    },
    clearChat() {
      this.messageList = []
      this.currentSessionId = this.generateSessionId()
      this.currentSessionAgentData = null
    },
    copyText(text?: string | null) {
      if (!text) {
        this.$modal.msgWarning(t('plugin.ai:emptyCopy'))
        return
      }
      navigator.clipboard
        .writeText(text)
        .then(() => {
          this.$modal.msgSuccess(t('plugin.ai:messages.copied'))
        })
        .catch(() => {
          this.$modal.msgError(t('plugin.ai:messages.copyFailed'))
        })
    },
    triggerImageUpload() {
      if (!this.userConfig.visionEnabled || this.loading) return
      const input = this.$refs.imageInputRef
      if (input instanceof HTMLInputElement) {
        input.value = ''
        input.click()
      }
    },
    async handleImageInputChange(event: Event) {
      const localeHeaders = { ...i18n.headers }
      if (!(event.target instanceof HTMLInputElement)) return
      const files = Array.from(event.target.files || [])
      if (!files.length) return
      if (files.length + this.inputImages.length > 10) {
        this.$modal.msgError(t('plugin.ai:messages.youCanUploadUpTo10Images'))
        return
      }
      const maxSize = (this.userConfig.imageMaxSizeMb || 5) * 1024 * 1024
      for (const file of files) {
        if (file.size > maxSize) {
          this.$modal.msgError(t('plugin.ai:imageSize', { size: this.userConfig.imageMaxSizeMb }))
          return
        }
      }
      try {
        this.$modal.loading(t('plugin.ai:uploading'))
        for (const file of files) {
          const form = new FormData()
          form.append('file', file)
          const resp = await fetch(process.env.VUE_APP_BASE_API + '/common/upload', {
            method: 'POST',
            headers: {
              ...localeHeaders,
              Authorization: 'Bearer ' + getToken(),
            },
            body: form,
          })
          const data = await resp.json()
          if (data.code === 200 && data.fileName) {
            this.inputImages.push(data.fileName)
          } else {
            this.$modal.msgError(data.msg || t('plugin.ai:uploadFailed'))
          }
        }
      } catch (e) {
        this.$modal.msgError(t('plugin.ai:uploadFailed'))
      } finally {
        this.$modal.closeLoading()
      }
    },
    async handleSend() {
      const text = this.inputMessage.trim()
      const images = this.inputImages
      if (!text && !images.length) return
      if (!this.currentModelId) {
        this.$modal.msgError(t('plugin.ai:messages.chooseAModelFirst'))
        return
      }

      const imageList = images.slice()
      this.messageList.push({
        role: 'user',
        content: text,
        images: imageList,
      })
      this.inputMessage = ''
      this.inputImages = []
      this.currentRunId = null

      await this.sendRequest(text, imageList)
    },
    stopGeneration() {
      if (this.abortController) {
        const controller = this.abortController
        this.abortController = null
        this.loading = false

        if (this.currentRunId) {
          cancelChatRun(this.currentRunId)
            .then(() => {})
            .catch((err) => {
              console.error('Failed to cancel run:', err)
            })
            .finally(() => {
              controller.abort()
            })
        } else {
          controller.abort()
        }
      }
    },
    handleScroll(e: Event) {
      if (this.isProgrammaticScroll) return

      if (!(e.target instanceof HTMLElement)) return
      const { scrollTop, scrollHeight, clientHeight } = e.target
      const distanceToBottom = scrollHeight - scrollTop - clientHeight

      if (distanceToBottom > 100) {
        this.isAutoScroll = false
      } else if (distanceToBottom < 20) {
        this.isAutoScroll = true
      }
    },
    scrollToBottom() {
      if (this.isAutoScroll && this.$refs.chatHistoryRef instanceof HTMLElement) {
        this.isProgrammaticScroll = true

        this.$refs.chatHistoryRef.scrollTop = this.$refs.chatHistoryRef.scrollHeight

        this.$nextTick(() => {
          if (this.$refs.chatHistoryRef instanceof HTMLElement && this.isAutoScroll) {
            this.$refs.chatHistoryRef.scrollTop = this.$refs.chatHistoryRef.scrollHeight
          }
        })

        if (this.scrollTimeout) clearTimeout(this.scrollTimeout)

        this.scrollTimeout = setTimeout(() => {
          this.isProgrammaticScroll = false
          this.scrollTimeout = null
        }, 100)
      }
    },
    handleMainAction() {
      if (this.loading) {
        this.stopGeneration()
      } else {
        this.handleSend()
      }
    },
  },
})
</script>

<style src="../mobile-dialog.css"></style>

<style scoped lang="scss">
.chat-container {
  container-type: inline-size;
  height: calc(100dvh - var(--shell-header-offset, 84px));
  min-height: 430px;
  padding: var(--workspace-inset, 12px);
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
  padding: 0;
  margin: 0;
  font: inherit;
  color: var(--ui-text);
  flex: 0 0 clamp(205px, 20%, 260px);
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
        color: var(--ui-text-muted);
        display: flex;
        align-items: center;
      }

      .session-info {
        flex: 1;
        overflow: hidden;

        .session-title {
          display: block;
          font-size: 14px;
          color: var(--ui-text);
          margin-bottom: 4px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .session-time {
          display: block;
          font-size: 12px;
          color: var(--ui-text-muted);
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
      color: var(--ui-text-muted);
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
      color: var(--ui-text);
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
      color: var(--ui-text-muted);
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
          color: var(--ui-text-muted);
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
            color: var(--ui-text-muted);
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
        color: var(--ui-text);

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
    width: 100% !important;
    flex: 0 0 auto;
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
</style>
