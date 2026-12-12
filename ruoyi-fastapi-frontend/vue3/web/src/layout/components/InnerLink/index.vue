<style lang="scss" scoped>
</style>

<template>
  <div
    :style="heightStyle"
    v-loading="loading"
    element-loading-text="正在加载页面，请稍候！">
    <iframe
      ref="iframeRef"
      style="width: 100%; height: 100%"
      :id="iframeId"
      :src="src"
      frameborder="no"></iframe>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / Inner链接 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} src      - 来源地址
 * @prop {String} iframeId - 内嵌页面标识
 *
 * 变量说明：
 * @data {Boolean} loading - 加载状态
 * @data {String}  height  - 高度
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
export default
{
  props:
  {
    src: { type: String, default: '/' },
    iframeId: { type: String },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.loading = true
    componentData.height = `${document.documentElement.clientHeight - 94.5}px`
    return componentData
  },
  computed:
  {
    /**
     * 计算div的动态样式
     * @returns {unknown} 模板绑定结果
     */
    heightStyle()
    {
      return 'height:' + this.height
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    if (this.$refs.iframeRef)
    {
      this.$refs.iframeRef.onload = () =>
      {
        this.loading = false
      }
    }
  },
}
</script>
