import type { MenuItemType } from 'antd/es/menu/interface'
export interface MenuItem extends MenuItemType {
  key: string
  children?: MenuItem[]
}
export function findMenuPath(items: MenuItem[], key: string, parents: string[] = []): string[] {
  for (const item of items) {
    const path = [...parents, item.key]
    if (item.key === key) return path
    const found = findMenuPath(item.children || [], key, path)
    if (found.length) return found
  }
  return []
}

// Like el-menu's unique-opened: retain ancestors, close competing branches at every depth.
export function resolveOpenKeys(items: MenuItem[], previous: string[], next: string[]) {
  const opening = next.find((key) => !previous.includes(key))
  if (opening) return findMenuPath(items, opening)
  return next.filter((key) => findMenuPath(items, key).every((parent) => next.includes(parent)))
}
