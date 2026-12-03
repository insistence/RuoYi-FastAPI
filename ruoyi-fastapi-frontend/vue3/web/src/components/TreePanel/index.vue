<template>
  <div
    class="tree-sidebar"
    :class="{
      collapsed: collapsed,
      resizing: isResizing,
      'no-initial-transition': isLoadingFromStorage,
    }"
    :style="{ width: sidebarWidth + 'px' }"
  >
    <!-- 右侧拖动条 -->
    <div
      v-if="!collapsed"
      class="resize-handle"
      @mousedown="startResize"
      @touchstart="startResize"
      :class="{ active: isResizing }"
    />
    <div class="tree-header">
      <span
        class="tree-title"
        v-show="!collapsed"
      >
        <el-icon><component :is="titleIcon" /></el-icon> {{ title }}
      </span>
      <div
        class="tree-actions"
        v-show="!collapsed"
      >
        <el-tooltip
          :content="isExpandedAll ? $t('components:collapseAll') : $t('components:expandAll')"
          placement="right"
        >
          <button
            class="tree-action-icon"
            type="button"
            :aria-label="isExpandedAll ? $t('components:collapseAll') : $t('components:expandAll')"
            @click="toggleExpandAll"
          >
            <el-icon><ArrowUp v-if="isExpandedAll" /><ArrowDown v-else /></el-icon>
          </button>
        </el-tooltip>
        <el-tooltip
          :content="$t('layout:tags.refresh')"
          placement="right"
        >
          <button
            class="tree-action-icon"
            type="button"
            :aria-label="$t('layout:tags.refresh')"
            @click="handleRefresh"
          >
            <el-icon><Refresh /></el-icon>
          </button>
        </el-tooltip>
        <slot name="actions"></slot>
      </div>
    </div>

    <!-- 侧边栏展开/收起按钮 -->
    <div class="collapse-button-container">
      <el-tooltip
        :content="collapsed ? $t('components:expand') : $t('components:collapse')"
        placement="right"
      >
        <button
          class="collapse-button"
          type="button"
          :aria-expanded="!collapsed"
          :aria-label="collapsed ? $t('components:expand') : $t('components:collapse')"
          @click="toggleCollapsed"
        >
          <el-icon><DArrowRight v-if="collapsed" /><DArrowLeft v-else /></el-icon>
        </button>
      </el-tooltip>
    </div>

    <div
      class="tree-search"
      v-show="!collapsed"
      v-if="showSearch"
    >
      <el-input
        v-model="searchKeyword"
        :placeholder="searchPlaceholder"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <div
      class="tree-wrap"
      v-show="!collapsed"
    >
      <el-tree
        ref="treeRef"
        :data="treeData"
        :props="treeProps"
        :expand-on-click-node="expandOnClickNode"
        :filter-node-method="filterNodeMethod"
        :default-expand-all="defaultExpandAll"
        :default-expanded-keys="defaultExpandedKeys"
        :node-key="nodeKey"
        :check-strictly="checkStrictly"
        :show-checkbox="showCheckbox"
        @node-click="onNodeClick"
        @check="onCheck"
        @node-expand="onNodeExpand"
        @node-collapse="onNodeCollapse"
      >
        <template #default="{ node, data }">
          <slot
            name="node"
            :node="node"
            :data="data"
          >
            <span class="tree-node">
              <el-icon class="node-icon">
                <Folder v-if="data.children && data.children.length" />
                <Document v-else />
              </el-icon>
              <span
                class="node-label"
                :title="node.label"
                >{{ node.label }}</span
              >
            </span>
          </slot>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script lang="ts" setup generic="TreeItem extends object">
import type { Component, ComponentInternalInstance, PropType } from 'vue'
import type {
  CheckedInfo,
  TreeInstance,
  TreeKey,
  TreeNodeData,
  TreeOptionProps,
} from 'element-plus'
import { t } from '@/i18n/adapter'
type TreeNode = TreeInstance['root']
type NodeInstance = ComponentInternalInstance | null

