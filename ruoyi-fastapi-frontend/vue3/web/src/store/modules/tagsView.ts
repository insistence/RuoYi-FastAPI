import { defineStore } from 'pinia'
import cache from '@/plugins/cache'
import type { ViewIdentity, VisitedView } from '@/types/router/types'
import useSettingsStore from '@/store/modules/settings'
import { serializeVisitedViews, restoreVisitedViews, type ResolveTabRoute } from '@/utils/tagsView'

const PERSIST_KEY = 'tags-view-visited'

function saveVisitedViews(views: readonly VisitedView[]) {
  if (useSettingsStore().tagsViewPersist) {
    cache.local.setJSON(PERSIST_KEY, serializeVisitedViews(views))
  }
}

function loadVisitedViews(): unknown {
  try {
    return cache.local.getJSON(PERSIST_KEY)
  } catch {
    return null
  }
}

function clearVisitedViews() {
  cache.local.remove(PERSIST_KEY)
}

function withViewTitle(view: VisitedView): VisitedView {
  return { ...view, title: view.meta.title || 'no-name' }
}

interface TagsState {
  visitedViews: VisitedView[]
  cachedViews: string[]
  iframeViews: VisitedView[]
}

const useTagsViewStore = defineStore('tags-view', {
  state: (): TagsState => ({
    visitedViews: [],
    cachedViews: [],
    iframeViews: [],
  }),
  actions: {
    addView(view: VisitedView) {
      this.addVisitedView(view)
      this.addCachedView(view)
    },
    addIframeView(view: VisitedView) {
      if (this.iframeViews.some((v) => v.path === view.path)) return
      this.iframeViews.push(withViewTitle(view))
    },
    addVisitedView(view: VisitedView) {
      if (this.visitedViews.some((v) => v.path === view.path)) return
      this.visitedViews.push(withViewTitle(view))
      saveVisitedViews(this.visitedViews)
    },
    addAffixView(view: VisitedView) {
      if (this.visitedViews.some((v) => v.path === view.path)) return
      this.visitedViews.unshift(withViewTitle(view))
    },
    addCachedView(view: VisitedView) {
      if (
        typeof view.name !== 'string' ||
        view.meta.noCache ||
        this.cachedViews.includes(view.name)
      )
        return
      this.cachedViews.push(view.name)
    },
    async delView(view: ViewIdentity) {
      this.delVisitedView(view)
      this.delCachedView(view)
      return { visitedViews: [...this.visitedViews], cachedViews: [...this.cachedViews] }
    },
    async delVisitedView(view: ViewIdentity) {
      const index = this.visitedViews.findIndex((item) => item.path === view.path)
      if (index !== -1) this.visitedViews.splice(index, 1)
      this.iframeViews = this.iframeViews.filter((item) => item.path !== view.path)
      saveVisitedViews(this.visitedViews)
      return [...this.visitedViews]
    },
    async delIframeView(view: ViewIdentity) {
      this.iframeViews = this.iframeViews.filter((item) => item.path !== view.path)
      return [...this.iframeViews]
    },
    async delCachedView(view: ViewIdentity) {
      const index = typeof view.name === 'string' ? this.cachedViews.indexOf(view.name) : -1
      if (index > -1) this.cachedViews.splice(index, 1)
      return [...this.cachedViews]
    },
    async delOthersViews(view: ViewIdentity) {
      this.delOthersVisitedViews(view)
      this.delOthersCachedViews(view)
      return { visitedViews: [...this.visitedViews], cachedViews: [...this.cachedViews] }
    },
    async delOthersVisitedViews(view: ViewIdentity) {
      this.visitedViews = this.visitedViews.filter((v) => v.meta.affix || v.path === view.path)
      this.iframeViews = this.iframeViews.filter((item) => item.path === view.path)
      saveVisitedViews(this.visitedViews)
      return [...this.visitedViews]
    },
    async delOthersCachedViews(view: ViewIdentity) {
      const index = typeof view.name === 'string' ? this.cachedViews.indexOf(view.name) : -1
      this.cachedViews = index > -1 ? this.cachedViews.slice(index, index + 1) : []
      return [...this.cachedViews]
    },
    async delAllViews() {
      this.delAllVisitedViews()
      this.delAllCachedViews()
      return { visitedViews: [...this.visitedViews], cachedViews: [...this.cachedViews] }
    },
    async delAllVisitedViews() {
      this.visitedViews = this.visitedViews.filter((tag) => tag.meta.affix)
      this.iframeViews = []
      clearVisitedViews()
      return [...this.visitedViews]
    },
    async delAllCachedViews() {
      this.cachedViews = []
      return [...this.cachedViews]
    },
    updateVisitedView(view: ViewIdentity & Partial<VisitedView>) {
      const current = this.visitedViews.find((item) => item.path === view.path)
      if (current) Object.assign(current, view)
      saveVisitedViews(this.visitedViews)
    },
    async delRightTags(view: ViewIdentity) {
      return this.delAdjacentTags(view, 'right')
    },
    async delLeftTags(view: ViewIdentity) {
      return this.delAdjacentTags(view, 'left')
    },
    delAdjacentTags(view: ViewIdentity, direction: 'left' | 'right') {
      const index = this.visitedViews.findIndex((item) => item.path === view.path)
      if (index === -1) return [...this.visitedViews]
      this.visitedViews = this.visitedViews.filter((item, current) => {
        if (item.meta.affix || (direction === 'right' ? current <= index : current >= index))
          return true
        this.delCachedView(item)
        if (item.meta.link) this.delIframeView(item)
        return false
      })
      saveVisitedViews(this.visitedViews)
      return [...this.visitedViews]
    },
    // 恢复持久化的 tags
    loadPersistedViews(resolveRoute: ResolveTabRoute) {
      for (const view of restoreVisitedViews(loadVisitedViews(), resolveRoute)) {
        this.addVisitedView(view)
      }
      saveVisitedViews(this.visitedViews)
    },
  },
})

export default useTagsViewStore
