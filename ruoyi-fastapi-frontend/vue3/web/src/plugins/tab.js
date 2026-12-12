/**
 * 模块说明：插件 / Tab。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import useTagsViewStore from '@/store/modules/tagsView'
import router from '@/router'
export default
{
  /**
   * 刷新当前页签页签
   * @param {unknown} obj - 对象
   * @returns {unknown} 当前处理结果
   */
  refreshPage(obj)
  {
    const { path, query, matched } = router.currentRoute.value
    // 防止在重定向过程中重复刷新
    // 防止在重定向过程中重复刷新
    if (path.startsWith('/redirect/'))
    {
      return Promise.resolve()
    }
    if (obj === undefined)
    {
      matched.forEach((m) =>
      {
        if (m.components && m.components.default && m.components.default.name)
        {
          if (!['Layout', 'ParentView'].includes(m.components.default.name))
          {
            obj = {
              name: m.components.default.name,
              path: path,
              query: query,
            }
          }
        }
      })
    }
    return useTagsViewStore()
      .delCachedView(obj)
      .then(() =>
      {
        const { path, query } = obj
        router.replace({
          path: `/redirect${path}`,
          query: query,
        })
      })
  },
  /**
   * 关闭当前页签页签，打开新页签
   * @param {unknown} obj - 对象
   * @returns {unknown} 当前处理结果
   */
  closeOpenPage(obj)
  {
    useTagsViewStore().delView(router.currentRoute.value)
    if (obj !== undefined)
    {
      return router.push(obj)
    }
  },
  /**
   * 关闭指定页签页签
   * @param {unknown} obj - 对象
   * @returns {unknown} 当前处理结果
   */
  closePage(obj)
  {
    if (obj === undefined)
    {
      return useTagsViewStore()
        .delView(router.currentRoute.value)
        .then(({ visitedViews }) =>
        {
          const latestView = visitedViews.slice(-1)[0]
          if (latestView)
          {
            return router.push(latestView.fullPath)
          }
          return router.push('/')
        })
    }
    return useTagsViewStore().delView(obj)
  },
  /**
   * 关闭所有页签页签
   * @returns {unknown} 当前处理结果
   */
  closeAllPage()
  {
    return useTagsViewStore().delAllViews()
  },
  /**
   * 关闭左侧页签页签
   * @param {unknown} obj - 对象
   * @returns {unknown} 当前处理结果
   */
  closeLeftPage(obj)
  {
    return useTagsViewStore().delLeftTags(obj || router.currentRoute.value)
  },
  /**
   * 关闭右侧页签页签
   * @param {unknown} obj - 对象
   * @returns {unknown} 当前处理结果
   */
  closeRightPage(obj)
  {
    return useTagsViewStore().delRightTags(obj || router.currentRoute.value)
  },
  /**
   * 关闭其他页签页签
   * @param {unknown} obj - 对象
   * @returns {unknown} 当前处理结果
   */
  closeOtherPage(obj)
  {
    return useTagsViewStore().delOthersViews(obj || router.currentRoute.value)
  },
  /**
   * 打开页签页签
   * @param {unknown} title - 标题
   * @param {String} url - 地址
   * @param {Object} params - 参数
   * @returns {unknown} 当前处理结果
   */
  openPage(title, url, params)
  {
    const obj = {
      path: url,
      meta: {
        title: title,
      },
    }
    useTagsViewStore().addView(obj)
    return router.push({
      path: url,
      query: params,
    })
  },
  /**
   * 修改页签页签
   * @param {unknown} obj - 对象
   * @returns {unknown} 当前处理结果
   */
  updatePage(obj)
  {
    return useTagsViewStore().updateVisitedView(obj)
  },
}