const props = defineProps({
  // 树形数据
  treeData: {
    type: Array as PropType<TreeItem[]>,
    default: () => [],
  },
  // 标题
  title: {
    type: String,
    default: () => t('components:treeStructure'),
  },
  // 标题图标
  titleIcon: {
    type: [String, Object] as PropType<string | Component>,
    default: 'OfficeBuilding',
  },
  // 是否显示搜索框
  showSearch: {
    type: Boolean,
    default: true,
  },
  // 搜索框占位符
  searchPlaceholder: {
    type: String,
    default: '',
  },
  // 是否默认收起侧边栏
  defaultCollapsed: {
    type: Boolean,
    default: false,
  },
  // 树配置项
  treeProps: {
    type: Object as PropType<TreeOptionProps>,
    default: () => ({
      children: 'children',
      label: 'label',
    }),
  },
  // 节点唯一标识字段
  nodeKey: {
    type: String,
    default: 'id',
  },
  // 是否在点击节点时展开或收起
  expandOnClickNode: {
    type: Boolean,
    default: false,
  },
  // 是否显示复选框
  showCheckbox: {
    type: Boolean,
    default: false,
  },
  // 是否严格的遵循父子不互相关联
  checkStrictly: {
    type: Boolean,
    default: false,
  },
  // 是否默认展开所有节点
  defaultExpandAll: {
    type: Boolean,
    default: false,
  },
  // 默认展开的节点的key数组
  defaultExpandedKeys: {
    type: Array as PropType<TreeKey[]>,
    default: () => [],
  },
  // 默认宽度
  defaultWidth: {
    type: Number,
    default: 220,
  },
  // 收起时的宽度
  collapsedWidth: {
    type: Number,
    default: 20,
  },
  // 最小宽度
  minWidth: {
    type: Number,
    default: 180,
  },
  // 最大宽度
  maxWidth: {
    type: Number,
    default: 400,
  },
  // 本地存储的宽度key
  storageKey: {
    type: String,
    default: 'tree-sidebar-width',
  },
  // 是否启用本地存储宽度
  enableStorage: {
    type: Boolean,
    default: true,
  },
  // 自定义过滤方法
  filterMethod: {
    type: Function as PropType<(value: string, data: TreeItem) => boolean>,
    default: null,
  },
})

const emit = defineEmits<{
  'collapsed-change': [collapsed: boolean]
  'expanded-all-change': [expanded: boolean]
  refresh: []
  'node-click': [data: TreeItem, node: TreeNode, instance: NodeInstance, event: MouseEvent]
  check: [data: TreeItem, checked: CheckedInfo]
  'node-expand': [data: TreeItem, node: TreeNode, instance: NodeInstance]
  'node-collapse': [data: TreeItem, node: TreeNode, instance: NodeInstance]
  search: [keyword: string]
}>()

const treeRef = ref<TreeInstance>()

// 响应式数据
const searchKeyword = ref('')
const collapsed = ref(props.defaultCollapsed)
const sidebarWidth = ref(props.defaultCollapsed ? props.collapsedWidth : props.defaultWidth)
const isResizing = ref(false)
const startX = ref(0)
const startWidth = ref(0)
const rafId = ref<number | null>(null)
const isLoadingFromStorage = ref(false)
const expandedAll = ref(props.defaultExpandAll)

// 计算属性
const isExpandedAll = computed({
  get: () => expandedAll.value,
  set: (val) => {
    expandedAll.value = val
  },
})

// 节点过滤方法
const filterNodeMethod = (value: string, data: TreeNodeData) => {
  if (props.filterMethod) {
    return props.filterMethod(value, data as TreeItem)
  }
  if (!value) return true
  return typeof data.label === 'string' && data.label.includes(value)
}

