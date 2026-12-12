<style lang="scss" scoped>
</style>

<template>
  <inner-link
    :key="item.path"
    v-for="(item, index) in tagsViewStore.iframeViews"
    :iframeId="'iframe' + index"
    v-show="$route.path === item.path"
    :src="iframeUrl(item.meta.link, item.query)"></inner-link>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / 内嵌页面切换 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} tagsViewStore - 页签查看状态仓库
 *
 * 事件说明：
 * @event iframeUrl - 内嵌页面地址
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import InnerLink from '../InnerLink/index'
import useTagsViewStore from '@/store/modules/tagsView'
export default
{
  components:
  {
    InnerLink,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.tagsViewStore = useTagsViewStore()
    return componentData
  },
  methods:
  {
    /**
     * 内嵌页面地址
     * @param {String} url - 地址
     * @param {Object} query - 查询
     * @returns {unknown} 当前处理结果
     */
    iframeUrl(url, query)
    {
      if (Object.keys(query).length > 0)
      {
        const params = Object.keys(query)
          .map((key) => `${key}=${query[key]}`)
          .join('&')
        return `${url}?${params}`
      }
      return url
    },
  },
}
</script>
