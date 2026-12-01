import type { LocationQuery, RouteLocationResolved, RouteMeta, RouteRecordRaw } from 'vue-router'

export type AppRouteRecord = {
  hidden?: boolean
  alwaysShow?: boolean
  permissions?: readonly string[]
  roles?: readonly string[]
  query?: string
  children?: AppRouteRecord[]
} & RouteRecordRaw

export interface ViewIdentity {
  path: string
  name?: RouteLocationResolved['name']
}

export interface VisitedView extends ViewIdentity {
  fullPath: string
  meta: RouteMeta
  params?: RouteLocationResolved['params']
  query?: LocationQuery
  hash?: string
  title?: string
  customTitle?: string
}

export interface TabTarget extends ViewIdentity {
  query?: LocationQuery
}

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    titleKey?: string
    titleI18n?: Record<string, string>
    icon?: string
    noCache?: boolean
    breadcrumb?: boolean
    activeMenu?: string
    requiresAuthCenter?: boolean
    affix?: boolean
    link?: string
    pluginId?: string
  }
}
