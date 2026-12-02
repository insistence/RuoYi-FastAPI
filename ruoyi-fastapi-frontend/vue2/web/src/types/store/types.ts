import type { ActionContext } from 'vuex'
import type { DictData } from '@/types/api/system/dict.types'
import type { AppRouteRecord, VisitedView } from '@/types/router/types'
export interface AppState {
  sidebar: { opened: boolean; withoutAnimation: boolean; hide: boolean }
  device: string
  size: string
}
export interface LockState {
  isLock: boolean
  lockPath: string
}
export interface DictEntry {
  key: string
  value: DictData[]
}
export interface DictState {
  dict: DictEntry[]
  revision: number
}
export interface UserState {
  token?: string
  id: string | number
  name: string
  nickName: string
  avatar: string
  appTimezone: string
  timeZone: string
  roles: string[]
  permissions: string[]
  introduction?: string
}
export interface TagsState {
  visitedViews: VisitedView[]
  cachedViews: string[]
  iframeViews: VisitedView[]
}
export interface SettingsState {
  isDark: boolean
  title: string
  theme: string
  sideTheme: string
  showSettings: boolean
  navType: number
  tagsView: boolean
  tagsViewPersist: boolean
  tagsIcon: boolean
  tagsViewStyle: string
  fixedHeader: boolean
  sidebarLogo: boolean
  dynamicTitle: boolean
  footerVisible: boolean
  footerContent: string
}
export interface PermissionState {
  routes: AppRouteRecord[]
  addRoutes: AppRouteRecord[]
  defaultRoutes: AppRouteRecord[]
  topbarRouters: AppRouteRecord[]
  sidebarRouters: AppRouteRecord[]
}
export interface RootState {
  app: AppState
  user: UserState
  lock: LockState
  dict: DictState
  settings: SettingsState
  tagsView: TagsState
  permission: PermissionState
}
export type ModuleContext<S> = ActionContext<S, RootState>
