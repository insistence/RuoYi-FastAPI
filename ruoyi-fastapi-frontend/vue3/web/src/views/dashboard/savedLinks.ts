export interface Shortcut {
  href: string
  title: string
}

const storageKey = 'vue-dashboard-links'

export function supportedAddress(href: string) {
  try {
    const target = new URL(href, window.location.origin)
    return (
      /^https?:\/\//i.test(href) ||
      (href.startsWith('/') && !href.startsWith('//') && target.origin === window.location.origin)
    )
  } catch {
    return false
  }
}

export function readSavedLinks(): unknown[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

export function isShortcut(value: unknown): value is Shortcut {
  return (
    typeof value === 'object' &&
    value !== null &&
    'title' in value &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    'href' in value &&
    typeof value.href === 'string' &&
    supportedAddress(value.href)
  )
}

export function saveShortcut(link: Shortcut) {
  const all = [...readSavedLinks(), link]
  localStorage.setItem(storageKey, JSON.stringify(all))
  return all
}