// 监听折叠状态
watch(collapsed, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    handleCollapseChange(newVal)
    emit('collapsed-change', newVal)
  }
})

// 监听内部展开状态变化，触发实际树的展开/收起
watch(expandedAll, (newVal) => {
  nextTick(() => {
    if (newVal) {
      expandAllNodes()
    } else {
      collapseAllNodes()
    }
  })
  emit('expanded-all-change', newVal)
})

// 监听搜索关键词
watch(searchKeyword, (val) => {
  if (treeRef.value) {
    treeRef.value.filter(val)
    emit('search', val)
  }
})

// 清理定时器和动画帧
const cleanup = () => {
  if (rafId.value) {
    cancelAnimationFrame(rafId.value)
    rafId.value = null
  }
}

// 处理收起/展开状态变化
const handleCollapseChange = (isCollapsed: boolean) => {
  if (isCollapsed) {
    saveWidthToStorage()
    sidebarWidth.value = props.collapsedWidth
  } else {
    const savedWidth = getSavedWidth()
    sidebarWidth.value = savedWidth !== null ? savedWidth : props.defaultWidth
  }
}

// 获取保存的宽度
const getSavedWidth = () => {
  if (!props.enableStorage) {
    return null
  }
  try {
    const savedWidth = localStorage.getItem(props.storageKey)
    if (savedWidth) {
      const width = parseInt(savedWidth, 10)
      if (!isNaN(width) && width >= props.minWidth && width <= props.maxWidth) {
        return width
      }
    }
  } catch (error) {
    console.warn(`Failed to load sidebar width from storage with key ${props.storageKey}:`, error)
  }
  return null
}

// 保存宽度到本地存储
const saveWidthToStorage = () => {
  if (collapsed.value || !props.enableStorage) return
  try {
    localStorage.setItem(props.storageKey, sidebarWidth.value.toString())
  } catch (error) {
    console.warn(`Failed to save sidebar width to storage with key ${props.storageKey}:`, error)
  }
}

// 切换侧边栏收起/展开状态
const toggleCollapsed = () => {
  collapsed.value = !collapsed.value
}

// 切换展开/折叠所有节点
const toggleExpandAll = () => {
  expandedAll.value = !expandedAll.value
}

// 展开所有节点
const expandAllNodes = () => {
  if (!treeRef.value) return
  const allNodes = getAllNodes(treeRef.value.root)
  allNodes.forEach((node) => {
    if (node.expanded !== undefined && !node.expanded) {
      node.expanded = true
    }
  })
}

// 获取所有节点
const getAllNodes = (rootNode: TreeNode) => {
  const nodes: TreeNode[] = []
  const traverse = (node: TreeNode) => {
    if (!node) return
    nodes.push(node)
    if (node.childNodes && node.childNodes.length) {
      node.childNodes.forEach((child) => traverse(child))
    }
  }
  traverse(rootNode)
  return nodes
}

// 收起所有节点
const collapseAllNodes = () => {
  if (!treeRef.value) return
  const allNodes = getAllNodes(treeRef.value.root)
  allNodes.forEach((node) => {
    if (node.expanded !== undefined && node.expanded) {
      node.expanded = false
    }
  })
}

// 处理刷新操作
const handleRefresh = () => {
  emit('refresh')
}

// 节点点击事件
const onNodeClick = (
  data: TreeNodeData,
  node: TreeNode,
  instance: NodeInstance,
  event: MouseEvent
) => {
  emit('node-click', data as TreeItem, node, instance, event)
}

// 复选框选中事件
const onCheck = (data: TreeNodeData, checkedInfo: CheckedInfo) => {
  emit('check', data as TreeItem, checkedInfo)
}

// 节点展开事件
const onNodeExpand = (data: TreeNodeData, node: TreeNode, instance: NodeInstance) => {
  emit('node-expand', data as TreeItem, node, instance)
}

// 节点折叠事件
const onNodeCollapse = (data: TreeNodeData, node: TreeNode, instance: NodeInstance) => {
  emit('node-collapse', data as TreeItem, node, instance)
}

