<style lang="scss" scoped>
:global(.sub-el-icon),:global( .nav-icon) { position: relative; display: inline-block; margin-right: 12px; font-size: 15px; }
:global(.svg-icon) { position: relative; width: 1em; height: 1em; vertical-align: -2px; fill: currentColor; }
</style>

<template>
  <svg :class="svgClass" aria-hidden="true">
    <use :xlink:href="iconName" :fill="color" />
  </svg>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：根据图标标识展示 SVG 图标
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} iconClass - 图标类名
 * @prop {String} className - 类名名称
 * @prop {String} color     - 颜色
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
    iconClass: { type: String, required: true },
    className: { type: String, default: '' },
    color: { type: String, default: '' },
  },
  computed:
  {
    /**
     * 图标名称
     * @returns {String} 处理后得到的文本
     */
    iconName()
    {
      return `#icon-${this.$props.iconClass}`
    },
    /**
     * SVG图标类名
     * @returns {String} 处理后得到的文本
     */
    svgClass()
    {
      return this.$props.className ? `svg-icon ${this.$props.className}` : 'svg-icon'
    },
  },
}
</script>
