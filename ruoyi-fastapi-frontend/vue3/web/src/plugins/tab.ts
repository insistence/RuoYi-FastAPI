import type { LocationQueryRaw, RouteLocationRaw } from 'vue-router'
import useTagsViewStore from '@/store/modules/tagsView'
import router from '@/router'
import type { TabTarget, ViewIdentity, VisitedView } from '@/types/router/types'

function closePage(view: ViewIdentity): ReturnType<ReturnType<typeof useTagsViewStore>['delView']>
function closePage(): ReturnType<typeof router.push>
async function closePage(view?: ViewIdentity) {
  if (view) return useTagsViewStore().delView(view)
  const { visitedViews } = await useTagsViewStore().delView(router.currentRoute.value)
  return router.push(visitedViews.at(-1)?.fullPath || '/')
}

export default {
  // 刷新当前tab页签
  async refreshPage(target?: TabTarget) {
    const { path, query, name, matched } = router.currentRoute.value
    if (path.startsWith('/redirect/')) return
    const componentName = matched
      .map((record) => record.components?.default?.name)
      .reverse()
      .find((component) => component && component !== 'Layout' && component !== 'ParentView')
    const view = target ?? { path, query, name: componentName ?? name }
    await useTagsViewStore().delCachedView(view)
    await router.replace({ path: '/redirect' + view.path, query: view.query })
  },
  // 关闭当前tab页签，打开新页签
  closeOpenPage(target?: RouteLocationRaw) {
    useTagsViewStore().delView(router.currentRoute.value)
    if (target !== undefined) return router.push(target)
  },
  closePage,
  closeAllPage() {
    return useTagsViewStore().delAllViews()
  },
  closeLeftPage(view?: ViewIdentity) {
    return useTagsViewStore().delLeftTags(view ?? router.currentRoute.value)
  },
  closeRightPage(view?: ViewIdentity) {
    return useTagsViewStore().delRightTags(view ?? router.currentRoute.value)
  },
  closeOtherPage(view?: ViewIdentity) {
    return useTagsViewStore().delOthersViews(view ?? router.currentRoute.value)
  },
  // 打开tab页签
  openPage(title: string, url: string, params?: LocationQueryRaw) {
    const destination = { path: url, query: params }
    const view = { ...router.resolve(destination), customTitle: title }
    useTagsViewStore().addView(view)
    return router.push(destination)
  },
  // 修改tab页签
  updatePage(view: ViewIdentity & Partial<VisitedView>) {
    return useTagsViewStore().updateVisitedView(
      Object.hasOwn(view, 'title') ? { ...view, customTitle: view.title } : view
    )
  },
}
