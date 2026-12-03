<template>
  <section
    class="app-container management-list"
    :aria-label="$routeTitle($route)"
  >
    <slot name="sidebar" />
    <div class="list-column">
      <slot name="filters" />
      <div class="list-surface">
        <header class="list-header">
          <h1 class="list-title">{{ $routeTitle($route) }}</h1>
          <slot name="actions" />
        </header>
        <slot />
      </div>
    </div>
    <slot name="dialogs" />
  </section>
</template>
<style lang="scss">
.management-list.app-container {
  display: flex;
  align-items: stretch;
  gap: 14px;
  padding: 14px 16px 16px;
  min-height: calc(100svh - 92px);
}

.management-list > .list-column {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  container-type: inline-size;
}

.list-column > .el-form--inline,
.list-surface,
.management-list.app-container > .tree-sidebar {
  background: var(--ui-glass-sheen) var(--ui-surface-raised);
  border: 1px solid var(--ui-glass-edge);
  border-radius: var(--ui-radius-panel);
  box-shadow: var(--ui-glass-shadow);
  backdrop-filter: var(--ui-glass-filter);
}

.list-column > .el-form--inline {
  background-color: var(--ui-surface);
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: center;
  gap: 10px 22px;
  padding: 12px 14px;

  > .el-form-item {
    display: flex;
    width: 100% !important;
    min-width: 0;
    margin: 0;
    align-items: center;
  }

  .el-form-item__label-wrap {
    display: contents;
  }

  .el-form-item__label {
    display: inline-flex;
    justify-content: flex-end;
    flex-shrink: 0;
    align-items: center;
    width: clamp(72px, 8cqw, 104px) !important;
    height: auto;
    line-height: 1.3;
    padding-right: 10px;
    color: var(--ui-text-muted);
    font-size: var(--ui-component-font-size);
    font-weight: 500;
  }

  .el-form-item__content {
    display: flex;
    flex: 1;
    align-items: center;
    min-width: 0;

    > :is(.el-input, .el-select, .el-date-editor, .el-cascader, .el-input-number) {
      width: 100% !important;
      min-width: 0;
    }
  }

  > .el-form-item:last-child:has(.el-button) {
    grid-column: -2 / -1;

    .el-form-item__content {
      justify-content: flex-end;
      gap: 8px;

      .el-button {
        margin: 0;
      }
    }
  }
}

.list-surface {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding: 8px;

  > .el-table {
    border-radius: 5px 5px 0 0;
  }

  > .pagination-container {
    margin-top: auto;
    padding: 12px 2px 0;

    .el-pagination {
      display: flex;
      align-items: center;
      width: 100%;
      flex-wrap: wrap;
      row-gap: 4px;
    }

    .el-pagination__total {
      margin-right: 0;
    }

    .el-pagination__sizes {
      margin-right: auto;
    }
  }
}

.list-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  min-height: var(--ui-action-height);
  margin-bottom: 8px;

  .list-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.45;
    color: var(--ui-text);
  }

  > .el-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    flex: 1 1 auto;
    gap: var(--ui-action-gap);
    margin: 0 !important;

    > .el-col {
      width: auto;
      padding: 0 !important;
    }

    > .el-col:empty {
      display: none;
    }

    .top-right-btn {
      margin-left: 0;
    }
    &::before,
    &::after {
      display: none;
    }
  }
}

@container (max-width: 830px) {
  .list-column > .el-form--inline {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (max-width: 560px) {
  .list-column > .el-form--inline {
    grid-template-columns: 1fr;
  }

  .list-header > .el-row {
    justify-content: flex-start;
  }
}

@media (max-width: 680px) {
  .management-list.app-container {
    flex-direction: column;
    gap: 8px;
    padding: 10px;

    > .tree-sidebar {
      width: 100% !important;
      max-height: 210px;
    }

    .tree-header {
      padding-right: 38px;
    }

    .collapse-button-container {
      top: 18px;
      right: 4px;
    }

    .resize-handle {
      display: none;
    }
  }
}
</style>
