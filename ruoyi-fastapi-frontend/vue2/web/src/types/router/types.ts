import type { Route, RouteConfig } from 'vue-router'
export type AppRouteRecord = Extract<RouteConfig, { component?: unknown }> & {
  permissions?: string[]
  roles?: string[]
  hidden?: boolean
  viewPath?: string
  alwaysShow?: boolean
  query?: string
  children?: AppRouteRecord[]
}
export interface VisitedView extends Pick<
  Route,
  'path' | 'fullPath' | 'query' | 'params' | 'hash' | 'name'
> {
  meta: NonNullable<Route['meta']>
  title?: string
  customTitle?: string
}
