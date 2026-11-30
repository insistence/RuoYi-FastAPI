import type { RootState } from '@/types/store/types'
const getters = {
  token: (state: RootState) => state.user.token,
  avatar: (state: RootState) => state.user.avatar,
  id: (state: RootState) => state.user.id,
  name: (state: RootState) => state.user.name,
  roles: (state: RootState) => state.user.roles,
  permissions: (state: RootState) => state.user.permissions,
}
export default getters
