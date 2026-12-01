import type { LocationQuery, RouteLocationRaw, Router } from 'vue-router'
import type { VisitedView } from '@/types/router/types'

export type ResolveTabRoute = (location: RouteLocationRaw) => ReturnType<Router['resolve']>

/** 持久化路由身份和显式自定义标题。 */
export function serializeVisitedViews(views: readonly VisitedView[]) {
  return {
    version: 1,
    views: views
      .filter((view) => !view.meta.affix)
      .map(({ path, fullPath, name, params, query, hash, customTitle }) => ({
        path,
        fullPath,
        name,
        params,
        query,
        hash,
        customTitle,
      })),
  }
}

function isLocationQuery(value: unknown): value is LocationQuery {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const isQueryValue = (part: unknown) => typeof part === 'string' || part === null
  return Object.values(value).every((part: unknown) =>
    Array.isArray(part) ? part.every(isQueryValue) : isQueryValue(part)
  )
}

/** 从当前路由恢复标签，忽略已经移除或无权访问的路由。 */
export function restoreVisitedViews(
  snapshot: unknown,
  resolveRoute: ResolveTabRoute
): VisitedView[] {
  if (
    !snapshot ||
    typeof snapshot !== 'object' ||
    !('version' in snapshot) ||
    snapshot.version !== 1 ||
    !('views' in snapshot) ||
    !Array.isArray(snapshot.views)
  )
    return []
  return snapshot.views.flatMap((view: unknown): VisitedView[] => {
    if (!view || typeof view !== 'object' || !('path' in view) || typeof view.path !== 'string')
      return []
    const fullPath =
      'fullPath' in view && typeof view.fullPath === 'string' ? view.fullPath : undefined
    const query = 'query' in view && isLocationQuery(view.query) ? view.query : undefined
    const hash = 'hash' in view && typeof view.hash === 'string' ? view.hash : undefined
    try {
      const route = resolveRoute(fullPath || { path: view.path, query, hash })
      if (!route.name || !route.matched.length || (!route.meta.title && !route.meta.titleKey))
        return []
      const customTitle =
        'customTitle' in view && typeof view.customTitle === 'string' ? view.customTitle : undefined
      return [{ ...route, meta: { ...route.meta }, customTitle }]
    } catch {
      return []
    }
  })
}
