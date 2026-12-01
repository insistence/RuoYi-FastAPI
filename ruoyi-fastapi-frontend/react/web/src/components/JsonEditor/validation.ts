import { t } from '@/i18n'
export function validateJson(
  value: string,
  valueType: string,
  validate?: (value: string) => unknown
) {
  try {
    if (validate) validate(value)
    else {
      const parsed: unknown = JSON.parse(value)
      if (valueType === 'array' && !Array.isArray(parsed))
        throw new Error(t('components:jsonEditor.enterAJsonArray'))
      if (
        valueType === 'object' &&
        (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      )
        throw new Error(t('components:jsonEditor.enterAJsonObject'))
    }
    return { valid: true }
  } catch (error) {
    return { valid: false, message: error instanceof Error ? error.message : String(error) }
  }
}
