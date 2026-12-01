import type { TagsState, ModuleContext } from '@/types/store/types'
import type { VisitedView } from '@/types/router/types'
import router from '@/router'
import { serializeVisitedViews, restoreVisitedViews } from '@/utils/tagsView'
import store from '@/store'
import cache from '@/plugins/cache'

const PERSIST_KEY = 'tags-view-visited'

function isPersistEnabled() {
  return store.state.settings.tagsViewPersist
}

function saveVisitedViews(views: VisitedView[]) {
  if (!isPersistEnabled()) return
  cache.local.setJSON(PERSIST_KEY, serializeVisitedViews(views))
}

function loadVisitedViews() {
  return restoreVisitedViews(
    cache.local.getJSON(PERSIST_KEY),
    (location) => router.resolve(location).route
  )
}

function clearVisitedViews() {
  cache.local.remove(PERSIST_KEY)
}

const state: TagsState = {
  visitedViews: [],
  cachedViews: [],
  iframeViews: [],
}

const mutations = {
  ADD_IFRAME_VIEW: (state: TagsState, view: VisitedView) => {
    if (state.iframeViews.some((v) => v.path === view.path)) return
    state.iframeViews.push(
      Object.assign({}, view, {
        title: view.meta.title || 'no-name',
      })
    )
  },
  ADD_VISITED_VIEW: (state: TagsState, view: VisitedView) => {
    if (state.visitedViews.some((v) => v.path === view.path)) return
    state.visitedViews.push(
      Object.assign({}, view, {
        title: view.meta.title || 'no-name',
      })
    )
    saveVisitedViews(state.visitedViews)
  },
  ADD_VISITED_VIEW_FIRST: (state: TagsState, view: VisitedView) => {
    if (state.visitedViews.some((v) => v.path === view.path)) return
    state.visitedViews.unshift(
      Object.assign({}, view, {
        title: view.meta.title || 'no-name',
      })
    )
  },
  ADD_CACHED_VIEW: (state: TagsState, view: VisitedView) => {
    if (state.cachedViews.includes(view.name ?? '')) return
    if (view.name && view.meta && !view.meta.noCache) {
      state.cachedViews.push(view.name)
    }
  },
  DEL_VISITED_VIEW: (state: TagsState, view: VisitedView) => {
    for (const [i, v] of state.visitedViews.entries()) {
      if (v.path === view.path) {
        state.visitedViews.splice(i, 1)
        break
      }
    }
    state.iframeViews = state.iframeViews.filter((item) => item.path !== view.path)
    saveVisitedViews(state.visitedViews)
  },
  DEL_IFRAME_VIEW: (state: TagsState, view: VisitedView) => {
    state.iframeViews = state.iframeViews.filter((item) => item.path !== view.path)
  },
  DEL_CACHED_VIEW: (state: TagsState, view: VisitedView) => {
    const index = state.cachedViews.indexOf(view.name ?? '')
    index > -1 && state.cachedViews.splice(index, 1)
  },

  DEL_OTHERS_VISITED_VIEWS: (state: TagsState, view: VisitedView) => {
    state.visitedViews = state.visitedViews.filter((v) => {
      return v.meta.affix || v.path === view.path
    })
    state.iframeViews = state.iframeViews.filter((item) => item.path === view.path)
    saveVisitedViews(state.visitedViews)
  },
  DEL_OTHERS_CACHED_VIEWS: (state: TagsState, view: VisitedView) => {
    const index = state.cachedViews.indexOf(view.name ?? '')
    if (index > -1) {
      state.cachedViews = state.cachedViews.slice(index, index + 1)
    } else {
      state.cachedViews = []
    }
  },
  DEL_ALL_VISITED_VIEWS: (state: TagsState) => {
    // keep affix tags
    const affixTags = state.visitedViews.filter((tag) => tag.meta.affix)
    state.visitedViews = affixTags
    state.iframeViews = []
    clearVisitedViews()
  },
  DEL_ALL_CACHED_VIEWS: (state: TagsState) => {
    state.cachedViews = []
  },
  UPDATE_VISITED_VIEW: (state: TagsState, view: VisitedView) => {
    for (let v of state.visitedViews) {
      if (v.path === view.path) {
        v = Object.assign(v, view)
        break
      }
    }
  },
  DEL_RIGHT_VIEWS: (state: TagsState, view: VisitedView) => {
    const index = state.visitedViews.findIndex((v) => v.path === view.path)
    if (index === -1) {
      return
    }
    state.visitedViews = state.visitedViews.filter((item, idx) => {
      if (idx <= index || (item.meta && item.meta.affix)) {
        return true
      }
      const i = state.cachedViews.indexOf(item.name ?? '')
      if (i > -1) {
        state.cachedViews.splice(i, 1)
      }
      if (item.meta.link) {
        const fi = state.iframeViews.findIndex((v) => v.path === item.path)
        state.iframeViews.splice(fi, 1)
      }
      return false
    })
    saveVisitedViews(state.visitedViews)
  },
  DEL_LEFT_VIEWS: (state: TagsState, view: VisitedView) => {
    const index = state.visitedViews.findIndex((v) => v.path === view.path)
    if (index === -1) {
      return
    }
    state.visitedViews = state.visitedViews.filter((item, idx) => {
      if (idx >= index || (item.meta && item.meta.affix)) {
        return true
      }
      const i = state.cachedViews.indexOf(item.name ?? '')
      if (i > -1) {
        state.cachedViews.splice(i, 1)
      }
      if (item.meta.link) {
        const fi = state.iframeViews.findIndex((v) => v.path === item.path)
        state.iframeViews.splice(fi, 1)
      }
      return false
    })
    saveVisitedViews(state.visitedViews)
  },
}

