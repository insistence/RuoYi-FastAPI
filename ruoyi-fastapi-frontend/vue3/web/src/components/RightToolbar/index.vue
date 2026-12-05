<template>
  <div
    class="top-right-btn"
    :style="style"
  >
    <el-row>
      <el-tooltip
        class="item"
        effect="dark"
        :content="showSearch ? $t('components:hideSearch') : $t('components:showSearch')"
        placement="top"
        v-if="search"
      >
        <el-button
          circle
          icon="Search"
          :type="showSearch ? 'primary' : undefined"
          :aria-label="showSearch ? $t('components:hideSearch') : $t('components:showSearch')"
          :aria-pressed="showSearch"
          @click="toggleSearch()"
        />
      </el-tooltip>
      <el-tooltip
        class="item"
        effect="dark"
        :content="$t('layout:tags.refresh')"
        placement="top"
      >
        <el-button
          circle
          icon="Refresh"
          :aria-label="$t('layout:tags.refresh')"
          @click="refresh()"
        />
      </el-tooltip>
      <el-tooltip
        class="item"
        effect="dark"
        :content="$t('components:columnVisibility')"
        placement="top"
        strategy="fixed"
        :disabled="columnMenuOpen"
        v-if="Object.keys(columns).length > 0"
      >
        <el-button
          circle
          icon="Setting"
          :aria-label="$t('components:columnVisibility')"
          @click="showColumn()"
          v-if="showColumnsType == 'transfer'"
        />
        <el-dropdown
          ref="columnMenu"
          trigger="click"
          placement="bottom-end"
          :popper-options="columnMenuOptions"
          :max-height="columnMenuHeight"
          :hide-on-click="false"
          @visible-change="columnMenuOpen = $event"
          v-if="showColumnsType == 'checkbox'"
        >
          <el-button
            circle
            icon="Setting"
            :aria-label="$t('components:columnVisibility')"
          />
          <template #dropdown>
            <el-dropdown-menu>
              <!-- 全选/反选 按钮 -->
              <el-dropdown-item>
                <el-checkbox
                  :indeterminate="isIndeterminate"
                  :model-value="isChecked"
                  @change="toggleCheckAll"
                >
                  {{ $t('components:columns') }}</el-checkbox
                >
              </el-dropdown-item>
              <div class="check-line"></div>
              <template
                v-for="[key, item] in columnEntries"
                :key="key"
              >
                <el-dropdown-item>
                  <el-checkbox
                    :model-value="item.visible"
                    @update:model-value="item.visible = $event === true"
                    @change="saveStorage"
                    :label="item.label"
                  />
                </el-dropdown-item>
              </template>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-tooltip>
    </el-row>
    <el-dialog
      :title="title"
      v-model="open"
      append-to-body
    >
      <el-transfer
        :titles="[$t('components:show'), $t('components:hide')]"
        v-model="value"
        :data="transferData"
        @change="dataChange"
      ></el-transfer>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { useEventListener } from '@vueuse/core'
import type { DropdownInstance, PopperCoreConfigProps } from 'element-plus'
import type { CSSProperties, PropType } from 'vue'
import { t } from '@/i18n/adapter'
import cache from '@/plugins/cache'

type Column = { label: string; visible: boolean; key?: string | number }

const props = defineProps({
  /* 是否显示检索条件 */
  showSearch: {
    type: Boolean,
    default: true,
  },
  /* 显隐列信息（数组格式、对象格式） */
  columns: {
    type: [Array, Object] as PropType<Column[] | Record<string, Column>>,
    default: () => ({}),
  },
  /* 是否显示检索图标 */
  search: {
    type: Boolean,
    default: true,
  },
  /* 显隐列类型（transfer穿梭框、checkbox复选框） */
  showColumnsType: {
    type: String,
    default: 'checkbox',
  },
  /* 右外边距 */
  gutter: {
    type: Number,
    default: 0,
  },
  /* 列显隐状态记忆的 localStorage key（传入则启用记忆，不传则不记忆） */
  storageKey: {
    type: String,
    default: '',
  },
})

