import { Button } from 'antd'
import { useEffect, useState, type ReactNode } from 'react'
import { t } from '@/i18n'
import { useI18n } from '@/i18n/adapter'
import './monitor-status.css'

export default function MonitorReadout<T>({
  load,
  errorText,
  children,
}: {
  load: () => Promise<{ data: T }>
  errorText: string
  children: (data: T) => ReactNode
}) {
  useI18n()
  const [state, setState] = useState<
    { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; data: T }
  >({ kind: 'loading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    load().then(
      ({ data }) => {
        if (active) setState({ kind: 'ready', data })
      },
      () => {
        if (active) setState({ kind: 'error' })
      }
    )
    return () => {
      active = false
    }
  }, [load, attempt])
  if (state.kind === 'ready') return children(state.data)
  return (
    <div className="app-container monitor-status-page">
      <div
        className="monitor-status"
        role={state.kind === 'error' ? 'alert' : 'status'}
      >
        <p>{state.kind === 'error' ? errorText : t('common:loading')}</p>
        {state.kind === 'error' && (
          <Button
            type="primary"
            onClick={() => {
              setState({ kind: 'loading' })
              setAttempt((n) => n + 1)
            }}
          >
            {t('common:retry')}
          </Button>
        )}
      </div>
    </div>
  )
}
