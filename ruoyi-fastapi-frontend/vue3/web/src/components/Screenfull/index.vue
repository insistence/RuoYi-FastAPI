<style lang="scss" scoped>
.screenfull-svg { display: inline-block; width: 20px; height: 20px; vertical-align: 10px; cursor: pointer; fill: #5a5e66; }
</style>

<template>
  <div>
    <svg-icon :icon-class="isFullscreen ? 'exit-fullscreen' : 'fullscreen'" @click="toggle" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：展示全屏状态并提供全屏切换入口
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown}  isFullscreen - 是否全屏
 * @data {Function} toggle       - 切换
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { useFullscreen } from '@vueuse/core'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    const { isFullscreen, toggle } = useFullscreen()
    componentData.isFullscreen = isFullscreen
    componentData.toggle = toggle
    return componentData
  },
}
</script>
