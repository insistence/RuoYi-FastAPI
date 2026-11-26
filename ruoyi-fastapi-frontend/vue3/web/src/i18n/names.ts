import type { LocalizedNames } from './runtime'

export type TranslationPatch = Record<string, string | null>

interface DictionaryEntry {
  originalLabel: string
  labelI18n?: LocalizedNames
}

/** 只提交编辑过的译文，空值表示删除，未出现的语言保持不变。 */
export function updateTranslationPatch(
  patch: TranslationPatch,
  original: LocalizedNames | null | undefined,
  locale: string,
  value: string
) {
  const next = { ...patch }
  if (value === (original?.[locale] || '')) delete next[locale]
  else next[locale] = value || null
  return next
}

/** 保留字典业务键值，译文只影响显示标签。 */
export function localizeDictionary<T extends DictionaryEntry>(
  items: readonly T[],
  resolveText: (original: string, translations?: LocalizedNames) => string
) {
  return items.map((item) => ({
    ...item,
    label: resolveText(item.originalLabel, item.labelI18n),
  }))
}
