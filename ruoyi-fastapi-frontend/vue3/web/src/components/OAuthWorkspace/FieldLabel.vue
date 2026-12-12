<style lang="scss" scoped>
.field-label { display: inline-flex; white-space: nowrap; align-items: center; gap: 5px; }
.field-help { color: var(--el-text-color-secondary); flex: 0 0 auto; cursor: help; outline: none; }
.field-help:hover, .field-help:focus-visible { color: var(--el-color-primary); }
.field-help:focus-visible { box-shadow: 0 0 0 2px var(--el-color-primary-light-7); border-radius: 50%; }
</style>

<template>
  <span class="field-label">
    <span>{{ label }}</span>
    <el-tooltip
      :content="help"
      placement="top"
      :show-after="250">
      <el-icon
        class="field-help"
        tabindex="0"
        :aria-label="`${label}说明`"
        @click.stop>
        <question-filled />
      </el-icon>
    </el-tooltip>
  </span>
</template>

<script>
/**
 * 组件名称：FieldLabel
 * 功能说明：组件 / OAuthWorkspace / 字段标签组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} label - 标签
 * @prop {String} help  - Help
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
    label: { type: String, required: true },
    help: { type: String, required: true },
  },
}
</script>
