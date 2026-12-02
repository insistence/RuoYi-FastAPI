<template>
  <div class="app-container oauth-workspace">
    <header class="workspace-header">
      <div class="workspace-heading">
        <h1>{{ title }}</h1>
        <span class="workspace-section">{{ section || $t('layout:routes.authLogin') }}</span>
        <p>{{ description }}</p>
      </div>
      <div
        v-if="$slots.actions || $scopedSlots.actions"
        class="workspace-actions"
      >
        <slot name="actions" />
      </div>
    </header>

    <section
      v-if="$slots.context || $scopedSlots.context"
      class="workspace-context"
      :aria-label="$t('oauth:workspace.pageOverview')"
    >
      <slot name="context" />
    </section>

    <section
      v-if="$slots.filters || $scopedSlots.filters"
      class="workspace-filters"
      :aria-label="$t('oauth:workspace.filters')"
    >
      <div class="filter-heading">
        <div>
          <span class="filter-title">{{ $t('oauth:workspace.filters') }}</span>
          <span
            v-if="filterHint"
            class="filter-hint"
            >{{ filterHint }}</span
          >
        </div>
        <slot name="filter-extra" />
      </div>
      <slot name="filters" />
    </section>

    <section class="workspace-data">
      <div
        v-if="$slots.toolbar || $scopedSlots.toolbar"
        class="data-toolbar"
      >
        <slot name="toolbar" />
      </div>
      <slot />
    </section>
  </div>
</template>

<script lang="ts" setup>
import { t } from '@/i18n/adapter'

defineProps({
  section: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  filterHint: { type: String, default: '' },
})
</script>

<style scoped>
.oauth-workspace {
  min-height: calc(100vh - 84px);
  padding: var(--workspace-inset, clamp(12px, 1.5vw, 24px));
  background: transparent;
}

.workspace-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 20px;
}

.workspace-heading {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  min-width: 0;
}

.workspace-section {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  height: 18px;
  padding-left: 12px;
  color: var(--ui-accent);
  border-left: 1px solid var(--ui-divider);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0;
}

.workspace-heading h1 {
  flex: 0 0 auto;
  margin: 0;
  color: var(--ui-text);
  font-size: clamp(20px, 1.5vw, 24px);
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.3;
}

.workspace-heading p {
  flex-basis: 100%;
  min-width: 0;
  margin: 0;
  color: var(--ui-text-muted);
  font-size: 13px;
  line-height: 1.6;
}

.workspace-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  padding-top: 0;

  :deep(.el-button + .el-button) {
    margin-left: 0;
  }
}

.workspace-context,
.workspace-filters,
.workspace-data {
  margin-bottom: 16px;
  background: var(--ui-glass-sheen) var(--ui-surface);
  border: 1px solid var(--ui-glass-edge);
  border-radius: var(--ui-radius-panel);
  box-shadow: var(--ui-glass-shadow);
  -webkit-backdrop-filter: var(--ui-glass-filter);
  backdrop-filter: var(--ui-glass-filter);
}

.workspace-context {
  padding: 18px 20px;
}

.workspace-filters {
  padding: 16px 18px 4px;
}

.filter-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 24px;
  margin-bottom: 14px;
}

.filter-title {
  color: var(--ui-text);
  font-size: 14px;
  font-weight: 600;
}

.filter-hint {
  margin-left: 10px;
  color: var(--ui-text-muted);
  font-size: 12px;
}

.workspace-filters :deep(.el-form-item) {
  margin-bottom: 14px;
}

.workspace-data {
  background-color: var(--ui-surface-raised);
  overflow: hidden;
}

.data-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 0 16px;
  border-bottom: 1px solid var(--ui-divider);
}

.workspace-data :deep(.el-table) {
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: var(--ui-table-head);
  --el-table-row-hover-bg-color: var(--ui-control-hover);
}

.workspace-data
  :deep(
    .el-table__body-wrapper tr td:is(.el-table-fixed-column--left, .el-table-fixed-column--right)
  ) {
  background-color: var(--ui-solid);
}

.workspace-data :deep(.el-table__body-wrapper tr.hover-row > td.el-table__cell) {
  background-color: var(--ui-control-hover);
}

.workspace-data :deep(.el-table th.el-table__cell) {
  height: 40px;
  color: var(--ui-text);
  font-weight: 600;
}

.workspace-data :deep(.el-table td.el-table__cell) {
  height: 46px;
}

.workspace-data :deep(.table-actions) {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
}

.workspace-data :deep(.table-actions .el-button + .el-button) {
  margin-left: 0;
}

.workspace-data :deep(.table-actions .el-dropdown) {
  flex: 0 0 auto;
}

.workspace-data :deep(.pagination-container) {
  margin: 0;
  padding: 15px 16px;
  background: transparent;
  border-top: 1px solid var(--ui-divider);
}

@media (max-width: 768px) {
  .oauth-workspace {
    min-height: 100%;
  }

  .workspace-header {
    display: block;
  }

  .workspace-heading {
    flex-wrap: wrap;
    gap: 4px 10px;
  }

  .workspace-heading p {
    flex-basis: 100%;
    overflow: visible;
    white-space: normal;
  }

  .workspace-actions {
    padding-top: 10px;
  }

  .workspace-filters {
    overflow-x: auto;
  }

  .workspace-actions :deep(.el-button),
  .workspace-filters :deep(.el-button) {
    min-height: 32px;
    padding-block: 8px;
  }
  .workspace-filters :deep(.el-form-item__content),
  .workspace-filters :deep(.el-form-item__label),
  .workspace-filters :deep(.el-input__inner),
  .workspace-filters :deep(.el-input__icon) {
    line-height: 32px;
  }
  .workspace-filters :deep(.el-input__inner) {
    height: 32px;
  }
  .workspace-data :deep(.el-table__cell) {
    padding-block: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .oauth-workspace *,
  .oauth-workspace *::before,
  .oauth-workspace *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
