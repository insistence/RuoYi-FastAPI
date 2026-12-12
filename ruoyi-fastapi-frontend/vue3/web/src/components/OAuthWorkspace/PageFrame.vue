<style lang="scss" scoped>
.oauth-workspace { min-height: calc(100vh - 84px); background: transparent; --workspace-surface: var(--el-bg-color-overlay); --workspace-border: var(--el-border-color-lighter); }
.workspace-header { display: flex; padding: 0 0 12px; align-items: center; justify-content: space-between; gap: 20px; }
.workspace-heading { display: flex; min-width: 0; flex: 1; align-items: center; gap: 12px; }
.workspace-section { display: inline-flex; height: 18px; padding-left: 12px; border-left: 1px solid var(--el-border-color); font-size: 12px; font-weight: 600; color: var(--el-color-primary); letter-spacing: 0; flex: 0 0 auto; align-items: center; }
.workspace-heading h2 { margin: 0; font-size: 20px; font-weight: 650; color: var(--el-text-color-primary); flex: 0 0 auto; line-height: 30px; }
.workspace-heading p { overflow: hidden; min-width: 0; margin: 0; font-size: 13px; color: var(--el-text-color-secondary); white-space: nowrap; text-overflow: ellipsis; flex: 1; line-height: 1.4; }
.workspace-actions { display: flex; padding-top: 0; flex: 0 0 auto; align-items: center; gap: 10px; }
.workspace-context, .workspace-filters, .workspace-data { border: 1px solid var(--workspace-border); margin-bottom: 16px; background: var(--workspace-surface); border-radius: 10px; }
.workspace-context { padding: 18px 20px; }
.workspace-filters { padding: 16px 18px 4px; }
.filter-heading { display: flex; min-height: 24px; margin-bottom: 14px; align-items: center; justify-content: space-between; }
.filter-title { font-size: 14px; font-weight: 600; color: var(--el-text-color-primary); }
.filter-hint { margin-left: 10px; font-size: 12px; color: var(--el-text-color-secondary); }
.workspace-filters :deep(.el-form-item) { margin-bottom: 14px; }
.workspace-data { overflow: hidden; }
.data-toolbar { display: flex; min-height: 54px; padding: 0 16px; border-bottom: 1px solid var(--workspace-border); align-items: center; justify-content: space-between; }
.workspace-data :deep(.el-table) { --el-table-header-bg-color: var(--el-fill-color-light); }
.workspace-data :deep(.el-table th.el-table__cell) { height: 46px; font-weight: 600; color: var(--el-text-color-regular); }
.workspace-data :deep(.el-table td.el-table__cell) { height: 58px; }
.workspace-data :deep(.table-actions) { display: flex; white-space: nowrap; align-items: center; justify-content: center; gap: 12px; }
.workspace-data :deep(.table-actions .el-button + .el-button) { margin-left: 0; }
.workspace-data :deep(.table-actions .el-dropdown) { flex: 0 0 auto; }
.workspace-data :deep(.pagination-container) { padding: 15px 16px; border-top: 1px solid var(--workspace-border); margin: 0; background: transparent; }
@media (max-width: 768px) {
  .oauth-workspace { min-height: 100%; }
  .workspace-header { display: block; }
  .workspace-heading { flex-wrap: wrap; gap: 4px 10px; }
  .workspace-heading p { overflow: visible; white-space: normal; flex-basis: 100%; }
  .workspace-actions { padding-top: 10px; }
  .workspace-filters { overflow-x: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .oauth-workspace *, .oauth-workspace *::before, .oauth-workspace *::after { scroll-behavior: auto !important; transition-duration: 0.01ms !important; }
}
</style>

<template>
  <div class="app-container oauth-workspace">
    <header class="workspace-header">
      <div class="workspace-heading">
        <h2>{{ title }}</h2>
        <span class="workspace-section">{{ section }}</span>
        <p>{{ description }}</p>
      </div>
      <div class="workspace-actions" v-if="$slots.actions">
        <slot name="actions" />
      </div>
    </header>

    <section
      class="workspace-context"
      v-if="$slots.context"
      aria-label="页面概览">
      <slot name="context" />
    </section>

    <section
      class="workspace-filters"
      v-if="$slots.filters"
      aria-label="筛选条件">
      <div class="filter-heading">
        <div>
          <span class="filter-title">筛选条件</span>
          <span class="filter-hint" v-if="filterHint">{{ filterHint }}</span>
        </div>
        <slot name="filter-extra" />
      </div>
      <slot name="filters" />
    </section>

    <section class="workspace-data">
      <div class="data-toolbar" v-if="$slots.toolbar">
        <slot name="toolbar" />
      </div>
      <slot />
    </section>
  </div>
</template>

<script>
/**
 * 组件名称：PageFrame
 * 功能说明：组件 / OAuthWorkspace / 分页框架组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} section     - Section
 * @prop {String} title       - 标题
 * @prop {String} description - 说明
 * @prop {String} filterHint  - 筛选提示
 *
 * 插槽说明：
 * @slot actions - actions区域内容
 * @slot context - context区域内容
 * @slot filter-extra - filter-extra区域内容
 * @slot filters - filters区域内容
 * @slot toolbar - toolbar区域内容
 * @slot default - 默认内容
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
    section: { type: String, default: '统一认证' },
    title: { type: String, required: true },
    description: { type: String, required: true },
    filterHint: { type: String, default: '' },
  },
}
</script>
