<template>
  <section
    v-loading="loading"
    class="plugin-frame"
    :aria-busy="loading"
    :element-loading-text="$t('pluginAdmin:interface.loadingPlugin')"
  >
    <el-result
      v-if="error"
      icon="warning"
      :title="$t('pluginAdmin:interface.thePluginIsCurrentlyUnavailable')"
      :sub-title="error"
      role="alert"
    >
      <template #extra>
        <el-button
          type="primary"
          :disabled="!userStore.token"
          @click="openPlugin"
          >{{ $t('pluginAdmin:interface.reload') }}</el-button
        >
      </template>
    </el-result>
    <template v-else>
      <div class="plugin-frame__toolbar">
        <span>{{ title }}</span>
        <el-button
          size="small"
          :disabled="loading || !frameSrc"
          @click="refreshPlugin"
          >{{ $t('pluginAdmin:interface.refreshPlugin') }}</el-button
        >
      </div>
      <iframe
        v-if="frameSrc"
        ref="frameRef"
        :key="frameKey"
        :src="frameSrc"
        :title="title"
        class="plugin-frame__content"
        referrerpolicy="same-origin"
        @error="fail($t('pluginAdmin:bridge.pageFailed'))"
      />
    </template>
  </section>
</template>

<script lang="ts" setup name="PluginFrame">
import { localeState, t } from '@/i18n/adapter'

import {
  computed,
  getCurrentInstance,
  nextTick,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  ref,
  watch,
} from 'vue'
import request from '@/utils/request'
import { getDisplayTimezone } from '@/utils/time'
import { tansParams } from '@/utils/ruoyi'
import { createPluginSseTransport } from '@/utils/pluginSse'
import {
  ensureTransportCryptoPolicyLoaded,
  shouldEncryptRequest,
} from '@/utils/transportCryptoPolicy'
import {
  createPluginHostBridge,
  normalizePluginBase,
  validatePluginId,
  validatePluginRoute,
  validatePluginSession,
} from '@/utils/pluginBridge'

const { proxy } = getCurrentInstance()!
const route = computed(() => proxy.$route)
const router = proxy.$router
const userStore = proxy.$store.state.user
const settingsStore = proxy.$store.state.settings
const frameRef = ref<HTMLIFrameElement | null>(null)
const frameSrc = ref('')
const frameKey = ref(0)
const loading = ref(false)
const error = ref('')
const title = computed(() =>
  String(route.value.meta?.title || t('pluginAdmin:interface.pluginApplication'))
)
let bridge: ReturnType<typeof createPluginHostBridge> | null = null
let session: ReturnType<typeof validatePluginSession> | null = null
let generation = 0
let active = false
let renewalTimer: ReturnType<typeof setTimeout> | undefined
let expiryTimer: ReturnType<typeof setTimeout> | undefined
let handshakeTimer: ReturnType<typeof setTimeout> | undefined
let sessionRequest: AbortController | null = null

function preferences() {
  return {
    theme: {
      mode:
        document.documentElement.classList.contains('dark') ||
        document.documentElement.getAttribute('data-theme') === 'dark'
          ? 'dark'
          : 'light',
      primary: settingsStore.theme,
    },
    language: localeState.locale,
    timeZone: getDisplayTimezone(),
  }
}

function currentPluginRoute() {
  try {
    const routeParam = route.value.query.pluginRoute
    return validatePluginRoute(typeof routeParam === 'string' ? routeParam : '/')
  } catch {
    return '/'
  }
}

function cleanup(logout = false) {
  generation += 1
  clearTimeout(renewalTimer)
  clearTimeout(expiryTimer)
  clearTimeout(handshakeTimer)
  sessionRequest?.abort()
  sessionRequest = null
  bridge?.destroy({ logout })
  bridge = null
  session = null
  frameSrc.value = ''
  loading.value = false
}

function translateBridgeMessage(code: string, fallback: string) {
  switch (code) {
    case 'notReady':
      return t('pluginAdmin:bridge.notReady')
    case 'reloadLimit':
      return t('pluginAdmin:bridge.reloadLimit')
    case 'rateLimited':
      return t('pluginAdmin:bridge.rateLimited')
    case 'streamsUnsupported':
      return t('pluginAdmin:bridge.streamsUnsupported')
    case 'connectionLimit':
      return t('pluginAdmin:bridge.connectionLimit')
    case 'timeout':
      return t('pluginAdmin:bridge.timeout')
    case 'downloadLimit':
      return t('pluginAdmin:bridge.downloadLimit')
    case 'streamLimit':
      return t('pluginAdmin:bridge.streamLimit')
    case 'eventCancelled':
      return t('pluginAdmin:bridge.eventCancelled')
    case 'streamClosed':
      return t('pluginAdmin:bridge.streamClosed')
    case 'requestFailed':
      return t('pluginAdmin:bridge.requestFailed')
    case 'sessionChanged':
      return t('pluginAdmin:bridge.sessionChanged')
    case 'pageFailed':
      return t('pluginAdmin:bridge.pageFailed')
    default:
      return fallback
  }
}

function fail(message: string) {
  cleanup()
  error.value = message
}

