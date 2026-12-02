import type { PermissionState, ModuleContext } from '@/types/store/types'
import type { AppRouteRecord } from '@/types/router/types'
import type { BackendRoute } from '@/types/api/menu.types'
import type { Component } from 'vue'
import auth from '@/plugins/auth'
import router, { constantRoutes, dynamicRoutes } from '@/router'
import { getRouters } from '@/api/menu'
import Layout from '@/layout/index.vue'
import ParentView from '@/components/ParentView/index.vue'
import InnerLink from '@/layout/components/InnerLink/index.vue'
import PluginFrame from '@/components/PluginFrame/index.vue'
import { resolvePluginViewPath } from '@/utils/pluginViewResolver'

const pluginViews = require.context('../../../plugins', true, /\/views\/.*\.vue$/, 'lazy')
const pluginViewKeys = new Set(pluginViews.keys())
const missingView = () => import('@/views/error/404.vue')

const permission = {
  state: {
    routes: [],
    addRoutes: [],
    defaultRoutes: [],
    topbarRouters: [],
    sidebarRouters: [],
  } as PermissionState,
  mutations: {
    SET_ROUTES: (state: PermissionState, routes: AppRouteRecord[]) => {
      state.addRoutes = routes
      state.routes = constantRoutes.concat(routes)
    },
    SET_DEFAULT_ROUTES: (state: PermissionState, routes: AppRouteRecord[]) => {
      state.defaultRoutes = constantRoutes.concat(routes)
    },
    SET_TOPBAR_ROUTES: (state: PermissionState, routes: AppRouteRecord[]) => {
      state.topbarRouters = routes
    },
    SET_SIDEBAR_ROUTERS: (state: PermissionState, routes: AppRouteRecord[]) => {
      state.sidebarRouters = routes
    },
  },
  actions: {
    // 生成路由
    GenerateRoutes({ commit }: ModuleContext<PermissionState>) {
      return getRouters().then((res) => {
        const sidebarRoutes = filterAsyncRouter(res.data)
        const rewriteRoutes = filterAsyncRouter(res.data, true)
        const asyncRoutes = filterDynamicRoutes(dynamicRoutes)
        rewriteRoutes.push({ path: '*', redirect: '/404', hidden: true })
        asyncRoutes.forEach((route) => router.addRoute(route))
        commit('SET_ROUTES', rewriteRoutes)
        commit('SET_SIDEBAR_ROUTERS', constantRoutes.concat(sidebarRoutes))
        commit('SET_DEFAULT_ROUTES', sidebarRoutes)
        commit('SET_TOPBAR_ROUTES', sidebarRoutes)
        return rewriteRoutes
      })
    },
  },
}

// 遍历后台传来的路由字符串，转换为组件对象
function filterAsyncRouter(routes: BackendRoute[], flatten = false): AppRouteRecord[] {
  return routes.map((route): AppRouteRecord => {
    const { children, component, path, redirect, name, meta, hidden, query, alwaysShow } = route
    const resolved: AppRouteRecord = {
      viewPath: component ?? undefined,
      path: path || '',
      name: name ?? undefined,
      meta: meta || undefined,
      hidden: hidden ?? undefined,
      query: query ?? undefined,
      alwaysShow: alwaysShow ?? undefined,
    }
    if (component) {
      if (component === 'Layout') resolved.component = Layout
      else if (component === 'ParentView') resolved.component = ParentView
      else if (component === 'InnerLink') resolved.component = InnerLink
      else if (component === 'PluginFrame') resolved.component = PluginFrame
      else resolved.component = loadView(component)
    }
    if (children?.length) {
      resolved.children = filterAsyncRouter(flatten ? filterChildren(children) : children, flatten)
      if (redirect) resolved.redirect = redirect
    }
    return resolved
  })
}
function filterChildren(routes: BackendRoute[], prefix?: string): BackendRoute[] {
  return routes.flatMap((route) => {
    const path = prefix ? prefix + '/' + route.path : route.path
    if (route.component === 'ParentView' && route.children?.length)
      return filterChildren(route.children, path || '')
    return [{ ...route, path }]
  })
}

// 动态路由遍历，验证是否具备权限
export function filterDynamicRoutes(routes: AppRouteRecord[]) {
  const res: AppRouteRecord[] = []
  routes.forEach((route) => {
    if (route.permissions) {
      if (auth.hasPermiOr(route.permissions)) {
        res.push(route)
      }
    } else if (route.roles) {
      if (auth.hasRoleOr(route.roles)) {
        res.push(route)
      }
    }
  })
  return res
}

export const loadView = (view: string) => {
  if (view.startsWith('plugin/')) {
    const pluginViewPath = resolvePluginViewPath(view)
    if (pluginViewPath && pluginViewKeys.has(pluginViewPath)) {
      return () =>
        pluginViews(pluginViewPath).then(
          (module: { default: Component }) => module.default || module
        )
    }
    console.warn(`[plugin] view not found: ${view}`)
    return missingView
  }

  if (process.env.NODE_ENV === 'development') {
    return (resolve: (component: Component) => void) => require([`@/views/${view}`], resolve)
  } else {
    // 使用 import 实现生产环境的路由懒加载
    return () => import(`@/views/${view}`)
  }
}

export default permission
