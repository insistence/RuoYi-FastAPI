import type { LocalizedNames } from './runtime'

interface DictionaryEntry {
  originalLabel: string
  labelI18n?: LocalizedNames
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
