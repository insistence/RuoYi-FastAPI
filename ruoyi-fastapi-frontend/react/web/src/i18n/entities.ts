import type { LocalizedNames } from './runtime'

// 仅发送改动的翻译项，空值明确删除，未编辑的语言由服务端保留。
export function translationPatch(values: LocalizedNames = {}, original: LocalizedNames = {}) {
  return Object.fromEntries(
    Object.entries(values)
      .filter(([locale, value]) => value !== undefined && value !== original?.[locale])
      .map(([locale, value]) => [locale, value?.trim() || null])
  )
}

export function localizeOptions<
  T extends Partial<Record<L, string | null> & Record<I, LocalizedNames | null>> & {
    children?: T[] | null
  },
  L extends string = 'label',
  I extends string = 'labelI18n',
>(
  options: readonly T[] | null | undefined,
  resolveText: (
    original: string | null | undefined,
    translations?: LocalizedNames | null
  ) => string,
  label: L = 'label' as L,
  translations: I = 'labelI18n' as I
): (T & { label: string })[] {
  return (options || []).map((option) => ({
    ...option,
    label: resolveText(option[label], option[translations]),
    ...(option.children
      ? { children: localizeOptions(option.children, resolveText, label, translations) }
      : {}),
  }))
}
