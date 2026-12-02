import type { LocationQueryRaw, RouteLocationRaw } from 'vue-router'
import type { AppRouteRecord } from '@/types/router/types'
import { resolveRouteTitle } from '@/i18n/adapter'
import { getNormalPath } from '@/utils/ruoyi'
import { isExternal } from '@/utils/validate'

export interface MenuEntry {
  path: string
  title: string
  icon: string
  to: RouteLocationRaw
  view: AppRouteRecord['component']
}

function menuTarget(path: string, query?: string): RouteLocationRaw {
  if (!query || isExternal(path)) return path
  try {
    const parsed = JSON.parse(query)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { path, query: parsed as LocationQueryRaw }
    }
  } catch {
    // Older menu configurations can contain invalid default query parameters.
  }
  return path
}

function collectEntries(route: AppRouteRecord, parentPath = ''): MenuEntry[] {
  if (route.hidden) return []
  const path =
    isExternal(route.path) || route.path.startsWith('/')
      ? route.path
      : getNormalPath(parentPath + '/' + route.path)
  if (route.children?.length) {
    return route.children.flatMap((child) => collectEntries(child, path))
  }
  const title = resolveRouteTitle(route)
  if (!path || !title) return []
  return [
    {
      path,
      title,
      icon: route.meta?.icon && route.meta.icon !== '#' ? route.meta.icon : 'component',
      to: menuTarget(path, route.query),
      view: route.component,
    },
  ]
}

export function collectMenuGroups(routes: AppRouteRecord[]) {
  return routes.flatMap((route) => {
    const entries = collectEntries(route)
    if (!entries.length) return []
    const icon = route.meta?.icon
    return [
      {
        key: entries[0].path,
        title: resolveRouteTitle(route) || entries[0].title,
        icon: icon && icon !== '#' ? icon : entries[0].icon,
        entries,
      },
    ]
  })
}

export type MenuGroup = ReturnType<typeof collectMenuGroups>[number]
