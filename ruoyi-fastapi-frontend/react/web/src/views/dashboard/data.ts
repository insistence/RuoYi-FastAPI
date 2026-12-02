import type { AppRouteRecord } from '@/types/router/types'
import { resolveRouteTitle } from '@/i18n'
import { routeLocation } from '@/utils/router'

export interface MenuEntry {
  path: string
  href: string
  title: string
  icon: string
  component: string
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
      component: route.component,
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

const featuredComponents = [
  'system/user/index',
  'system/dept/index',
  'monitor/job/index',
  'system/file/index',
  'monitor/operlog/index',
  'tool/gen/index',
]
const shortcutComponents = [
  'system/role/index',
  'monitor/online/index',
  'system/notice/index',
  'system/dict/index',
  'monitor/server/index',
  'system/menu/index',
]

const categoryTones = ['blue', 'green', 'amber', 'purple', 'rose', 'cyan']
export const workspaceTones = new Map(
  [...featuredComponents, ...shortcutComponents].map((component, index) => [
    component,
    'wb-tone-' + categoryTones[index % categoryTones.length],
  ])
)

export function workspaceEntries(groups: MenuGroup[]) {
  const available = groups.flatMap((group) => group.entries.map((entry) => ({ entry, group })))
  const byComponent = new Map(available.map((item) => [item.entry.component, item]))
  const preferred = (components: string[]) =>
    components.flatMap((component) => byComponent.get(component) ?? [])
  const ordered = [...preferred(featuredComponents), ...available]
  const featured = Array.from(new Set(ordered)).slice(0, 6)
  const featuredPaths = new Set(featured.map((item) => item.entry.path))
  const remaining = [...preferred(shortcutComponents), ...available].filter(
    (item) => !featuredPaths.has(item.entry.path)
  )
  const shortcuts = Array.from(new Set(remaining))
    .slice(0, 6)
    .map((item) => item.entry)
  return { featured, shortcuts }
}
