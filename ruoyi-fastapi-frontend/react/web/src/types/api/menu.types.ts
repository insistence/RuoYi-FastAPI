export interface BackendRoute {
  name?: string | null
  path?: string | null
  hidden?: boolean | null
  redirect?: string | null
  component?: string | null
  query?: string | null
  alwaysShow?: boolean | null
  meta?: BackendRouteMeta | null
  children?: BackendRoute[] | null
}

export interface BackendRouteMeta {
  title?: string | null
  titleI18n?: Record<string, string>
  icon?: string | null
  noCache?: boolean | null
  link?: string | null
  pluginId?: string | null
}
