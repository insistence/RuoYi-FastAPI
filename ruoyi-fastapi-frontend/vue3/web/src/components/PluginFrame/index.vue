<template>
  <section
    v-loading="loading"
    class="plugin-frame"
    :aria-busy="loading"
    :element-loading-text="$t('components:loadingPlugin')"
  >
    <el-result
      v-if="error"
      icon="warning"
      :title="$t('components:thePluginIsCurrentlyUnavailable')"
      :sub-title="error"
      role="alert"
    >
      <template #extra>
        <el-button
          type="primary"
          :disabled="!userStore.token"
          @click="openPlugin"
          >{{ $t('components:reload') }}</el-button
        >
      </template>
    </el-result>
    <template v-else>
      <div class="plugin-frame__toolbar">
        <span>{{ title }}</span>
        <el-button
          size="small"
          :disabled="loading || !frameSrc"
          @click="bridge?.refresh()"
          >{{ $t('components:refreshPlugin') }}</el-button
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
        @error="fail($t('components:thePluginPageFailedToLoadTryAgain'))"
      />
    </template>
  </section>
</template>

<script lang="ts" setup name="PluginFrame">
import { localeState, t } from '@/i18n/adapter'
import {
  computed,
  nextTick,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'
import request from '@/utils/request'
import type { DataResponse } from '@/types/api/contracts'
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
  type PluginContext,
  type PluginSession,
} from '@/utils/pluginBridge'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const settingsStore = useSettingsStore()
const frameRef = ref<HTMLIFrameElement>()
const frameSrc = ref('')
const frameKey = ref(0)
const loading = ref(false)
const error = ref('')
const title = computed(() => String(route.meta.title || t('components:pluginApplication')))
const bridge = shallowRef<ReturnType<typeof createPluginHostBridge>>()
let session: PluginSession | undefined
let generation = 0
let active = false
let renewalTimer: ReturnType<typeof setTimeout> | undefined
let expiryTimer: ReturnType<typeof setTimeout> | undefined
let handshakeTimer: ReturnType<typeof setTimeout> | undefined
let sessionRequest: AbortController | undefined

function preferences(): Pick<PluginContext, 'theme' | 'language' | 'timeZone'> {
  return {
    theme: { mode: settingsStore.isDark ? 'dark' : 'light', primary: settingsStore.theme },
    language: localeState.locale,
    timeZone: getDisplayTimezone(),
  }
}

function currentPluginRoute() {
  try {
    return validatePluginRoute(
      typeof route.query.pluginRoute === 'string' ? route.query.pluginRoute || '/' : '/'
    )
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
  sessionRequest = undefined
  bridge.value?.destroy({ logout })
  bridge.value = undefined
  session = undefined
  frameSrc.value = ''
  loading.value = false
}

function fail(message: string) {
  cleanup()
  error.value = message
}

function scheduleRenewal(ticket: number, session: PluginSession) {
  clearTimeout(renewalTimer)
  clearTimeout(expiryTimer)
  const remaining = session.expiresAt - Date.now()
  // 续期请求挂起或标签页休眠时，仍按会话过期时间销毁页面。
  expiryTimer = setTimeout(
    () => {
      if (ticket === generation) fail(t('components:thePluginSessionHasExpiredReloadThePage'))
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
    const pluginId = validatePluginId(route.meta.pluginId ?? '')
    const base = normalizePluginBase(import.meta.env.VITE_APP_PLUGIN_BASE || '')
    const response = await request<DataResponse<unknown>>({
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
        throw new Error(t('components:pluginSessionHasExpired'))
      bridge.value?.setSession(nextSession)
      session = nextSession
    } else {
      session = nextSession
      frameKey.value += 1
      // 创建 iframe 后立即注册监听，确保能收到子页面的 ready 消息。
      frameSrc.value = session.uiBase
      await nextTick()
      if (!active || ticket !== generation || !frameRef.value) return
      bridge.value = createPluginHostBridge({
        pluginId,
        session,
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
          void router.replace({ path: route.path, query: { ...route.query, pluginRoute } })
        },
      })
      handshakeTimer = setTimeout(() => {
        if (ticket === generation) fail(t('components:pluginConnectionTimedOutReloadThePage'))
      }, 15000)
    }
    scheduleRenewal(ticket, nextSession)
  } catch {
    if (ticket === generation && !controller.signal.aborted) {
      fail(
        renew
          ? t('components:failedToRenewThePluginSessionReloadThePage')
          : t('components:unableToCreateAPluginSessionCheckYourPermissionsAnd')
      )
    }
  } finally {
    if (sessionRequest === controller) sessionRequest = undefined
  }
}

function openPlugin() {
  cleanup()
  error.value = ''
  if (!active) return
  if (!userStore.token) {
    error.value = t('components:yourSessionHasExpiredSignInAgain')
    return
  }
  loading.value = true
  void loadSession(generation)
}

watch([() => route.meta.pluginId, () => userStore.token], () => {
  if (!userStore.token) {
    cleanup(true)
    error.value = t('components:yourSessionHasExpiredSignInAgain')
  } else if (active) openPlugin()
})
watch(preferences, () => bridge.value?.updatePreferences())
watch(
  () => route.query.pluginRoute,
  () => bridge.value?.updateRoute(currentPluginRoute())
)

function activate() {
  if (active) return
  active = true
  openPlugin()
}
function deactivate() {
  active = false
  cleanup()
}
onMounted(activate)
onActivated(activate)
onDeactivated(deactivate)
onBeforeUnmount(deactivate)
</script>

<style scoped>
.plugin-frame {
  height: var(--shell-content-height);
  overflow: auto;
  display: flex;
  flex-direction: column;
  background: var(--el-bg-color);
}
.plugin-frame__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 16px;
  color: var(--el-text-color-regular);
  border-bottom: 1px solid var(--el-border-color-lighter);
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
