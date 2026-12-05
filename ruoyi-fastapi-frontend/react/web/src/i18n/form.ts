import type { FormInstance } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from './adapter'

export function useLocalizedFormErrors(...forms: (FormInstance | null)[]) {
  const { locale } = useI18n()
  const previousLocale = useRef(locale)
  useEffect(() => {
    if (previousLocale.current === locale) return
    previousLocale.current = locale
    for (const form of forms) {
      if (!form) continue
      const names = form
        .getFieldsError()
        .filter((field) => field.errors.length)
        .map((field) => field.name)
      if (names.length) form.validateFields(names).catch(() => {})
    }
  }, [locale, ...forms])
}

// 弹窗标题和本地错误保留翻译函数，切换语言时更新文本而不重建页面状态。
type LocalizedText = string | ((t: ReturnType<typeof useI18n>['t']) => string)

export function useLocalizedText(initial: LocalizedText = '') {
  const { t } = useI18n()
  const [value, setValue] = useState<LocalizedText>(() => initial)
  const update = useCallback((next: LocalizedText) => setValue(() => next), [])
  return [typeof value === 'function' ? value(t) : value, update] as const
}
