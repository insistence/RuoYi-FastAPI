import type { RootState } from '@/types/store/types'
const getters = {
  sidebar: (state: RootState) => state.app.sidebar,
  size: (state: RootState) => state.app.size,
  device: (state: RootState) => state.app.device,
  dict: (state: RootState) => state.dict.dict,
  isLock: (state: RootState) => state.lock.isLock,
  lockPath: (state: RootState) => state.lock.lockPath,
  visitedViews: (state: RootState) => state.tagsView.visitedViews,
  cachedViews: (state: RootState) => state.tagsView.cachedViews,
  token: (state: RootState) => state.user.token,
  avatar: (state: RootState) => state.user.avatar,
  id: (state: RootState) => state.user.id,
  name: (state: RootState) => state.user.name,
  introduction: (state: RootState) => state.user.introduction,
  nickName: (state: RootState) => state.user.nickName,
  roles: (state: RootState) => state.user.roles,
  permissions: (state: RootState) => state.user.permissions,
  permission_routes: (state: RootState) => state.permission.routes,
  topbarRouters: (state: RootState) => state.permission.topbarRouters,
  defaultRoutes: (state: RootState) => state.permission.defaultRoutes,
  sidebarRouters: (state: RootState) => state.permission.sidebarRouters,
}
export default getters
