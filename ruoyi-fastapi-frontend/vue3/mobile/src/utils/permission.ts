import auth from '@/plugins/auth'

/** 检查当前用户是否具备任一指定权限。 */
export function checkPermi(permissions: readonly string[]) {
  if (Array.isArray(permissions) && permissions.length) return auth.hasPermiOr(permissions)
  console.error(`need roles! Like checkPermi="['system:user:add','system:user:edit']"`)
  return false
}

/** 检查当前用户是否具备任一指定角色。 */
export function checkRole(roles: readonly string[]) {
  if (Array.isArray(roles) && roles.length) return auth.hasRoleOr(roles)
  console.error(`need roles! Like checkRole="['admin','editor']"`)
  return false
}