const setCurrentKey = (key: TreeKey | null) => {
  if (treeRef.value) {
    treeRef.value.setCurrentKey(key)
  }
}

const getCurrentNode = () => {
  if (treeRef.value) {
    return treeRef.value.getCurrentNode()
  }
  return null
}

const getCurrentKey = () => {
  if (treeRef.value) {
    return treeRef.value.getCurrentKey()
  }
  return null
}

const setCheckedKeys = (keys: TreeKey[]) => {
  if (treeRef.value && props.showCheckbox) {
    treeRef.value.setCheckedKeys(keys)
  }
}

const getCheckedKeys = () => {
  if (treeRef.value && props.showCheckbox) {
    return treeRef.value.getCheckedKeys()
  }
  return []
}

const getCheckedNodes = () => {
  if (treeRef.value && props.showCheckbox) {
    return treeRef.value.getCheckedNodes()
  }
  return []
}

const clearSearch = () => {
  searchKeyword.value = ''
  if (treeRef.value) {
    treeRef.value.filter('')
  }
}

const filter = (value: string) => {
  searchKeyword.value = value
}

const startResize = (e: MouseEvent | TouchEvent) => {
  e.preventDefault()
  e.stopPropagation()
  isResizing.value = true
  startX.value =
    e.type === 'mousedown' && 'clientX' in e
      ? e.clientX
      : 'touches' in e
        ? (e.touches[0]?.clientX ?? 0)
        : 0
  startWidth.value = sidebarWidth.value

  if (e.type === 'mousedown') {
    document.addEventListener('mousemove', handleResizeMove)
    document.addEventListener('mouseup', stopResize)
  } else {
    document.addEventListener('touchmove', handleResizeMove, { passive: false })
    document.addEventListener('touchend', stopResize)
  }
  disableUserSelect()
}

const handleResizeMove = (e: MouseEvent | TouchEvent) => {
  if (!isResizing.value) return
  if (rafId.value) {
    cancelAnimationFrame(rafId.value)
  }
  rafId.value = requestAnimationFrame(() => {
    e.preventDefault()
    e.stopPropagation()
    const clientX = 'clientX' in e ? e.clientX : (e.touches[0]?.clientX ?? startX.value)
    const deltaX = clientX - startX.value
    const newWidth = startWidth.value + deltaX
    const clampedWidth = Math.max(props.minWidth, Math.min(props.maxWidth, newWidth))
    if (Math.abs(clampedWidth - sidebarWidth.value) >= 1) {
      sidebarWidth.value = clampedWidth
    }
  })
}

const stopResize = () => {
  if (!isResizing.value) return
  isResizing.value = false
  if (rafId.value) {
    cancelAnimationFrame(rafId.value)
    rafId.value = null
  }
  startX.value = 0
  startWidth.value = 0
  document.removeEventListener('mousemove', handleResizeMove)
  document.removeEventListener('mouseup', stopResize)
  document.removeEventListener('touchmove', handleResizeMove)
  document.removeEventListener('touchend', stopResize)
  enableUserSelect()
  saveWidthToStorage()
}

const disableUserSelect = () => {
  document.body.style.userSelect = 'none'
  document.body.style.webkitUserSelect = 'none'
}

const enableUserSelect = () => {
  document.body.style.userSelect = ''
  document.body.style.webkitUserSelect = ''
}

const resetWidth = () => {
  sidebarWidth.value = props.defaultWidth
  saveWidthToStorage()
}

const getCurrentWidth = () => {
  return sidebarWidth.value
}

const setWidth = (width: number) => {
  if (typeof width === 'number' && width >= props.minWidth && width <= props.maxWidth) {
    sidebarWidth.value = width
    if (!collapsed.value) {
      saveWidthToStorage()
    }
  }
}

