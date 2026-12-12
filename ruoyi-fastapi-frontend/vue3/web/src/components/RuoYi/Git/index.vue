<style lang="scss" scoped>
</style>

<template>
  <div>
    <svg-icon icon-class="github" @click="goto" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：组件 / RuoYi / Git / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {String} url - 地址
 *
 * 事件说明：
 * @event goto - 打开目标地址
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
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.url = 'https://gitee.com/insistence2022/RuoYi-FastAPI'
    return componentData
  },
  methods:
  {
    /**
     * 打开目标地址
     */
    goto()
    {
      window.open(this.url)
    },
  },
}
</script>
