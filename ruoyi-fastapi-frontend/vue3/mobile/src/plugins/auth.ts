import { useUserStore } from '@/store'

function authPermission(permission: string) {
  const permissions = useUserStore().permissions
  return Boolean(permission) && (permissions.includes('*:*:*') || permissions.includes(permission))
}

function authRole(role: string) {
  const roles = useUserStore().roles
  return Boolean(role) && (roles.includes('admin') || roles.includes(role))
}

export default {
  // 验证用户是否具备某权限
  hasPermi: authPermission,
  // 验证用户是否含有指定权限，只需包含其中一个
  hasPermiOr(permissions: readonly string[]) {
    return permissions.some(authPermission)
  },
  // 验证用户是否含有指定权限，必须全部拥有
  hasPermiAnd(permissions: readonly string[]) {
    return permissions.every(authPermission)
  },
  // 验证用户是否具备某角色
  hasRole: authRole,
  // 验证用户是否含有指定角色，只需包含其中一个
  hasRoleOr(roles: readonly string[]) {
    return roles.some(authRole)
  },
  // 验证用户是否含有指定角色，必须全部拥有
  hasRoleAnd(roles: readonly string[]) {
    return roles.every(authRole)
  },
}