const actions = {
  addView({ dispatch }: ModuleContext<TagsState>, view: VisitedView) {
    dispatch('addVisitedView', view)
    dispatch('addCachedView', view)
  },
  addIframeView({ commit }: ModuleContext<TagsState>, view: VisitedView) {
    commit('ADD_IFRAME_VIEW', view)
  },
  addVisitedView({ commit }: ModuleContext<TagsState>, view: VisitedView) {
    commit('ADD_VISITED_VIEW', view)
  },
  addAffixView({ commit }: ModuleContext<TagsState>, view: VisitedView) {
    commit('ADD_VISITED_VIEW_FIRST', view)
  },
  addCachedView({ commit }: ModuleContext<TagsState>, view: VisitedView) {
    commit('ADD_CACHED_VIEW', view)
  },
  delView({ dispatch, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      dispatch('delVisitedView', view)
      dispatch('delCachedView', view)
      resolve({
        visitedViews: [...state.visitedViews],
        cachedViews: [...state.cachedViews],
      })
    })
  },
  delVisitedView({ commit, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      commit('DEL_VISITED_VIEW', view)
      resolve([...state.visitedViews])
    })
  },
  delIframeView({ commit, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      commit('DEL_IFRAME_VIEW', view)
      resolve([...state.iframeViews])
    })
  },
  delCachedView({ commit, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      commit('DEL_CACHED_VIEW', view)
      resolve([...state.cachedViews])
    })
  },
  delOthersViews({ dispatch, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      dispatch('delOthersVisitedViews', view)
      dispatch('delOthersCachedViews', view)
      resolve({
        visitedViews: [...state.visitedViews],
        cachedViews: [...state.cachedViews],
      })
    })
  },
  delOthersVisitedViews({ commit, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      commit('DEL_OTHERS_VISITED_VIEWS', view)
      resolve([...state.visitedViews])
    })
  },
  delOthersCachedViews({ commit, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      commit('DEL_OTHERS_CACHED_VIEWS', view)
      resolve([...state.cachedViews])
    })
  },
  delAllViews({ dispatch, state }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      dispatch('delAllVisitedViews', view)
      dispatch('delAllCachedViews', view)
      resolve({
        visitedViews: [...state.visitedViews],
        cachedViews: [...state.cachedViews],
      })
    })
  },
  delAllVisitedViews({ commit, state }: ModuleContext<TagsState>) {
    return new Promise((resolve) => {
      commit('DEL_ALL_VISITED_VIEWS')
      resolve([...state.visitedViews])
    })
  },
  delAllCachedViews({ commit, state }: ModuleContext<TagsState>) {
    return new Promise((resolve) => {
      commit('DEL_ALL_CACHED_VIEWS')
      resolve([...state.cachedViews])
    })
  },
  updateVisitedView({ commit }: ModuleContext<TagsState>, view: VisitedView) {
    commit('UPDATE_VISITED_VIEW', view)
  },
  delRightTags({ commit }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      commit('DEL_RIGHT_VIEWS', view)
      resolve([...state.visitedViews])
    })
  },
  delLeftTags({ commit }: ModuleContext<TagsState>, view: VisitedView) {
    return new Promise((resolve) => {
      commit('DEL_LEFT_VIEWS', view)
      resolve([...state.visitedViews])
    })
  },
  // 恢复持久化的 tags
  loadPersistedViews({ commit }: ModuleContext<TagsState>) {
    const views = loadVisitedViews()
    views.forEach((view) => {
      commit('ADD_VISITED_VIEW', view)
    })
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
}
