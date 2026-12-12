/**
 * 模块说明：Directive / 权限 / 是否存在Permi。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import useUserStore from '@/store/modules/user'
export default
{
  /**
   * 处理组件挂载
   * @param {unknown} el - 组件
   * @param {unknown} binding - Binding
   * @param {unknown} vnode - Vnode
   */
  mounted(el, binding, vnode)
  {
    const { value } = binding
    const allPermission = '*:*:*'
    const permissions = useUserStore().permissions
    if (value && value instanceof Array && value.length > 0)
    {
      const permissionFlag = value
      const hasPermissions = permissions.some((permission) =>
      {
        return allPermission === permission || permissionFlag.includes(permission)
      })
      if (!hasPermissions)
      {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
    else
    {
      throw new Error('请设置操作权限标签值')
    }
  },
}
