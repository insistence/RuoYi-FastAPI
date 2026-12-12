<style lang="scss" scoped>
</style>

<template>
  <div></div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 重定向 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown} params - 参数
 * @data {unknown} query  - 查询
 * @data {unknown} path   - 路径
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { useRoute, useRouter } from 'vue-router'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { params, query } = this.$route
    componentData.params = params
    componentData.query = query
    const { path } = componentData.params
    componentData.path = path
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.$router.replace({
      path: `/${this.path}`,
      query: this.query,
    })
  },
}
</script>