const emits = defineEmits<{ 'update:showSearch': [visible: boolean]; queryTable: [] }>()
const columnEntries = computed(() => Object.entries(props.columns))
const columnMenu = ref<DropdownInstance>()
const columnMenuOpen = ref(false)
const columnMenuHeight = ref<number>()
useEventListener(
  () => (columnMenuOpen.value ? window : null),
  'resize',
  () => columnMenu.value?.handleClose()
)
const columnMenuOptions: PopperCoreConfigProps['popperOptions'] = {
  strategy: 'fixed',
  modifiers: [
    { name: 'flip', options: { fallbackPlacements: ['top-end'] } },
    { name: 'preventOverflow', options: { padding: 8 } },
    {
      name: 'sizeColumnMenu',
      enabled: true,
      phase: 'beforeWrite',
      fn({ state }) {
        const { top, bottom } = state.elements.reference.getBoundingClientRect()
        const viewportHeight = document.documentElement.clientHeight
        const available = Math.min(viewportHeight, Math.max(top, viewportHeight - bottom))
        // 给弹层箭头和视口边缘留出空间，较长的列清单在菜单内滚动。
        columnMenuHeight.value = Math.max(0, Math.floor(available) - 24)
      },
    },
  ],
}

// 显隐数据
const value = ref<(number | string)[]>([])
// 弹出层标题
const title = ref(t('components:showHide'))
// 是否显示弹出层
const open = ref(false)

const style = computed(() => {
  const ret: CSSProperties = {}
  if (props.gutter) {
    ret.marginRight = `${props.gutter / 2}px`
  }
  return ret
})

// 是否全选/半选 状态
const isChecked = computed(() => columnEntries.value.every(([, column]) => column.visible))
const isIndeterminate = computed(
  () => columnEntries.value.some(([, column]) => column.visible) && !isChecked.value
)
const transferData = computed(() =>
  columnEntries.value.map(([, column], index) => ({ key: index, label: column.label }))
)

// 搜索
function toggleSearch() {
  emits('update:showSearch', !props.showSearch)
}

// 刷新
function refresh() {
  emits('queryTable')
}

// 右侧列表元素变化
function dataChange(data: (string | number)[]) {
  columnEntries.value.forEach(([, column], index) => {
    column.visible = !data.includes(index)
  })
  saveStorage()
}

// 打开显隐列dialog
function showColumn() {
  open.value = true
}

if (props.storageKey) {
  try {
    const saved: unknown = cache.local.getJSON(props.storageKey)
    if (saved && typeof saved === 'object') {
      for (const [key, column] of columnEntries.value) {
        const visible = (saved as Record<string, unknown>)[key]
        if (typeof visible === 'boolean') column.visible = visible
      }
    }
  } catch {
    // 忽略无效或不可用的本地设置。
  }
}
if (props.showColumnsType === 'transfer') {
  columnEntries.value.forEach(([, column], index) => {
    if (!column.visible) value.value.push(index)
  })
}

// 切换全选/反选
function toggleCheckAll() {
  const newValue = !isChecked.value
  for (const [, column] of columnEntries.value) column.visible = newValue
  saveStorage()
}

// 将当前列显隐状态持久化到 localStorage
function saveStorage() {
  if (!props.storageKey) return
  try {
    const state = Object.fromEntries(
      columnEntries.value.map(([key, column]) => [key, column.visible])
    )
    cache.local.setJSON(props.storageKey, state)
  } catch {
    // 列显隐操作在本地存储不可用时仍然可用。
  }
}
</script>

<style lang="scss" scoped>
.top-right-btn > .el-row {
  align-items: center;
  gap: var(--ui-action-gap);

  :deep(.el-button.is-circle) {
    margin: 0;
    width: var(--ui-action-tool-size);
    height: var(--ui-action-tool-size);
    font-size: var(--ui-action-row-size);
    padding: 0;
    border-radius: 50%;
  }
}
:deep(.el-transfer__button) {
  border-radius: 50%;
  display: block;
  margin-left: 0px;
}
:deep(.el-transfer__button:first-child) {
  margin-bottom: 10px;
}
.check-line {
  width: 90%;
  height: 1px;
  background-color: var(--el-border-color-light);
  margin: 3px auto;
}
</style>
