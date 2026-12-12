/**
 * 模块说明：插件 / 认证。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import useUserStore from '@/store/modules/user'
/**
 * 认证权限
 * @param {unknown} permission - 权限
 * @returns {Boolean} 是否满足对应条件
 */
function authPermission(permission)
{
  const allPermission = '*:*:*'
  const permissions = useUserStore().permissions
  if (permission && permission.length > 0)
  {
    return permissions.some((v) =>
    {
      return allPermission === v || v === permission
    })
  }
  else
  {
    return false
  }
}
/**
 * 认证角色
 * @param {unknown} role - 角色
 * @returns {Boolean} 是否满足对应条件
 */
function authRole(role)
{
  const superAdmin = 'admin'
  const roles = useUserStore().roles
  if (role && role.length > 0)
  {
    return roles.some((v) =>
    {
      return superAdmin === v || v === role
    })
  }
  else
  {
    return false
  }
}
export default
{
  /**
   * 验证用户是否具备某权限
   * @param {unknown} permission - 权限
   * @returns {unknown} 当前处理结果
   */
  hasPermi(permission)
  {
    return authPermission(permission)
  },
  /**
   * 验证用户是否含有指定权限，只需包含其中一个
   * @param {unknown} permissions - 权限
   * @returns {Boolean} 是否满足对应条件
   */
  hasPermiOr(permissions)
  {
    return permissions.some((item) =>
    {
      return authPermission(item)
    })
  },
  /**
   * 验证用户是否含有指定权限，必须全部拥有
   * @param {unknown} permissions - 权限
   * @returns {Boolean} 是否满足对应条件
   */
  hasPermiAnd(permissions)
  {
    return permissions.every((item) =>
    {
      return authPermission(item)
    })
  },
  /**
   * 验证用户是否具备某角色
   * @param {unknown} role - 角色
   * @returns {unknown} 当前处理结果
   */
  hasRole(role)
  {
    return authRole(role)
  },
  /**
   * 验证用户是否含有指定角色，只需包含其中一个
   * @param {unknown} roles - 角色集合
   * @returns {Boolean} 是否满足对应条件
   */
  hasRoleOr(roles)
  {
    return roles.some((item) =>
    {
      return authRole(item)
    })
  },
  /**
   * 验证用户是否含有指定角色，必须全部拥有
   * @param {unknown} roles - 角色集合
   * @returns {Boolean} 是否满足对应条件
   */
  hasRoleAnd(roles)
  {
    return roles.every((item) =>
    {
      return authRole(item)
    })
  },
}
