/**
 * 模块说明：Directive / 权限 / 是否存在角色。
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
    const superAdmin = 'admin'
    const roles = useUserStore().roles
    if (value && value instanceof Array && value.length > 0)
    {
      const roleFlag = value
      const hasRole = roles.some((role) =>
      {
        return superAdmin === role || roleFlag.includes(role)
      })
      if (!hasRole)
      {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
    else
    {
      throw new Error('请设置角色权限标签值')
    }
  },
}
