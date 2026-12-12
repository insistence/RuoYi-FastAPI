/**
 * 模块说明：状态仓库 / Modules / 页签查看。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import cache from '@/plugins/cache'
import useSettingsStore from '@/store/modules/settings'
const PERSIST_KEY = 'tags-view-visited'
/**
 * 判断持久化启用
 * @returns {unknown} 当前处理结果
 */
function isPersistEnabled()
{
  return useSettingsStore().tagsViewPersist
}
/**
 * 保存已访问页面
 * @param {unknown} views - 页面
 */
function saveVisitedViews(views)
{
  if (!isPersistEnabled()) return
  const toSave = views
    .filter((v) => !(v.meta && v.meta.affix))
    .map((v) => ({
      path: v.path,
      fullPath: v.fullPath,
      name: v.name,
      title: v.title,
      query: v.query,
      meta: v.meta,
    }))
  cache.local.setJSON(PERSIST_KEY, toSave)
}
/**
 * 加载已访问页面
 * @returns {unknown} 当前处理结果
 */
function loadVisitedViews()
{
  return cache.local.getJSON(PERSIST_KEY) || []
}
/**
 * 清除已访问页面
 */
function clearVisitedViews()
{
  cache.local.remove(PERSIST_KEY)
}
const useTagsViewStore = defineStore('tags-view', {
  /**
   * 状态
   * @returns {Object} 处理后得到的对象
   */
  state: () => ({
    visitedViews: [],
    cachedViews: [],
    iframeViews: [],
  }),
  actions: {
    /**
     * 添加查看
     * @param {unknown} view - 查看
     */
    addView(view)
    {
      this.addVisitedView(view)
      this.addCachedView(view)
    },
    /**
     * 添加内嵌页面查看
     * @param {unknown} view - 查看
     */
    addIframeView(view)
    {
      if (this.iframeViews.some((v) => v.path === view.path)) return
      this.iframeViews.push(
        Object.assign({}, view, {
          title: view.meta.title || 'no-name',
        })
      )
    },
    /**
     * 添加已访问查看
     * @param {unknown} view - 查看
     */
    addVisitedView(view)
    {
      if (this.visitedViews.some((v) => v.path === view.path)) return
      this.visitedViews.push(
        Object.assign({}, view, {
          title: view.meta.title || 'no-name',
        })
      )
      saveVisitedViews(this.visitedViews)
    },
    /**
     * 添加固定页签查看
     * @param {unknown} view - 查看
     */
    addAffixView(view)
    {
      if (this.visitedViews.some((v) => v.path === view.path)) return
      this.visitedViews.unshift(
        Object.assign({}, view, {
          title: view.meta.title || 'no-name',
        })
      )
    },
    /**
     * 添加Cached查看
     * @param {unknown} view - 查看
     */
    addCachedView(view)
    {
      if (this.cachedViews.includes(view.name)) return
      if (!view.meta.noCache)
      {
        this.cachedViews.push(view.name)
      }
    },
    /**
     * 删除查看
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delView(view)
    {
      return new Promise((resolve) =>
      {
        this.delVisitedView(view)
        this.delCachedView(view)
        resolve({
          visitedViews: [...this.visitedViews],
          cachedViews: [...this.cachedViews],
        })
      })
    },
    /**
     * 删除已访问查看
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delVisitedView(view)
    {
      return new Promise((resolve) =>
      {
        for (const [i, v] of this.visitedViews.entries())
        {
          if (v.path === view.path)
          {
            this.visitedViews.splice(i, 1)
            break
          }
        }
        this.iframeViews = this.iframeViews.filter((item) => item.path !== view.path)
        saveVisitedViews(this.visitedViews)
        resolve([...this.visitedViews])
      })
    },
    /**
     * 删除内嵌页面查看
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delIframeView(view)
    {
      return new Promise((resolve) =>
      {
        this.iframeViews = this.iframeViews.filter((item) => item.path !== view.path)
        resolve([...this.iframeViews])
      })
    },
    /**
     * 删除Cached查看
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delCachedView(view)
    {
      return new Promise((resolve) =>
      {
        const index = this.cachedViews.indexOf(view.name)
        index > -1 && this.cachedViews.splice(index, 1)
        resolve([...this.cachedViews])
      })
    },
    /**
     * 删除Others页面
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delOthersViews(view)
    {
      return new Promise((resolve) =>
      {
        this.delOthersVisitedViews(view)
        this.delOthersCachedViews(view)
        resolve({
          visitedViews: [...this.visitedViews],
          cachedViews: [...this.cachedViews],
        })
      })
    },
    /**
     * 删除Others已访问页面
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delOthersVisitedViews(view)
    {
      return new Promise((resolve) =>
      {
        this.visitedViews = this.visitedViews.filter((v) =>
        {
          return v.meta.affix || v.path === view.path
        })
        this.iframeViews = this.iframeViews.filter((item) => item.path === view.path)
        saveVisitedViews(this.visitedViews)
        resolve([...this.visitedViews])
      })
    },
    /**
     * 删除OthersCached页面
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delOthersCachedViews(view)
    {
      return new Promise((resolve) =>
      {
        const index = this.cachedViews.indexOf(view.name)
        if (index > -1)
        {
          this.cachedViews = this.cachedViews.slice(index, index + 1)
        }
        else
        {
          this.cachedViews = []
        }
        resolve([...this.cachedViews])
      })
    },
    /**
     * 删除全部页面
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delAllViews(view)
    {
      return new Promise((resolve) =>
      {
        this.delAllVisitedViews(view)
        this.delAllCachedViews(view)
        resolve({
          visitedViews: [...this.visitedViews],
          cachedViews: [...this.cachedViews],
        })
      })
    },
    /**
     * 删除全部已访问页面
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delAllVisitedViews(view)
    {
      return new Promise((resolve) =>
      {
        const affixTags = this.visitedViews.filter((tag) => tag.meta.affix)
        this.visitedViews = affixTags
        this.iframeViews = []
        clearVisitedViews()
        resolve([...this.visitedViews])
      })
    },
    /**
     * 删除全部Cached页面
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delAllCachedViews(view)
    {
      return new Promise((resolve) =>
      {
        this.cachedViews = []
        resolve([...this.cachedViews])
      })
    },
    /**
     * 更新已访问查看
     * @param {unknown} view - 查看
     */
    updateVisitedView(view)
    {
      for (let v of this.visitedViews)
      {
        if (v.path === view.path)
        {
          v = Object.assign(v, view)
          break
        }
      }
    },
    /**
     * 删除右侧页签
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delRightTags(view)
    {
      return new Promise((resolve) =>
      {
        const index = this.visitedViews.findIndex((v) => v.path === view.path)
        if (index === -1)
        {
          return
        }
        this.visitedViews = this.visitedViews.filter((item, idx) =>
        {
          if (idx <= index || (item.meta && item.meta.affix))
          {
            return true
          }
          const i = this.cachedViews.indexOf(item.name)
          if (i > -1)
          {
            this.cachedViews.splice(i, 1)
          }
          if (item.meta.link)
          {
            const fi = this.iframeViews.findIndex((v) => v.path === item.path)
            this.iframeViews.splice(fi, 1)
          }
          return false
        })
        saveVisitedViews(this.visitedViews)
        resolve([...this.visitedViews])
      })
    },
    /**
     * 删除左侧页签
     * @param {unknown} view - 查看
     * @returns {unknown} 当前处理结果
     */
    delLeftTags(view)
    {
      return new Promise((resolve) =>
      {
        const index = this.visitedViews.findIndex((v) => v.path === view.path)
        if (index === -1)
        {
          return
        }
        this.visitedViews = this.visitedViews.filter((item, idx) =>
        {
          if (idx >= index || (item.meta && item.meta.affix))
          {
            return true
          }
          const i = this.cachedViews.indexOf(item.name)
          if (i > -1)
          {
            this.cachedViews.splice(i, 1)
          }
          if (item.meta.link)
          {
            const fi = this.iframeViews.findIndex((v) => v.path === item.path)
            this.iframeViews.splice(fi, 1)
          }
          return false
        })
        saveVisitedViews(this.visitedViews)
        resolve([...this.visitedViews])
      })
    },
    /**
     * 恢复持久化的 tags
     */
    loadPersistedViews()
    {
      const views = loadVisitedViews()
      views.forEach((view) =>
      {
        this.addVisitedView(view)
      })
    },
  },
})
export default useTagsViewStore
