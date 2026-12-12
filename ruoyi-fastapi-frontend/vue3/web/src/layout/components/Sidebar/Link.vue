<style lang="scss" scoped>
</style>

<template>
  <component :is="type" v-bind="linkProps()">
    <slot />
  </component>
</template>

<script>
/**
 * 组件名称：Link
 * 功能说明：布局 / 组件 / 侧边栏 / 链接组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String|Object} to - 目标
 *
 * 事件说明：
 * @event linkProps - 链接属性
 *
 * 插槽说明：
 * @slot default - 默认内容
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { isExternal } from '@/utils/validate'
export default
{
  props:
  {
    to: { type: [String, Object], required: true },
  },
  computed:
  {
    /**
     * 判断Ext
     * @returns {unknown} 当前处理结果
     */
    isExt()
    {
      return isExternal(this.$props.to)
    },
    /**
     * 类型
     * @returns {String} 处理后得到的文本
     */
    type()
    {
      if (this.isExt)
      {
        return 'a'
      }
      return 'router-link'
    },
  },
  methods:
  {
    /**
     * 链接属性
     * @returns {Object} 处理后得到的对象
     */
    linkProps()
    {
      if (this.isExt)
      {
        return {
          href: this.$props.to,
          target: '_blank',
          rel: 'noopener',
        }
      }
      return {
        to: this.$props.to,
      }
    },
  },
}
</script>
