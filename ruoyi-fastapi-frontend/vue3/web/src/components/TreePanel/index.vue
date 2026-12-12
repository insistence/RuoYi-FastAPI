<style lang="scss" scoped>
.tree-sidebar { position: relative; display: flex; overflow: hidden; width: 220px; border-right: 1px solid #e8eaed; background: #fff; flex-shrink: 0; flex-direction: column; transition: width 0.25s ease; }
.tree-sidebar.collapsed { width: 42px; }
.tree-sidebar.resizing { transition: none; will-change: width; }
.tree-sidebar.resizing * { pointer-events: none !important; }
.tree-sidebar.no-initial-transition { transition: none; }
.resize-handle { position: absolute; right: 0; top: 0; z-index: 20; width: 6px; height: 100%; background: transparent; cursor: col-resize; transition: background 0.2s; }
.resize-handle:hover { background: rgba(64, 158, 255, 0.3); }
.resize-handle.active { background: rgba(64, 158, 255, 0.5); }
.collapse-button-container { position: absolute; display: flex; right: 0; top: 50%; z-index: 100; width: 15px; height: 20px; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); border-radius: 0 4px 4px 0; transform: translateY(-50%); align-items: center; justify-content: center; transition: all 0.2s ease; }
.tree-sidebar.collapsed .collapse-button-container { right: 0; background: #f7f8fa; border-radius: 0 4px 4px 0; }
.tree-sidebar.resizing .collapse-button-container { pointer-events: none; }
.collapse-button { padding: 4px; font-size: 20px; color: #909399; border-radius: 4px; cursor: pointer; transition: all 0.2s; }
.collapse-button:hover { background: #ecf5ff; color: #409eff; }
.tree-header { display: flex; height: 40px; padding: 0 10px; border-bottom: 1px solid #e8eaed; background: #f7f8fa; align-items: center; justify-content: space-between; flex-shrink: 0; }
.tree-header .tree-title { display: flex; overflow: hidden; font-size: 13px; font-weight: 600; color: #303133; white-space: nowrap; align-items: center; gap: 5px; }
.tree-header .tree-title .el-icon { font-size: 16px; color: #409eff; }
.tree-header .tree-actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.tree-action-icon { padding: 4px; font-size: 20px; color: #909399; border-radius: 4px; cursor: pointer; transition: all 0.2s; }
.tree-action-icon:hover { background: #ecf5ff; color: #409eff; }
.tree-search { padding: 10px 10px 4px; flex-shrink: 0; }
.tree-wrap { overflow-y: auto; padding: 6px 6px 12px; flex: 1; }
.tree-sidebar.resizing .tree-wrap { overflow: hidden; }
.tree-wrap::-webkit-scrollbar { width: 4px; }
.tree-wrap::-webkit-scrollbar-thumb { background: #dcdfe6; border-radius: 4px; }
.tree-wrap::-webkit-scrollbar-thumb:hover { background: #c0c4cc; }
.tree-wrap :deep(.el-tree-node__content) { height: 32px; margin-bottom: 1px; border-radius: 4px; }
.tree-wrap :deep(.el-tree-node__content):hover { background: #f0f7ff; }
.tree-wrap :deep(.el-tree-node.is-current > .el-tree-node__content) { background: #e6f0fd; font-weight: 600; color: #409eff; }
.tree-wrap :deep(.el-tree-node.is-current > .el-tree-node__content) .node-icon { color: #409eff !important; }
.tree-node { display: flex; overflow: hidden; font-size: 13px; align-items: center; gap: 5px; }
.tree-node .node-icon { font-size: 14px; color: #f5a623; flex-shrink: 0; }
.tree-node .node-label { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
</style>

<template>
  <div
    class="tree-sidebar"
    :class="treeSidebarClass"
    :style="treeSidebarStyle">
    <!-- 右侧拖动条 -->
    <div
      class="resize-handle"
      :class="resizeHandleClass"
      v-if="!collapsed"
      @mousedown="startResize"
      @touchstart="startResize" />
    <div class="tree-header">
      <span class="tree-title" v-show="!collapsed">
        <el-icon><component :is="titleIcon" /></el-icon> {{ title }}
      </span>
      <div class="tree-actions" v-show="!collapsed">
        <el-tooltip :content="isExpandedAll ? '收起全部' : '展开全部'" placement="right">
          <el-icon class="tree-action-icon" @click="toggleExpandAll">
            <arrow-down v-if="isExpandedAll" />
            <arrow-up v-else />
          </el-icon>
        </el-tooltip>
        <el-tooltip content="刷新" placement="right">
          <el-icon class="tree-action-icon" @click="handleRefresh"><refresh /></el-icon>
        </el-tooltip>
        <slot name="actions"></slot>
      </div>
    </div>

    <!-- 侧边栏展开/收起按钮 -->
    <div class="collapse-button-container">
      <el-tooltip :content="collapsed ? '展开' : '收起'" placement="right">
        <el-icon class="collapse-button" @click="toggleCollapsed">
          <d-arrow-right v-if="collapsed" />
          <d-arrow-left v-else />
        </el-icon>
      </el-tooltip>
    </div>

    <div
      class="tree-search"
      v-if="showSearch"
      v-show="!collapsed">
      <el-input
        v-model="searchKeyword"
        :placeholder="searchPlaceholder"
        clearable>
        <template #prefix>
          <el-icon><search /></el-icon>
        </template>
      </el-input>
    </div>

    <div class="tree-wrap" v-show="!collapsed">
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
        @node-collapse="onNodeCollapse">
        <template #default="{ node, data }">
          <slot
            name="node"
            :node="node"
            :data="data">
            <span class="tree-node">
              <el-icon class="node-icon">
                <folder v-if="getDataVisible(data)" />
                <document v-else />
              </el-icon>
              <span class="node-label" :title="node.label">{{ node.label }}</span>
            </span>
          </slot>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：提供树形导航、筛选、展开折叠与侧边栏宽度调整
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array}         treeData            - 树形数据
 * @prop {String}        title               - 标题
 * @prop {String|Object} titleIcon           - 标题图标
 * @prop {Boolean}       showSearch          - 是否显示搜索框
 * @prop {String}        searchPlaceholder   - 搜索框占位符
 * @prop {Boolean}       defaultCollapsed    - 是否默认收起侧边栏
 * @prop {Object}        treeProps           - 树配置项
 * @prop {String}        nodeKey             - 节点唯一标识字段
 * @prop {Boolean}       expandOnClickNode   - 是否在点击节点时展开或收起
 * @prop {Boolean}       showCheckbox        - 是否显示复选框
 * @prop {Boolean}       checkStrictly       - 是否严格的遵循父子不互相关联
 * @prop {Boolean}       defaultExpandAll    - 是否默认展开所有节点
 * @prop {Array}         defaultExpandedKeys - 默认展开的节点的键数组
 * @prop {Number}        defaultWidth        - 默认宽度
 * @prop {Number}        collapsedWidth      - 收起时的宽度
 * @prop {Number}        minWidth            - 最小宽度
 * @prop {Number}        maxWidth            - 最大宽度
 * @prop {String}        storageKey          - 本地存储的宽度键
 * @prop {Boolean}       enableStorage       - 是否启用本地存储宽度
 * @prop {Function}      filterMethod        - 自定义过滤方法
 *
 * 变量说明：
 * @data {String}  searchKeyword        - 响应式数据
 * @data {unknown} collapsed            - 折叠状态
 * @data {unknown} sidebarWidth         - 侧边栏宽度
 * @data {Boolean} isResizing           - 是否Resizing
 * @data {Number}  startX               - 起始X
 * @data {Number}  startWidth           - 起始宽度
 * @data {null}    saveWidthTimer       - 保存宽度定时器
 * @data {null}    rafId                - Raf标识
 * @data {Boolean} isLoadingFromStorage - 是否加载状态From存储
 * @data {unknown} expandedAll          - 展开状态全部
 *
 * 事件说明：
 * @event filterNodeMethod     - 节点过滤方法 节点过滤方法
 * @event cleanup              - 清理定时器和动画帧 清理定时器和动画帧
 * @event handleCollapseChange - 处理收起/展开状态变化 处理收起/展开状态变化
 * @event getSavedWidth        - 获取保存的宽度 获取保存的宽度
 * @event saveWidthToStorage   - 保存宽度到本地存储 保存宽度到本地存储
 * @event toggleCollapsed      - 切换侧边栏收起/展开状态 切换侧边栏收起/展开状态
 * @event toggleExpandAll      - 切换展开/折叠所有节点 切换展开/折叠所有节点
 * @event expandAllNodes       - 展开所有节点 展开所有节点
 * @event getAllNodes          - 获取所有节点 获取所有节点
 * @event collapseAllNodes     - 收起所有节点 收起所有节点
 * @event handleRefresh        - 处理刷新操作 处理刷新操作
 * @event onNodeClick          - 节点点击事件 节点点击事件
 * @event onCheck              - 复选框选中事件 复选框选中事件
 * @event onNodeExpand         - 节点展开事件 节点展开事件
 * @event onNodeCollapse       - 节点折叠事件 节点折叠事件
 * @event setCurrentKey        - 设置当前键
 * @event getCurrentNode       - 获取当前节点
 * @event getCurrentKey        - 获取当前键
 * @event setCheckedKeys       - 设置勾选键集合
 * @event getCheckedKeys       - 获取勾选键集合
 * @event getCheckedNodes      - 获取勾选节点集合
 * @event clearSearch          - 清除搜索
 * @event filter               - 筛选
 * @event startResize          - 启动调整大小
 * @event handleResizeMove     - 处理调整大小Move
 * @event stopResize           - 停止调整大小
 * @event disableUserSelect    - 停用用户选择
 * @event enableUserSelect     - 启用用户选择
 * @event resetWidth           - 重置宽度
 * @event getCurrentWidth      - 获取当前宽度
 * @event setWidth             - 设置宽度
 * @event getDataVisible       - 计算folder的显示条件
 *
 * 插槽说明：
 * @slot actions - actions区域内容
 * @slot node - node区域内容
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
export default
{
  emits: [
    'collapsed-change',
    'expanded-all-change',
    'refresh',
    'node-click',
    'check',
    'node-expand',
    'node-collapse',
    'search',
  ],
  expose: [
    'setCurrentKey',
    'getCurrentNode',
    'getCurrentKey',
    'setCheckedKeys',
    'getCheckedKeys',
    'getCheckedNodes',
    'clearSearch',
    'filter',
    'resetWidth',
    'getCurrentWidth',
    'setWidth',
    'expandAllNodes',
    'collapseAllNodes',
    'toggleCollapsed',
    'treeRef',
  ],
  props:
  {
    // 树形数据
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    treeData: { type: Array, default: () => [] },
    // 标题
    title: { type: String, default: '树形结构' },
    // 标题图标
    titleIcon: { type: [String, Object], default: 'OfficeBuilding' },
    // 是否显示搜索框
    showSearch: { type: Boolean, default: true },
    // 搜索框占位符
    searchPlaceholder: { type: String, default: '请输入名称' },
    // 是否默认收起侧边栏
    defaultCollapsed: { type: Boolean, default: false },
    // 树配置项
    /**
     * 默认
     * @returns {Object} 处理后得到的对象
     */
    treeProps: { type: Object, default: () => ({ children: 'children', label: 'label' }) },
    // 节点唯一标识字段
    nodeKey: { type: String, default: 'id' },
    // 是否在点击节点时展开或收起
    expandOnClickNode: { type: Boolean, default: false },
    // 是否显示复选框
    showCheckbox: { type: Boolean, default: false },
    // 是否严格的遵循父子不互相关联
    checkStrictly: { type: Boolean, default: false },
    // 是否默认展开所有节点
    defaultExpandAll: { type: Boolean, default: false },
    // 默认展开的节点的key数组
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    defaultExpandedKeys: { type: Array, default: () => [] },
    // 默认宽度
    defaultWidth: { type: Number, default: 220 },
    // 收起时的宽度
    collapsedWidth: { type: Number, default: 20 },
    // 最小宽度
    minWidth: { type: Number, default: 180 },
    // 最大宽度
    maxWidth: { type: Number, default: 400 },
    // 本地存储的宽度key
    storageKey: { type: String, default: 'tree-sidebar-width' },
    // 是否启用本地存储宽度
    enableStorage: { type: Boolean, default: true },
    // 自定义过滤方法
    filterMethod: { type: Function, default: null },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    // 响应式数据

    componentData.searchKeyword = ''
    componentData.collapsed = this.$props.defaultCollapsed
    componentData.sidebarWidth = this.$props.defaultCollapsed
      ? this.$props.collapsedWidth
      : this.$props.defaultWidth
    componentData.isResizing = false
    componentData.startX = 0
    componentData.startWidth = 0
    componentData.saveWidthTimer = null
    componentData.rafId = null
    componentData.isLoadingFromStorage = false
    componentData.expandedAll = this.$props.defaultExpandAll
    return componentData
  },
  computed:
  {
    isExpandedAll:
    {
      /**
       * 读取 isExpandedAll 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.expandedAll
      },
      /**
       * 更新 isExpandedAll 的值
       * @param {unknown} val - 值
       */
      set(val)
      {
        this.expandedAll = val
      },
    },
    /**
     * 提供 collapsed 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.collapsed
    },
    /**
     * 提供 expandedAll 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource2()
    {
      return this.expandedAll
    },
    /**
     * 提供 searchKeyword 的监听值
     * @returns {String} 处理后得到的文本
     */
    watchSource3()
    {
      return this.searchKeyword
    },
    /**
     * 计算树-sidebar的动态样式
     * @returns {Object} 模板绑定结果
     */
    treeSidebarStyle()
    {
      return {
        width: this.sidebarWidth + 'px',
      }
    },
    /**
     * 计算树-sidebar的动态类名
     * @returns {Object} 模板绑定结果
     */
    treeSidebarClass()
    {
      return {
        collapsed: this.collapsed,
        resizing: this.isResizing,
        'no-initial-transition': this.isLoadingFromStorage,
      }
    },
    /**
     * 计算调整大小-处理的动态类名
     * @returns {Object} 模板绑定结果
     */
    resizeHandleClass()
    {
      return {
        active: this.isResizing,
      }
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 collapsed 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((newVal, oldVal) =>
        {
          if (newVal !== oldVal)
          {
            this.handleCollapseChange(newVal)
            this.$emit('collapsed-change', newVal)
          }
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource2:
    {
      /**
       * 响应 expandedAll 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((newVal) =>
        {
          nextTick(() =>
          {
            if (newVal)
            {
              this.expandAllNodes()
            }
            else
            {
              this.collapseAllNodes()
            }
          })
          this.$emit('expanded-all-change', newVal)
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource3:
    {
      /**
       * 响应 searchKeyword 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          if (this.$refs.treeRef)
          {
            this.$refs.treeRef.filter(val)
            this.$emit('search', val)
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.isLoadingFromStorage = true
    if (!this.collapsed && this.$props.enableStorage)
    {
      const savedWidth = this.getSavedWidth()
      if (savedWidth !== null)
      {
        this.sidebarWidth = savedWidth
      }
    }
    nextTick(() =>
    {
      this.isLoadingFromStorage = false
    })
    if (this.expandedAll)
    {
      nextTick(() =>
      {
        this.expandAllNodes()
      })
    }
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.cleanup()
  },
  methods:
  {
    /**
     * 节点过滤方法
     * @param {unknown} value - 值
     * @param {unknown} data - 数据
     * @returns {unknown} 当前处理结果
     */
    filterNodeMethod(value, data)
    {
      if (this.$props.filterMethod)
      {
        return this.$props.filterMethod(value, data)
      }
      if (!value) return true
      return data.label && data.label.indexOf(value) !== -1
    },
    /**
     * 清理定时器和动画帧
     */
    cleanup()
    {
      if (this.rafId)
      {
        cancelAnimationFrame(this.rafId)
        this.rafId = null
      }
      if (this.saveWidthTimer)
      {
        clearTimeout(this.saveWidthTimer)
        this.saveWidthTimer = null
      }
    },
    /**
     * 处理收起/展开状态变化
     * @param {Boolean} isCollapsed - 是否折叠状态
     */
    handleCollapseChange(isCollapsed)
    {
      if (isCollapsed)
      {
        this.saveWidthToStorage()
        this.sidebarWidth = this.$props.collapsedWidth
      }
      else
      {
        const savedWidth = this.getSavedWidth()
        this.sidebarWidth = savedWidth !== null ? savedWidth : this.$props.defaultWidth
      }
    },
    /**
     * 获取保存的宽度
     * @returns {unknown} 当前处理结果
     */
    getSavedWidth()
    {
      if (!this.$props.enableStorage)
      {
        return null
      }
      try
      {
        const savedWidth = localStorage.getItem(this.$props.storageKey)
        if (savedWidth)
        {
          const width = parseInt(savedWidth, 10)
          if (!isNaN(width) && width >= this.$props.minWidth && width <= this.$props.maxWidth)
          {
            return width
          }
        }
      }
      catch (error)
      {
        console.warn(
          `Failed to load sidebar width from storage with key ${this.$props.storageKey}:`,
          error
        )
      }
      return null
    },
    /**
     * 保存宽度到本地存储
     */
    saveWidthToStorage()
    {
      if (this.collapsed || !this.$props.enableStorage) return
      try
      {
        localStorage.setItem(this.$props.storageKey, this.sidebarWidth.toString())
      }
      catch (error)
      {
        console.warn(
          `Failed to save sidebar width to storage with key ${this.$props.storageKey}:`,
          error
        )
      }
    },
    /**
     * 切换侧边栏收起/展开状态
     */
    toggleCollapsed()
    {
      this.collapsed = !this.collapsed
    },
    /**
     * 切换展开/折叠所有节点
     */
    toggleExpandAll()
    {
      this.expandedAll = !this.expandedAll
    },
    /**
     * 展开所有节点
     */
    expandAllNodes()
    {
      if (!this.$refs.treeRef) return
      const allNodes = this.getAllNodes(this.$refs.treeRef.root)
      allNodes.forEach((node) =>
      {
        if (node.expanded !== undefined && !node.expanded)
        {
          node.expanded = true
        }
      })
    },
    /**
     * 获取所有节点
     * @param {unknown} rootNode - Root节点
     * @returns {Array} 处理后得到的列表
     */
    getAllNodes(rootNode)
    {
      const nodes = []
      /**
       * Traverse
       * @param {Object} node - 节点
       */
      const traverse = (node) =>
      {
        if (!node) return
        nodes.push(node)
        if (node.childNodes && node.childNodes.length)
        {
          node.childNodes.forEach((child) => traverse(child))
        }
      }
      traverse(rootNode)
      return nodes
    },
    /**
     * 收起所有节点
     */
    collapseAllNodes()
    {
      if (!this.$refs.treeRef) return
      const allNodes = this.getAllNodes(this.$refs.treeRef.root)
      allNodes.forEach((node) =>
      {
        if (node.expanded !== undefined && node.expanded)
        {
          node.expanded = false
        }
      })
    },
    /**
     * 处理刷新操作
     */
    handleRefresh()
    {
      this.$emit('refresh')
    },
    /**
     * 节点点击事件
     * @param {unknown} data - 数据
     * @param {Object} node - 节点
     * @param {unknown} e - E
     */
    onNodeClick(data, node, e)
    {
      this.$emit('node-click', data, node, e)
    },
    /**
     * 复选框选中事件
     * @param {unknown} data - 数据
     * @param {unknown} checkedInfo - 勾选信息
     */
    onCheck(data, checkedInfo)
    {
      this.$emit('check', data, checkedInfo)
    },
    /**
     * 节点展开事件
     * @param {unknown} data - 数据
     * @param {Object} node - 节点
     * @param {unknown} e - E
     */
    onNodeExpand(data, node, e)
    {
      this.$emit('node-expand', data, node, e)
    },
    /**
     * 节点折叠事件
     * @param {unknown} data - 数据
     * @param {Object} node - 节点
     * @param {unknown} e - E
     */
    onNodeCollapse(data, node, e)
    {
      this.$emit('node-collapse', data, node, e)
    },
    /**
     * 设置当前键
     * @param {String|Number} key - 键
     */
    setCurrentKey(key)
    {
      if (this.$refs.treeRef)
      {
        this.$refs.treeRef.setCurrentKey(key)
      }
    },
    /**
     * 获取当前节点
     * @returns {unknown} 当前处理结果
     */
    getCurrentNode()
    {
      if (this.$refs.treeRef)
      {
        return this.$refs.treeRef.getCurrentNode()
      }
      return null
    },
    /**
     * 获取当前键
     * @returns {unknown} 当前处理结果
     */
    getCurrentKey()
    {
      if (this.$refs.treeRef)
      {
        return this.$refs.treeRef.getCurrentKey()
      }
      return null
    },
    /**
     * 设置勾选键集合
     * @param {unknown} keys - 键集合
     */
    setCheckedKeys(keys)
    {
      if (this.$refs.treeRef && this.$props.showCheckbox)
      {
        this.$refs.treeRef.setCheckedKeys(keys)
      }
    },
    /**
     * 获取勾选键集合
     * @returns {unknown} 当前处理结果
     */
    getCheckedKeys()
    {
      if (this.$refs.treeRef && this.$props.showCheckbox)
      {
        return this.$refs.treeRef.getCheckedKeys()
      }
      return []
    },
    /**
     * 获取勾选节点集合
     * @returns {unknown} 当前处理结果
     */
    getCheckedNodes()
    {
      if (this.$refs.treeRef && this.$props.showCheckbox)
      {
        return this.$refs.treeRef.getCheckedNodes()
      }
      return []
    },
    /**
     * 清除搜索
     */
    clearSearch()
    {
      this.searchKeyword = ''
      if (this.$refs.treeRef)
      {
        this.$refs.treeRef.filter('')
      }
    },
    /**
     * 筛选
     * @param {unknown} value - 值
     */
    filter(value)
    {
      this.searchKeyword = value
    },
    /**
     * 启动调整大小
     * @param {unknown} e - E
     */
    startResize(e)
    {
      e.preventDefault()
      e.stopPropagation()
      this.isResizing = true
      this.startX = e.type === 'mousedown' ? e.clientX : e.touches[0].clientX
      this.startWidth = this.sidebarWidth
      if (e.type === 'mousedown')
      {
        document.addEventListener('mousemove', this.handleResizeMove)
        document.addEventListener('mouseup', this.stopResize)
      }
      else
      {
        document.addEventListener('touchmove', this.handleResizeMove, {
          passive: false,
        })
        document.addEventListener('touchend', this.stopResize)
      }
      this.disableUserSelect()
    },
    /**
     * 处理调整大小Move
     * @param {unknown} e - E
     */
    handleResizeMove(e)
    {
      if (!this.isResizing) return
      if (this.rafId)
      {
        cancelAnimationFrame(this.rafId)
      }
      this.rafId = requestAnimationFrame(() =>
      {
        e.preventDefault()
        e.stopPropagation()
        const clientX = e.type === 'mousemove' ? e.clientX : e.touches[0].clientX
        const deltaX = clientX - this.startX
        const newWidth = this.startWidth + deltaX
        const clampedWidth = Math.max(
          this.$props.minWidth,
          Math.min(this.$props.maxWidth, newWidth)
        )
        if (Math.abs(clampedWidth - this.sidebarWidth) >= 1)
        {
          this.sidebarWidth = clampedWidth
        }
      })
    },
    /**
     * 停止调整大小
     */
    stopResize()
    {
      if (!this.isResizing) return
      this.isResizing = false
      if (this.rafId)
      {
        cancelAnimationFrame(this.rafId)
        this.rafId = null
      }
      this.startX = 0
      this.startWidth = 0
      document.removeEventListener('mousemove', this.handleResizeMove)
      document.removeEventListener('mouseup', this.stopResize)
      document.removeEventListener('touchmove', this.handleResizeMove)
      document.removeEventListener('touchend', this.stopResize)
      this.enableUserSelect()
      this.saveWidthToStorage()
    },
    /**
     * 停用用户选择
     */
    disableUserSelect()
    {
      document.body.style.userSelect = 'none'
      document.body.style.webkitUserSelect = 'none'
      document.body.style.mozUserSelect = 'none'
      document.body.style.msUserSelect = 'none'
    },
    /**
     * 启用用户选择
     */
    enableUserSelect()
    {
      document.body.style.userSelect = ''
      document.body.style.webkitUserSelect = ''
      document.body.style.mozUserSelect = ''
      document.body.style.msUserSelect = ''
    },
    /**
     * 重置宽度
     */
    resetWidth()
    {
      this.sidebarWidth = this.$props.defaultWidth
      this.saveWidthToStorage()
    },
    /**
     * 获取当前宽度
     * @returns {unknown} 当前处理结果
     */
    getCurrentWidth()
    {
      return this.sidebarWidth
    },
    /**
     * 设置宽度
     * @param {Number} width - 宽度
     */
    setWidth(width)
    {
      if (
        typeof width === 'number' &&
        width >= this.$props.minWidth &&
        width <= this.$props.maxWidth
      )
      {
        this.sidebarWidth = width
        if (!this.collapsed)
        {
          this.saveWidthToStorage()
        }
      }
    },
    /**
     * 计算folder的显示条件
     * @param {unknown} data - 模板作用域中的数据
     * @returns {unknown} 模板绑定结果
     */
    getDataVisible(data)
    {
      return data.children && data.children.length
    },
  },
}
</script>
