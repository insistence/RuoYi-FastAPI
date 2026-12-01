import { defineStore } from 'pinia'
import type { Component } from 'vue'
import auth from '@/plugins/auth'
import router, { constantRoutes, dynamicRoutes } from '@/router'
import type { AppRouteRecord } from '@/types/router/types'
import { getRouters, type BackendRoute } from '@/api/menu'
import Layout from '@/layout/index.vue'
import ParentView from '@/components/ParentView/index.vue'
import InnerLink from '@/layout/components/InnerLink/index.vue'
import PluginFrame from '@/components/PluginFrame/index.vue'
import { resolvePluginViewPath } from '@/utils/pluginViewResolver'

// 匹配内置 views 和插件 views 里面所有的 .vue 文件
const builtinModules = import.meta.glob<Component>('/src/views/**/*.vue', { import: 'default' })
const pluginModules = import.meta.glob<Component>('./../../../plugins/*/views/**/*.vue', {
  import: 'default',
})
const missingView = () => import('@/views/error/404.vue')

interface PermissionState {
  routes: AppRouteRecord[]
  addRoutes: AppRouteRecord[]
  defaultRoutes: AppRouteRecord[]
  topbarRouters: AppRouteRecord[]
  sidebarRouters: AppRouteRecord[]
}

const usePermissionStore = defineStore('permission', {
  state: (): PermissionState => ({
    routes: [],
    addRoutes: [],
    defaultRoutes: [],
    topbarRouters: [],
    sidebarRouters: [],
  }),
  actions: {
    setRoutes(routes: AppRouteRecord[]) {
      this.addRoutes = routes
      this.routes = constantRoutes.concat(routes)
    },
    setDefaultRoutes(routes: AppRouteRecord[]) {
      this.defaultRoutes = constantRoutes.concat(routes)
    },
    setTopbarRoutes(routes: AppRouteRecord[]) {
      this.topbarRouters = routes
    },
    setSidebarRouters(routes: AppRouteRecord[]) {
      this.sidebarRouters = routes
    },
    async generateRoutes() {
      const { data } = await getRouters()
      const sidebarRoutes = mapBackendRoutes(data)
      const rewriteRoutes = mapBackendRoutes(data, true)
      const defaultRoutes = mapBackendRoutes(data)
      for (const route of filterDynamicRoutes(dynamicRoutes)) router.addRoute(route)
      this.setRoutes(rewriteRoutes)
      this.setSidebarRouters(constantRoutes.concat(sidebarRoutes))
      this.setDefaultRoutes(sidebarRoutes)
      this.setTopbarRoutes(defaultRoutes)
      return rewriteRoutes
    },
  },
})

const builtInLayouts = new Map<string, () => Component>([
  ['Layout', () => Layout],
  ['ParentView', () => ParentView],
  ['InnerLink', () => InnerLink],
  ['PluginFrame', () => PluginFrame],
])

/** 将后端的菜单 DTO 映射为路由记录，同时保留导航所需的展示属性。 */
function mapBackendRoutes(routes: BackendRoute[], flatten = false): AppRouteRecord[] {
  return routes.flatMap((route): AppRouteRecord[] => {
    if (route.path == null) return []
    const { component, children, redirect, ...navigation } = route
    const meta = route.meta
    const record = {
      ...navigation,
      path: route.path,
      name: route.name ?? undefined,
      query: route.query ?? undefined,
      hidden: route.hidden ?? undefined,
      alwaysShow: route.alwaysShow ?? undefined,
      meta: meta
        ? {
            title: meta.title ?? undefined,
            titleI18n: meta.titleI18n,
            icon: meta.icon ?? undefined,
            noCache: meta.noCache ?? undefined,
            link: meta.link ?? undefined,
            pluginId: meta.pluginId ?? undefined,
          }
        : undefined,
    }
    const view = component ? (builtInLayouts.get(component)?.() ?? loadView(component)) : undefined
    if (children?.length) {
      const childRoutes = mapBackendRoutes(flatten ? flattenChildren(children) : children, flatten)
      return [
        { ...record, component: view, children: childRoutes, redirect: redirect ?? undefined },
      ]
    }
    return [{ ...record, component: view || missingView }]
  })
}

function flattenChildren(routes: BackendRoute[], parentPath?: string): BackendRoute[] {
  return routes.flatMap((route) => {
    const path = parentPath ? `${parentPath}/${route.path}` : route.path
    if (route.component === 'ParentView' && route.children?.length) {
      return flattenChildren(route.children, path ?? undefined)
    }
    return [{ ...route, path }]
  })
}

export function filterDynamicRoutes(routes: AppRouteRecord[]) {
  return routes.filter((route) => {
    if (route.permissions) return auth.hasPermiOr(route.permissions)
    return route.roles ? auth.hasRoleOr(route.roles) : false
  })
}

/** 加载后端菜单声明的 Vue 页面组件。 */
export function loadView(view: string) {
  if (view.startsWith('plugin/')) {
    const path = resolvePluginViewPath(view)
    const loader = path ? pluginModules[path] : undefined
    if (loader) return loader
    console.warn(`[plugin] view not found: ${view}`)
    return missingView
  }
  return builtinModules[`/src/views/${view}.vue`]
}

export default usePermissionStore
