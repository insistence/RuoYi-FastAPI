import type { FieldConfig, FormConfig } from '@/types/utils/generator/types'

export const draftKey = 'vue3-form-generator'

export function flattenFields(fields: FieldConfig[]): FieldConfig[] {
  return fields.flatMap((field) => [field, ...flattenFields(field.children ?? [])])
}

function validFields(value: unknown): value is FieldConfig[] {
  return (
    Array.isArray(value) &&
    value.every(
      (field) =>
        field &&
        typeof field === 'object' &&
        typeof field.tagIcon === 'string' &&
        Number.isInteger(field.formId) &&
        (field.children === undefined || validFields(field.children))
    )
  )
}

export function restoreDraft(fields: FieldConfig[], config: FormConfig) {
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey) ?? 'null')
    if (validFields(saved?.fields) && saved.config && typeof saved.config === 'object') {
      return { fields: saved.fields, config: { ...config, ...saved.config } as FormConfig }
    }
  } catch {
    // Private browsing and malformed drafts still allow editing in memory.
  }
  return { fields, config }
}
