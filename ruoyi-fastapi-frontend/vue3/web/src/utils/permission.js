/**
 * 模块说明：工具 / 权限。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import useUserStore from '@/store/modules/user'
/**
 * 字符权限校验
 * @param {Array} value - 校验值
 * @returns {Boolean} 是否满足对应条件
 */

export function checkPermi(value)
{
  if (value && value instanceof Array && value.length > 0)
  {
    const permissions = useUserStore().permissions
    const permissionDatas = value
    const allPermission = '*:*:*'
    const hasPermission = permissions.some((permission) =>
    {
      return allPermission === permission || permissionDatas.includes(permission)
    })
    if (!hasPermission)
    {
      return false
    }
    return true
  }
  else
  {
    console.error("need roles! Like checkPermi=\"['system:user:add','system:user:edit']\"")
    return false
  }
}
/**
 * 角色权限校验
 * @param {Array} value - 校验值
 * @returns {Boolean} 是否满足对应条件
 */

export function checkRole(value)
{
  if (value && value instanceof Array && value.length > 0)
  {
    const roles = useUserStore().roles
    const permissionRoles = value
    const superAdmin = 'admin'
    const hasRole = roles.some((role) =>
    {
      return superAdmin === role || permissionRoles.includes(role)
    })
    if (!hasRole)
    {
      return false
    }
    return true
  }
  else
  {
    console.error("need roles! Like checkRole=\"['admin','editor']\"")
    return false
  }
}
