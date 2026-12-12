<style lang="scss" scoped>
.hamburger { display: inline-block; width: 20px; height: 20px; vertical-align: middle; }
.hamburger.is-active { transform: rotate(180deg); }
</style>

<template>
  <div style="padding: 0 15px" @click="toggleClick">
    <svg
      class="hamburger"
      :class="hamburgerClass"
      viewBox="0 0 1024 1024"
      xmlns="http://www.w3.org/2000/svg"
      width="64"
      height="64"
      fill="currentColor">
      <path
        d="M408 442h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8zm-8 204c0 4.4 3.6 8 8 8h480c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H408c-4.4 0-8 3.6-8 8v56zm504-486H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zm0 632H120c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8h784c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8zM142.4 642.1L298.7 519a8.84 8.84 0 0 0 0-13.9L142.4 381.9c-5.8-4.6-14.4-.5-14.4 6.9v246.3a8.9 8.9 0 0 0 14.4 7z" />
    </svg>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：组件 / Hamburger / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Boolean} isActive - 是否激活
 *
 * 事件说明：
 * @event toggleClick - 切换点击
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
    isActive: { type: Boolean, default: false },
  },
  computed:
  {
    /**
     * 计算hamburger的动态类名
     * @returns {Object} 模板绑定结果
     */
    hamburgerClass()
    {
      return {
        'is-active': this.isActive,
      }
    },
  },
  methods:
  {
    /**
     * 切换点击
     */
    toggleClick()
    {
      this.$emit('toggle-click')
    },
  },
}
</script>
