import type { Location, RawLocation, Route } from 'vue-router'

type Page = Pick<Route, 'path'> & Partial<Route> & { title?: string }

import store from '@/store'
import router from '@/router'

export default {
  // 刷新当前tab页签
  refreshPage(obj?: Page) {
    const { path, query, matched } = router.currentRoute
    // 防止在重定向过程中重复刷新
    if (path.startsWith('/redirect/')) {
      return Promise.resolve()
    }
    if (obj === undefined) {
      matched.forEach((m) => {
        const component = m.components?.default
        const name =
          component &&
          ('options' in component
            ? (component.options as { name?: string }).name
            : 'name' in component
              ? component.name
              : undefined)
        if (typeof name === 'string' && name) {
          if (!['Layout', 'ParentView'].includes(name)) {
            obj = { name: name, path: path, query: query }
          }
        }
      })
    }
    return store.dispatch('tagsView/delCachedView', obj).then(() => {
      const { path, query } = obj ?? router.currentRoute
      router.replace({
        path: '/redirect' + path,
        query: query,
      })
    })
  },
  // 关闭当前tab页签，打开新页签
  closeOpenPage(obj?: RawLocation) {
    store.dispatch('tagsView/delView', router.currentRoute)
    if (obj !== undefined) {
      return router.push(obj)
    }
  },
  // 关闭指定tab页签
  closePage(obj?: Page) {
    if (obj === undefined) {
      return store.dispatch('tagsView/delView', router.currentRoute).then(({ visitedViews }) => {
        const latestView = visitedViews.slice(-1)[0]
        if (latestView) {
          return router.push(latestView.fullPath)
        }
        return router.push('/')
      })
    }
    return store.dispatch('tagsView/delView', obj)
  },
  // 关闭所有tab页签
  closeAllPage() {
    return store.dispatch('tagsView/delAllViews')
  },
  // 关闭左侧tab页签
  closeLeftPage(obj?: Page) {
    return store.dispatch('tagsView/delLeftTags', obj || router.currentRoute)
  },
  // 关闭右侧tab页签
  closeRightPage(obj?: Page) {
    return store.dispatch('tagsView/delRightTags', obj || router.currentRoute)
  },
  // 关闭其他tab页签
  closeOtherPage(obj?: Page) {
    return store.dispatch('tagsView/delOthersViews', obj || router.currentRoute)
  },
  // 添加tab页签
  openPage(title: string, url: string, params?: Location['query']) {
    const obj = { ...router.resolve({ path: url, query: params }).route, customTitle: title }
    store.dispatch('tagsView/addView', obj)
    return router.push({ path: url, query: params })
  },
  // 修改tab页签
  updatePage(obj: Page) {
    return store.dispatch('tagsView/updateVisitedView', {
      ...obj,
      ...(Object.prototype.hasOwnProperty.call(obj, 'title') ? { customTitle: obj.title } : {}),
    })
  },
}
