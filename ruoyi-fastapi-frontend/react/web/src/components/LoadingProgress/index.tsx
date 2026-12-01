import type { SpinProps } from 'antd'
import type { createBrowserRouter } from 'react-router-dom'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { useEffect, useSyncExternalStore } from 'react'
import { Spin } from 'antd'
import { beginProgress, loadingProgress } from '@/utils/loadingProgress'
import './style.css'

export function PageLoading({
  description = t('common:loadingPage'),
  className = '',
  ...props
}: SpinProps & { description?: string }) {
  useI18n()

  useEffect(() => beginProgress(), [])
  return (
    <div
      className={`page-loading ${className}`}
      role="status"
      aria-label={description}
    >
      <Spin {...props} />
    </div>
  )
}

export default function LoadingProgress({
  router,
}: {
  router: ReturnType<typeof createBrowserRouter>
}) {
  useI18n()

  const progress = useSyncExternalStore(loadingProgress.subscribe, loadingProgress.getSnapshot)
  useEffect(() => {
    let key: string | undefined
    let finish: (() => void) | undefined
    let timeout: ReturnType<typeof setTimeout> | undefined
    const update = (state: typeof router.state) => {
      const next = state.navigation.location?.key || state.location.key
      if (next !== key) {
        key = next
        const previous = finish
        finish = beginProgress()
        previous?.()
      }
      clearTimeout(timeout)
      if (state.navigation.state === 'idle')
        timeout = setTimeout(() => {
          finish?.()
          finish = undefined
        }, 180)
    }
    update(router.state)
    const unsubscribe = router.subscribe(update)
    return () => {
      unsubscribe()
      clearTimeout(timeout)
      finish?.()
    }
  }, [router])
  return progress > 0 ? (
    <div
      className={`route-progress${progress === 1 ? ' is-complete' : ''}`}
      aria-hidden="true"
    >
      <div style={{ transform: `translateX(${(progress - 1) * 100}%)` }}>
        <span />
      </div>
    </div>
  ) : null
}
