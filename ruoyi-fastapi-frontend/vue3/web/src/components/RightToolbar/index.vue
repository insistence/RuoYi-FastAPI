<template>
  <div
    ref="toolbarRef"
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
          @click="refresh()"
        />
      </el-tooltip>
      <el-tooltip
        class="item"
        effect="dark"
        :content="$t('components:columnVisibility')"
        placement="top"
        v-if="Object.keys(columns).length > 0"
      >
        <el-button
          circle
          icon="Menu"
          @click="showColumn()"
          v-if="showColumnsType == 'transfer'"
        />
        <el-dropdown
          trigger="click"
          :hide-on-click="false"
          style="padding-left: 12px"
          v-if="showColumnsType == 'checkbox'"
        >
          <el-button
            circle
            icon="Menu"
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
    default: 10,
  },
  /* 列显隐状态记忆的 localStorage key（传入则启用记忆，不传则不记忆） */
  storageKey: {
    type: String,
    default: '',
  },
})

const emits = defineEmits<{ 'update:showSearch': [visible: boolean]; queryTable: [] }>()
const toolbarRef = ref<HTMLElement>()
const columnEntries = computed(() => Object.entries(props.columns))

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
  let ancestor = toolbarRef.value?.parentElement
  while (ancestor && ancestor !== document.body) {
    const form = ancestor.querySelector<HTMLElement>('.el-form')
    if (form) return animateSearch(form, props.showSearch)
    ancestor = ancestor.parentElement
  }
  emits('update:showSearch', !props.showSearch)
}
function animateSearch(el: HTMLElement, isHide: boolean) {
  const DURATION = 260
  const TRANSITION = 'max-height 0.25s ease, opacity 0.2s ease'
  const clear = () =>
    Object.assign(el.style, { transition: '', maxHeight: '', opacity: '', overflow: '' })
  Object.assign(el.style, { overflow: 'hidden', transition: '' })
  if (isHide) {
    Object.assign(el.style, {
      maxHeight: el.scrollHeight + 'px',
      opacity: '1',
      transition: TRANSITION,
    })
    requestAnimationFrame(() => Object.assign(el.style, { maxHeight: '0', opacity: '0' }))
    setTimeout(() => {
      emits('update:showSearch', false)
      clear()
    }, DURATION)
  } else {
    emits('update:showSearch', true)
    nextTick(() => {
      Object.assign(el.style, { maxHeight: '0', opacity: '0' })
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          Object.assign(el.style, {
            transition: TRANSITION,
            maxHeight: el.scrollHeight + 'px',
            opacity: '1',
          })
        })
      )
      setTimeout(clear, DURATION)
    })
  }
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
:deep(.el-transfer__button) {
  border-radius: 50%;
  display: block;
  margin-left: 0px;
}
:deep(.el-transfer__button:first-child) {
  margin-bottom: 10px;
}
:deep(.el-dropdown-menu__item) {
  line-height: 30px;
  padding: 0 17px;
}
.check-line {
  width: 90%;
  height: 1px;
  background-color: #ccc;
  margin: 3px auto;
}
</style>
