<style lang="scss" scoped>
</style>

<template>
  <div>
    <div>我是数据监控</div>
    <!-- <i-frame v-model:src="url"></i-frame> -->
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 监控管理 / Druid / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {String} url - 地址
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import iFrame from '@/components/iFrame'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.url = `${import.meta.env.VITE_APP_BASE_API}/druid/login.html`
    return componentData
  },
}
</script>
