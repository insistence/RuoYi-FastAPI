import type { AppRouteRecord } from '@/types/router/types'
import type { DataResponse } from '@/types/api/contracts'
import { useLocalizedText } from '@/i18n/form'
import { useI18n } from '@/i18n/adapter'
import { i18n, resolveRouteTitle, t } from '@/i18n'
import '@/assets/styles/components.css'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Result, Spin } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import useUserStore from '@/store/modules/user'
import useSettingsStore from '@/store/modules/settings'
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

interface Frame {
  src: string
  ticket: number
  pluginId: string
}
interface FrameRuntime {
  generation: number
  active: boolean
  bridge: ReturnType<typeof createPluginHostBridge> | null
  session: ReturnType<typeof validatePluginSession> | null
  controller: AbortController | null
  timers: ReturnType<typeof setTimeout>[]
}

export default function PluginFrame({ route }: { route: AppRouteRecord }) {
  const { locale } = useI18n()

  const token = useUserStore((state) => state.token),
    timeZone = useUserStore((state) => state.timeZone),
    settings = useSettingsStore(),
    location = useLocation(),
    navigate = useNavigate()
  const [frame, setFrame] = useState<Frame>(),
    [loading, setLoading] = useState(false),
    [error, setError] = useLocalizedText(''),
    [revision, setRevision] = useState(0),
    iframe = useRef<HTMLIFrameElement>(null),
    runtime = useRef<FrameRuntime>({
      generation: 0,
      active: false,
      bridge: null,
      session: null,
      controller: null,
      timers: [],
    })
  const title = String(resolveRouteTitle(route) || t('components:pluginFrame.pluginApplication')),
    pluginId = route.meta?.pluginId
  function currentRoute() {
    try {
      return validatePluginRoute(
        new URLSearchParams(context.current.location.search).get('pluginRoute') || '/'
      )
    } catch {
      return '/'
    }
  }
  const frameContext = {
    location,
    navigate,
    preferences: {
      theme: {
        mode: settings.dark ? ('dark' as const) : ('light' as const),
        primary: settings.colorPrimary,
      },
      language: locale,
      timeZone: getDisplayTimezone(),
    },
  }
  const context = useRef(frameContext)
  context.current = frameContext
  function cleanup(logout = false) {
    const current = runtime.current
    current.generation++
    current.timers.forEach(clearTimeout)
    current.timers = []
    current.controller?.abort()
    current.controller = null
    current.bridge?.destroy({ logout })
    current.bridge = null
    current.session = null
    setFrame(undefined)
    setLoading(false)
  }
  function fail(reason: Parameters<typeof setError>[0]) {
    cleanup()
    setError(reason)
  }
  function schedule(ticket: number) {
    const current = runtime.current
    current.timers.forEach(clearTimeout)
    if (!current.session) return
    const remaining = current.session.expiresAt - Date.now()
    current.timers = [
      setTimeout(
        () => {
          if (ticket === current.generation)
            fail((t) => t('components:pluginFrame.thePluginSessionHasExpiredReloadThePage'))
        },
        Math.max(0, remaining)
      ),
      setTimeout(
        () => {
          if (ticket === current.generation) loadSession(ticket, true)
        },
        Math.max(500, remaining - Math.min(30000, remaining / 5))
      ),
    ]
  }
  async function loadSession(ticket: number, renew = false) {
    const current = runtime.current,
      controller = new AbortController()
    current.controller = controller
    try {
      const id = validatePluginId(pluginId || ''),
        base = normalizePluginBase(import.meta.env.VITE_APP_PLUGIN_BASE || '')
      const response = await request<DataResponse<unknown>>({
        url: `${base}/plugin/runtime/${id}/session`,
        baseURL: '',
        method: 'post',
        headers: { repeatSubmit: false },
        signal: controller.signal,
        skipErrorMessage: true,
        pluginBridge: true,
      })
      if (
        !current.active ||
        ticket !== current.generation ||
        !useUserStore.getState().token ||
        controller.signal.aborted
      )
        return
      const next = validatePluginSession(response.data, id, base)
      if (renew) {
        if (!current.session || current.session.expiresAt <= Date.now()) throw new Error('expired')
        current.bridge?.setSession(next)
        current.session = next
      } else {
        current.session = next
        setFrame({ src: next.uiBase, ticket, pluginId: id })
      }
      schedule(ticket)
    } catch {
      if (ticket === current.generation && !controller.signal.aborted)
        fail((t) =>
          renew
            ? t('components:pluginFrame.failedToRenewThePluginSessionReloadThePage')
            : t('components:pluginFrame.unableToCreateAPluginSessionCheckYourPermissions')
        )
    } finally {
      if (current.controller === controller) current.controller = null
    }
  }
  useEffect(() => {
    const current = runtime.current
    current.active = true
    cleanup(!token)
    setError('')
    if (!token) setError((t) => t('components:pluginFrame.yourSessionHasExpiredSignInAgain'))
    else {
      setLoading(true)
      loadSession(current.generation)
    }
    return () => {
      current.active = false
      cleanup(!useUserStore.getState().token)
    }
  }, [pluginId, token, revision])
  useLayoutEffect(() => {
    if (!frame || !iframe.current) return
    const current = runtime.current,
      { ticket } = frame
    if (ticket !== current.generation || !current.session) return
    current.bridge = createPluginHostBridge({
      pluginId: frame.pluginId,
      session: current.session,
      getTarget: () => iframe.current?.contentWindow ?? null,
      request,
      stream: createPluginSseTransport({
        loadPolicy: ensureTransportCryptoPolicyLoaded,
        shouldEncryptRequest,
        serializeParams: tansParams,
        getTimezone: getDisplayTimezone,
        getLocale: () => i18n.locale,
      }),
      getContext: () => ({
        ...context.current.preferences,
        route: currentRoute(),
      }),
      onReady: () => {
        if (ticket !== current.generation) return
        clearTimeout(handshake)
        setLoading(false)
      },
      onDisconnect: () => fail((t) => t('components:pluginFrame.thePluginIsCurrentlyUnavailable')),
      onRoute: (pluginRoute: string) => {
        if (ticket !== current.generation || pluginRoute === currentRoute()) return
        const query = new URLSearchParams(context.current.location.search)
        query.set('pluginRoute', pluginRoute)
        context.current.navigate(
          {
            pathname: context.current.location.pathname,
            search: query.toString(),
          },
          { replace: true }
        )
      },
    })
    const handshake = setTimeout(() => {
      if (ticket === current.generation)
        fail((t) => t('components:pluginFrame.pluginConnectionTimedOutReloadThePage'))
    }, 15000)
    return () => {
      clearTimeout(handshake)
      current.bridge?.destroy()
      current.bridge = null
    }
  }, [frame])
  useEffect(() => {
    runtime.current.bridge?.updatePreferences()
  }, [settings.dark, settings.colorPrimary, timeZone, locale])
  useEffect(() => {
    runtime.current.bridge?.updateRoute(currentRoute())
  }, [location.search])
  return (
    <section
      className="plugin-frame"
      aria-busy={loading}
    >
      {error ? (
        <Result
          status="warning"
          title={t('components:pluginFrame.thePluginIsCurrentlyUnavailable')}
          subTitle={error}
          extra={
            <Button
              type="primary"
              disabled={!token}
              onClick={() => setRevision((value) => value + 1)}
            >
              {t('common:reload')}
            </Button>
          }
        />
      ) : (
        <Spin
          spinning={loading}
          description={t('components:pluginFrame.loadingPlugin')}
        >
          <div className="plugin-frame-content">
            <div className="plugin-frame-toolbar">
              <span>{title}</span>
              <Button
                size="small"
                disabled={loading || !frame}
                onClick={() => runtime.current.bridge?.refresh()}
              >
                {t('components:pluginFrame.refreshPlugin')}
              </Button>
            </div>
            {frame && (
              <iframe
                key={frame.ticket}
                ref={iframe}
                src={frame.src}
                title={title}
                referrerPolicy="same-origin"
                onError={() =>
                  fail((t) => t('components:pluginFrame.failedToLoadThePluginPagePleaseTryAgain'))
                }
              />
            )}
          </div>
        </Spin>
      )}
    </section>
  )
}