defineExpose({
  setCurrentKey,
  getCurrentNode,
  getCurrentKey,
  setCheckedKeys,
  getCheckedKeys,
  getCheckedNodes,
  clearSearch,
  filter,
  resetWidth,
  getCurrentWidth,
  setWidth,
  expandAllNodes,
  collapseAllNodes,
  toggleCollapsed,
  treeRef,
})

onMounted(() => {
  isLoadingFromStorage.value = true
  if (!collapsed.value && props.enableStorage) {
    const savedWidth = getSavedWidth()
    if (savedWidth !== null) {
      sidebarWidth.value = savedWidth
    }
  }
  nextTick(() => {
    isLoadingFromStorage.value = false
  })
  if (expandedAll.value) {
    nextTick(() => {
      expandAllNodes()
    })
  }
})

onBeforeUnmount(() => {
  stopResize()
  cleanup()
})
</script>

<style lang="scss" scoped>
.tree-sidebar {
  flex-shrink: 0;
  width: 220px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  transition: width 0.25s ease;

  &.collapsed {
    width: 42px;
  }

  &.resizing {
    transition: none;
    will-change: width;

    * {
      pointer-events: none !important;
    }
  }

  &.no-initial-transition {
    transition: none;
  }
}

.resize-handle {
  position: absolute;
  top: 0;
  right: 0;
  width: 6px;
  height: 100%;
  cursor: col-resize;
  z-index: 20;
  background: transparent;
  transition: background 0.2s;

  &:hover {
    background: var(--el-color-primary-light-8);
  }

  &.active {
    background: var(--el-color-primary-light-5);
  }
}

.collapse-button-container {
  position: absolute;
  right: 0;
  top: 50%;
  z-index: 2;
  transform: translateY(-50%);
}

.collapse-button,
.tree-action-icon {
  display: grid;
  place-items: center;
  width: calc(var(--ui-control-height) / 2 + 8px);
  height: calc(var(--ui-control-height) / 2 + 10px);
  padding: 0;
  border: 0;
  border-radius: 4px;
  font-size: var(--ui-control-font-size);
  color: var(--el-text-color-secondary);
  background: transparent;
  cursor: pointer;

  &:hover {
    color: var(--el-color-primary);
    background: var(--el-fill-color-light);
  }
}

.collapse-button {
  width: calc(var(--ui-control-height) / 2 + 2px);
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-light);
}

.tree-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px 0 12px;
  height: calc(var(--ui-control-height) + 4px);
  flex-shrink: 0;

  .tree-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    white-space: nowrap;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 5px;

    .el-icon {
      color: var(--el-text-color-secondary);
      font-size: 14px;
    }
  }

  .tree-actions {
    display: flex;
    align-items: center;
    gap: 1px;
    flex-shrink: 0;
  }
}

.tree-search {
  padding: 6px 12px 4px;
  flex-shrink: 0;
}

.tree-wrap {
  flex: 1;
  overflow-y: auto;
  padding: 4px 8px 12px;

  .tree-sidebar.resizing & {
    overflow: hidden;
  }

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--el-border-color);
    border-radius: 4px;

    &:hover {
      background: var(--el-text-color-placeholder);
    }
  }

  :deep(.el-tree-node__content) {
    height: calc(var(--el-tree-node-content-height) + 4px);
    border-radius: 4px;
    margin-bottom: 1px;

    &:hover {
      background: var(--el-fill-color-lighter);
    }
  }

  :deep(.el-tree-node.is-current > .el-tree-node__content) {
    background: var(--el-color-primary-light-9);
    color: var(--el-color-primary);
    font-weight: 600;

    .node-icon {
      color: var(--el-color-primary) !important;
    }
  }
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: max(12px, calc(var(--ui-control-font-size) - 1px));
  overflow: hidden;

  .node-icon {
    font-size: var(--ui-control-font-size);
    color: var(--el-text-color-secondary);
    flex-shrink: 0;
  }

  .node-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
