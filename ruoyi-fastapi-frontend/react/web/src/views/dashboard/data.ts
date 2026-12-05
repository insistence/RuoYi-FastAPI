import type { AppRouteRecord } from '@/types/router/types'
import { resolveRouteTitle } from '@/i18n'
import { routeLocation } from '@/utils/router'

interface MenuEntry {
  path: string
  href: string
  title: string
  icon: string
}

function collectEntries(route: AppRouteRecord): MenuEntry[] {
  if (route.hidden) return []
  if (route.children?.length) return route.children.flatMap(collectEntries)
  const title = resolveRouteTitle(route) || route.name
  if (!title || !route.path) return []
  return [
    {
      path: route.path,
      href: /^https?:/.test(route.path) ? route.path : routeLocation(route),
      title,
      icon: route.meta?.icon && route.meta.icon !== '#' ? route.meta.icon : 'component',
    },
  ]
}

export function collectMenuGroups(routes: AppRouteRecord[]) {
  return routes.flatMap((route) => {
    const entries = collectEntries(route)
    if (!entries.length) return []
    return [
      {
        key: entries[0].path,
        title: resolveRouteTitle(route) || entries[0].title,
        entries,
      },
    ]
  })
}

export type MenuGroup = ReturnType<typeof collectMenuGroups>[number]
