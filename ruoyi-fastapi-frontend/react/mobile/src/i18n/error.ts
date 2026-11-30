import { useState } from 'react'
import { useI18n } from './adapter'

// 本地校验保留词条，切换语言时只更新已显示的错误；服务端正文保持原样。
type LocalizedError = string | ((t: ReturnType<typeof useI18n>['t']) => string)

export function useLocalizedError() {
  const { t } = useI18n()
  const [error, setError] = useState<LocalizedError>('')
  return [
    typeof error === 'function' ? error(t) : error,
    (next: LocalizedError) => setError(() => next),
  ] as const
}
