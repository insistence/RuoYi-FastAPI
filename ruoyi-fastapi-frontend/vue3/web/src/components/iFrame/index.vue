<style lang="scss" scoped>
</style>

<template>
  <div :style="heightStyle" v-loading="loading">
    <iframe
      style="width: 100%; height: 100%"
      :src="url"
      frameborder="no"
      scrolling="auto" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：组件 / IFrame / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} src - 来源地址
 *
 * 变量说明：
 * @data {String}  height  - 高度
 * @data {Boolean} loading - 加载状态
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
    src: { type: String, required: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.height = `${document.documentElement.clientHeight - 94.5}px;`
    componentData.loading = true
    return componentData
  },
  computed:
  {
    /**
     * 地址
     * @returns {unknown} 当前处理结果
     */
    url()
    {
      return this.$props.src
    },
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
    setTimeout(() =>
    {
      this.loading = false
    }, 300)
    window.onresize = function temp()
    {
      this.height = `${document.documentElement.clientHeight - 94.5}px;`
    }.bind(this)
  },
}
</script>