function scheduleRenewal(ticket: number) {
  clearTimeout(renewalTimer)
  clearTimeout(expiryTimer)
  if (!session) return
  const remaining = session.expiresAt - Date.now()
  // 续期请求挂起或标签页休眠时，仍按会话过期时间销毁页面。
  expiryTimer = setTimeout(
    () => {
      if (ticket === generation)
        fail(t('pluginAdmin:interface.thePluginSessionHasExpiredReloadThePage'))
    },
    Math.max(0, remaining)
  )
  renewalTimer = setTimeout(
    () => {
      if (ticket === generation) void loadSession(ticket, true)
    },
    Math.max(500, remaining - Math.min(30000, remaining / 5))
  )
}

async function loadSession(ticket: number, renew = false) {
  const controller = new AbortController()
  sessionRequest = controller
  try {
    const pluginId = validatePluginId(route.value.meta?.pluginId)
    const base = normalizePluginBase(process.env.VUE_APP_PLUGIN_BASE || '')
    const response = await request<{ data: unknown }>({
      url: `${base}/plugin/runtime/${pluginId}/session`,
      baseURL: '',
      method: 'post',
      headers: { repeatSubmit: false },
      signal: controller.signal,
      skipErrorMessage: true,
      pluginBridge: true,
    })
    if (!active || ticket !== generation || !userStore.token || controller.signal.aborted) return
    const nextSession = validatePluginSession(response.data, pluginId, base)
    if (renew) {
      if (!session || session.expiresAt <= Date.now())
        throw new Error(t('system:interface.pluginSessionHasExpired'))
      bridge?.setSession(nextSession)
      session = nextSession
    } else {
      session = nextSession
      frameKey.value += 1
      // 创建 iframe 后立即注册监听，确保能收到子页面的 ready 消息。
      frameSrc.value = session.uiBase
      await nextTick()
      if (!active || ticket !== generation || !frameRef.value) return
      bridge = createPluginHostBridge({
        pluginId,
        session,
        translate: translateBridgeMessage,
        getTarget: () => frameRef.value?.contentWindow ?? null,
        request,
        stream: createPluginSseTransport({
          loadPolicy: ensureTransportCryptoPolicyLoaded,
          shouldEncryptRequest,
          serializeParams: tansParams,
          getTimezone: getDisplayTimezone,
          getLocale: () => localeState.locale,
        }),
        getContext: () => ({ ...preferences(), route: currentPluginRoute() }),
        onReady: () => {
          if (ticket !== generation) return
          clearTimeout(handshakeTimer)
          loading.value = false
        },
        onDisconnect: fail,
        onRoute: (pluginRoute) => {
          if (ticket !== generation || pluginRoute === currentPluginRoute()) return
          // Vue Router 3 通过失败回调处理重复或被取消的导航，避免遗留未处理的 Promise。
          router.replace(
            { path: route.value.path, query: { ...route.value.query, pluginRoute } },
            () => {},
            () => {}
          )
        },
      })
      handshakeTimer = setTimeout(() => {
        if (ticket === generation)
          fail(t('pluginAdmin:interface.pluginConnectionTimedOutReloadThePage'))
      }, 15000)
    }
    scheduleRenewal(ticket)
  } catch {
    if (ticket === generation && !controller.signal.aborted) {
      fail(
        renew
          ? t('pluginAdmin:interface.failedToRenewThePluginSessionReloadThePage')
          : t('pluginAdmin:interface.unableToCreateAPluginSessionCheckYourPermissionsAnd')
      )
    }
  } finally {
    if (sessionRequest === controller) sessionRequest = null
  }
}

function openPlugin() {
  cleanup()
  error.value = ''
  if (!active) return
  if (!userStore.token) {
    error.value = t('pluginAdmin:interface.yourSessionHasExpiredSignInAgain')
    return
  }
  loading.value = true
  void loadSession(generation)
}

function refreshPlugin() {
  bridge?.refresh()
}

watch([() => route.value.meta?.pluginId, () => userStore.token], () => {
  if (!userStore.token) {
    cleanup(true)
    error.value = t('pluginAdmin:interface.yourSessionHasExpiredSignInAgain')
  } else if (active) openPlugin()
})
watch(preferences, () => bridge?.updatePreferences())
watch(
  () => route.value.query.pluginRoute,
  () => bridge?.updateRoute(currentPluginRoute())
)

// 主题状态保存在根元素的属性中，变更时通知插件。
let themeObserver: MutationObserver | undefined
function activate() {
  if (active) return
  active = true
  themeObserver = new MutationObserver(() => bridge?.updatePreferences())
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme'],
  })
  openPlugin()
}
function deactivate() {
  active = false
  themeObserver?.disconnect()
  cleanup()
}
onMounted(activate)
onActivated(activate)
onDeactivated(deactivate)
onBeforeUnmount(deactivate)
</script>

<style scoped>
.plugin-frame {
  min-height: 360px;
  height: calc(100vh - 130px);
  height: calc(100dvh - 130px);
  display: flex;
  flex-direction: column;
  background: var(--el-bg-color, #fff);
}
.plugin-frame__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 16px;
  color: var(--el-text-color-regular, #606266);
  border-bottom: 1px solid var(--el-border-color-lighter, #f2f6fc);
}
.plugin-frame__toolbar span {
  overflow-wrap: anywhere;
}
.plugin-frame__content {
  flex: 1;
  min-height: 0;
  width: 100%;
  border: 0;
}
</style>
