import type { Params } from 'react-router-dom'

export interface RouteMeta {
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

/** 菜单树完成路径规范化后供侧栏、标签页及动态页面共用。 */
export interface AppRouteRecord {
  path: string
  component: string
  name?: string
  hidden?: boolean
  alwaysShow?: boolean
  permissions?: string[]
  roles?: string[]
  query?: string | Record<string, string>
  redirect?: string
  meta?: RouteMeta
  children?: AppRouteRecord[]
}

export interface DynamicViewProps {
  route: AppRouteRecord
  params: Params
}

export interface VisitedView {
  key: string
  fullPath: string
  closable: boolean
  icon?: string
  customTitle?: string
}
