import { checkPermi, checkRole } from '@/utils/permission'
export default {
  // 验证用户是否具备指定权限。
  hasPermi: (permission: string) => !!permission && checkPermi([permission]),
  // 验证用户是否具备权限列表中的任意一项。
  hasPermiOr: (permissions: readonly string[]) =>
    Array.isArray(permissions) && permissions.length > 0 && checkPermi(permissions),
  // 验证用户是否具备权限列表中的全部权限。
  hasPermiAnd: (permissions: readonly string[]) =>
    Array.isArray(permissions) &&
    permissions.length > 0 &&
    permissions.every((permission: string) => checkPermi([permission])),
  // 验证用户是否具备指定角色。
  hasRole: (role: string) => !!role && checkRole([role]),
  // 验证用户是否具备角色列表中的任意一项。
  hasRoleOr: (roles: readonly string[]) =>
    Array.isArray(roles) && roles.length > 0 && checkRole(roles),
  // 验证用户是否具备角色列表中的全部角色。
  hasRoleAnd: (roles: readonly string[]) =>
    Array.isArray(roles) && roles.length > 0 && roles.every((role: string) => checkRole([role])),
}
