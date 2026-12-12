/**
 * 模块说明：状态仓库 / Modules / 权限。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import auth from '@/plugins/auth'
import router, { constantRoutes, dynamicRoutes } from '@/router'
import { getRouters } from '@/api/menu'
import Layout from '@/layout/index'
import ParentView from '@/components/ParentView'
import InnerLink from '@/layout/components/InnerLink'
import PluginFrame from '@/components/PluginFrame/index.vue'
import { resolvePluginViewPath } from '@/utils/pluginViewResolver'
// 匹配内置 views 和插件 views 里面所有的 .vue 文件
const builtinModules = import.meta.glob('./../../views/**/*.vue')
const pluginModules = import.meta.glob('./../../../plugins/*/views/**/*.vue')
/**
 * Missing查看
 * @returns {unknown} 当前处理结果
 */
const missingView = () => import('@/views/error/404')
const usePermissionStore = defineStore('permission', {
  /**
   * 状态
   * @returns {Object} 处理后得到的对象
   */
  state: () => ({
    routes: [],
    addRoutes: [],
    defaultRoutes: [],
    topbarRouters: [],
    sidebarRouters: [],
  }),
  actions: {
    /**
     * 设置路由集合
     * @param {unknown} routes - 路由集合
     */
    setRoutes(routes)
    {
      this.addRoutes = routes
      this.routes = constantRoutes.concat(routes)
    },
    /**
     * 设置默认路由集合
     * @param {unknown} routes - 路由集合
     */
    setDefaultRoutes(routes)
    {
      this.defaultRoutes = constantRoutes.concat(routes)
    },
    /**
     * 设置Topbar路由集合
     * @param {unknown} routes - 路由集合
     */
    setTopbarRoutes(routes)
    {
      this.topbarRouters = routes
    },
    /**
     * 设置侧边栏路由集合
     * @param {unknown} routes - 路由集合
     */
    setSidebarRouters(routes)
    {
      this.sidebarRouters = routes
    },
    /**
     * 生成路由集合
     * @param {unknown} roles - 角色集合
     * @returns {unknown} 当前处理结果
     */
    generateRoutes(roles)
    {
      return new Promise((resolve) =>
      {
        // 向后端请求路由数据
        getRouters().then((res) =>
        {
          const sdata = JSON.parse(JSON.stringify(res.data))
          const rdata = JSON.parse(JSON.stringify(res.data))
          const defaultData = JSON.parse(JSON.stringify(res.data))
          const sidebarRoutes = filterAsyncRouter(sdata)
          const rewriteRoutes = filterAsyncRouter(rdata, false, true)
          const defaultRoutes = filterAsyncRouter(defaultData)
          const asyncRoutes = filterDynamicRoutes(dynamicRoutes)
          asyncRoutes.forEach((route) =>
          {
            router.addRoute(route)
          })
          this.setRoutes(rewriteRoutes)
          this.setSidebarRouters(constantRoutes.concat(sidebarRoutes))
          this.setDefaultRoutes(sidebarRoutes)
          this.setTopbarRoutes(defaultRoutes)
          resolve(rewriteRoutes)
        })
      })
    },
  },
})
/**
 * 遍历后台传来的路由字符串，转换为组件对象
 * @param {unknown} asyncRouterMap - Async路由器映射
 * @param {Boolean} lastRouter - 最近路由器
 * @param {Boolean} type - 类型
 * @returns {Array} 处理后得到的列表
 */
function filterAsyncRouter(asyncRouterMap, lastRouter = false, type = false)
{
  return asyncRouterMap.filter((route) =>
  {
    if (type && route.children)
    {
      route.children = filterChildren(route.children)
    }
    if (route.component)
    {
      // Layout ParentView 组件特殊处理
      if (route.component === 'Layout')
      {
        route.component = Layout
      }
      else if (route.component === 'ParentView')
      {
        route.component = ParentView
      }
      else if (route.component === 'InnerLink')
      {
        route.component = InnerLink
      }
      else if (route.component === 'PluginFrame')
      {
        route.component = PluginFrame
      }
      else
      {
        route.component = loadView(route.component)
      }
    }
    if (route.children != null && route.children && route.children.length)
    {
      route.children = filterAsyncRouter(route.children, route, type)
    }
    else
    {
      delete route['children']
      delete route['redirect']
    }
    return true
  })
}
/**
 * 筛选子项
 * @param {unknown} childrenMap - 子项映射
 * @param {Boolean} lastRouter - 最近路由器
 * @returns {Array} 处理后得到的列表
 */
function filterChildren(childrenMap, lastRouter = false)
{
  let children = []
  childrenMap.forEach((el) =>
  {
    el.path = lastRouter ? `${lastRouter.path}/${el.path}` : el.path
    if (el.children && el.children.length && el.component === 'ParentView')
    {
      children = children.concat(filterChildren(el.children, el))
    }
    else
    {
      children.push(el)
    }
  })
  return children
}
/**
 * 动态路由遍历，验证是否具备权限
 * @param {unknown} routes - 路由集合
 * @returns {Array} 处理后得到的列表
 */
export function filterDynamicRoutes(routes)
{
  const res = []
  routes.forEach((route) =>
  {
    if (route.permissions)
    {
      if (auth.hasPermiOr(route.permissions))
      {
        res.push(route)
      }
    }
    else if (route.roles)
    {
      if (auth.hasRoleOr(route.roles))
      {
        res.push(route)
      }
    }
  })
  return res
}
/**
 * 加载后端菜单声明的 Vue 页面组件。
 * @param {string} view - 后端返回的组件路径。
 * @returns {Function|undefined} Vue 异步组件加载函数。
 */

export const loadView = (view) =>
{
  if (view.startsWith('plugin/'))
  {
    const pluginViewPath = resolvePluginViewPath(view)
    if (pluginModules[pluginViewPath])
    {
      return () => pluginModules[pluginViewPath]()
    }
    console.warn(`[plugin] view not found: ${view}`)
    return missingView
  }
  for (const path in builtinModules)
  {
    const dir = path.split('views/')[1].split('.vue')[0]
    if (dir === view)
    {
      return () => builtinModules[path]()
    }
  }
  return undefined
}
export default usePermissionStore
