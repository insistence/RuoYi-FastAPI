<style lang="scss" scoped>
:global(.container) { position: relative; overflow: hidden; width: 100%; height: calc(100vh - 50px - 40px); background-color: var(--el-bg-color-overlay); }
:global(.container .left-board) { position: absolute; left: 0; top: 0; width: 260px; height: calc(100vh - 50px - 40px); }
:global(.container .left-board .logo-wrapper) { position: relative; height: 42px; border-bottom: 1px solid var(--el-border-color-extra-light); box-sizing: border-box; }
:global(.container .left-board .logo-wrapper .logo) { position: absolute; left: 12px; top: 6px; font-weight: 600; font-size: 17px; color: #00afff; white-space: nowrap; line-height: 30px; }
:global(.container .left-board .logo-wrapper .logo > img) { width: 30px; height: 30px; vertical-align: top; }
:global(.container .left-board .logo-wrapper .logo .github) { display: inline-block; margin-left: 15px; vertical-align: sub; }
:global(.container .left-board .logo-wrapper .logo .github > img) { height: 22px; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap) { overflow-x: hidden !important; margin-bottom: 0 !important; box-sizing: border-box; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list) { height: 100%; padding: 8px; box-sizing: border-box; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-title) { margin: 6px 2px; font-size: 14px; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-title .svg-icon) { margin-right: 5px; font-size: 18px; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-draggable) { padding-bottom: 20px; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-draggable .components-item) { display: inline-block; width: 48%; margin: 1%; transition: transform 0ms !important; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-draggable .components-item .components-body) { padding: 8px 10px; border: 1px dashed var(--el-border-color-extra-light); background: var(--el-border-color-extra-light); font-size: 12px; border-radius: 3px; cursor: move; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-draggable .components-item .components-body .svg-icon) { margin-right: 5px; font-size: 15px; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-draggable .components-item .components-body:hover) { border: 1px dashed #787be8; color: #787be8; }
:global(.container .left-board .left-scrollbar .el-scrollbar__wrap .components-list .components-draggable .components-item .components-body:hover .svg-icon) { color: #787be8; }
:global(.container .center-board) { width: auto; height: calc(100vh - 50px - 40px); margin: 0 350px 0 260px; box-sizing: border-box; }
:global(.container .center-board .action-bar) { position: relative; display: flex; height: 42px; padding: 0 15px; border: 1px solid var(--el-border-color-extra-light); border-top: none; border-left: none; box-sizing: border-box; align-items: center; justify-content: flex-end; }
:global(.container .center-board .action-bar u .delete-btn) { color: #f56c6c; }
:global(.container .center-board .center-scrollbar) { overflow: hidden; height: calc(100vh - 50px - 40px - 42px); border-left: 1px solid var(--el-border-color-extra-light); border-right: 1px solid var(--el-border-color-extra-light); box-sizing: border-box; }
:global(.container .center-board .center-scrollbar .el-scrollbar__view) { overflow-x: hidden; }
:global(.container .center-board .center-scrollbar .center-board-row) { padding: 12px 12px 15px 12px; box-sizing: border-box; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form) { height: calc(100vh - 50px - 40px - 69px); flex: 1; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board) { position: relative; height: 100%; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .components-body) { padding: 0; margin: 0; font-size: 0; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .sortable-ghost) { position: relative; display: block; overflow: hidden; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .sortable-ghost::before) { position: absolute; left: 0; right: 0; top: 0; z-index: 2; height: 3px; background: rgb(89, 89, 223); content: " "; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .components-item.sortable-ghost) { width: 100%; height: 60px; background: var(--el-border-color-extra-light); }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .active-from-item > .el-form-item) { background: var(--el-border-color-extra-light); border-radius: 6px; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .active-from-item > .drawing-item-copy),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .active-from-item > .drawing-item-delete) { display: initial; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .active-from-item > .component-name) { color: #409eff; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .active-from-item .el-input__wrapper) { box-shadow: 0 0 0 1px var(--el-input-hover-border-color) inset; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-board .el-form-item) { margin-bottom: 15px; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item) { position: relative; cursor: move; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item.unfocus-bordered:not(.activeFromItem) > div:first-child) { border: 1px dashed #ccc; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item .el-form-item) { padding: 12px 10px; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item) { position: relative; padding: 0 2px; border: 1px dashed #ccc; margin-bottom: 15px; border-radius: 3px; cursor: move; box-sizing: border-box; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item .drawing-row-item) { margin-bottom: 2px; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item .el-col) { margin-top: 22px; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item .el-form-item) { margin-bottom: 0; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item .drag-wrapper) { display: flex; min-height: 80px; flex: 1; flex-wrap: wrap; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item.active-from-item) { border: 1px dashed #409eff; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item .component-name) { position: absolute; display: inline-block; left: 0; top: 0; padding: 0 6px; font-size: 12px; color: #bbb; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item:hover > .el-form-item),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item:hover > .el-form-item) { background: var(--el-border-color-extra-light); border-radius: 6px; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item:hover > .drawing-item-copy),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item:hover > .drawing-item-delete),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item:hover > .drawing-item-copy),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item:hover > .drawing-item-delete) { display: initial; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item > .drawing-item-copy),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item > .drawing-item-delete),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item > .drawing-item-copy),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item > .drawing-item-delete) { position: absolute; display: none; top: -10px; z-index: 1; width: 22px; height: 22px; border: 1px solid; font-size: 12px; text-align: center; border-radius: 50%; line-height: 22px; cursor: pointer; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item > .drawing-item-copy),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item > .drawing-item-copy) { right: 56px; border-color: #409eff; background: #fff; color: #409eff; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item > .drawing-item-copy:hover),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item > .drawing-item-copy:hover) { background: #409eff; color: #fff; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item > .drawing-item-delete),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item > .drawing-item-delete) { right: 24px; border-color: #f56c6c; background: #fff; color: #f56c6c; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .drawing-item > .drawing-item-delete:hover),:global( .container .center-board .center-scrollbar .center-board-row > .el-form .drawing-row-item > .drawing-item-delete:hover) { background: #f56c6c; color: #fff; }
:global(.container .center-board .center-scrollbar .center-board-row > .el-form .empty-info) { position: absolute; left: 0; right: 0; top: 46%; font-size: 18px; color: #ccb1ea; letter-spacing: 4px; text-align: center; }
</style>

<template>
  <div class="container">
    <div class="left-board">
      <div class="logo-wrapper">
        <div class="logo">
          <img :src="logo" alt="logo" />
          Form Generator
        </div>
      </div>
      <el-scrollbar class="left-scrollbar">
        <div class="components-list">
          <div class="components-title"><svg-icon icon-class="component" />输入型组件</div>
          <draggable
            class="components-draggable"
            :list="inputComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            item-key="label"
            @end="onEnd">
            <template #item="{ element, index }">
              <div
                class="components-item"
                :key="index"
                @click="addComponent(element)">
                <div class="components-body">
                  <svg-icon :icon-class="element.tagIcon" />
                  {{ element.label }}
                </div>
              </div>
            </template>
          </draggable>
          <div class="components-title"><svg-icon icon-class="component" />选择型组件</div>
          <draggable
            class="components-draggable"
            :list="selectComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            item-key="label"
            @end="onEnd">
            <template #item="{ element, index }">
              <div
                class="components-item"
                :key="index"
                @click="addComponent(element)">
                <div class="components-body">
                  <svg-icon :icon-class="element.tagIcon" />
                  {{ element.label }}
                </div>
              </div>
            </template>
          </draggable>
          <div class="components-title"><svg-icon icon-class="component" /> 布局型组件</div>
          <draggable
            class="components-draggable"
            :list="layoutComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            item-key="label"
            @end="onEnd">
            <template #item="{ element, index }">
              <div
                class="components-item"
                :key="index"
                @click="addComponent(element)">
                <div class="components-body">
                  <svg-icon :icon-class="element.tagIcon" />
                  {{ element.label }}
                </div>
              </div>
            </template>
          </draggable>
        </div>
      </el-scrollbar>
    </div>
    <div class="center-board">
      <div class="action-bar">
        <el-button
          icon="Download"
          type="primary"
          text
          @click="download">
          导出vue文件
        </el-button>
        <el-button
          class="copy-btn-main"
          icon="DocumentCopy"
          type="primary"
          text
          @click="copy">
          复制代码
        </el-button>
        <el-button
          class="delete-btn"
          icon="Delete"
          text
          type="danger"
          @click="empty">
          清空
        </el-button>
      </div>
      <el-scrollbar class="center-scrollbar">
        <!-- 布局与操作区域 -->
        <el-row class="center-board-row" :gutter="formConf.gutter">
          <!-- 表单与查询条件 -->
          <el-form
            :size="formConf.size"
            :label-position="formConf.labelPosition"
            :disabled="formConf.disabled"
            :label-width="formConf.labelWidth + 'px'">
            <draggable
              class="drawing-board"
              :list="drawingList"
              :animation="340"
              group="componentsGroup"
              item-key="label">
              <template #item="{ element, index }">
                <draggable-item
                  :key="element.renderKey"
                  :drawing-list="drawingList"
                  :element="element"
                  :index="index"
                  :active-id="activeId"
                  :form-conf="formConf"
                  @active-item="activeFormItem"
                  @copy-item="drawingItemCopy"
                  @delete-item="drawingItemDelete" />
              </template>
            </draggable>
            <div class="empty-info" v-show="!drawingList.length">
              从左侧拖入或点选组件进行表单设计
            </div>
          </el-form>
        </el-row>
      </el-scrollbar>
    </div>
    <right-panel
      :active-data="activeData"
      :form-conf="formConf"
      :show-field="!!drawingList.length"
      @tag-change="tagChange" />

    <!-- 选择生成类型 -->
    <code-type-dialog
      v-model="dialogVisible"
      title="选择生成类型"
      :showFileName="showFileName"
      @confirm="generate" />
    <input id="copyNode" type="hidden" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：页面 / 开发工具 / 表单构建 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object}   runtimeState     - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {unknown}  drawingList      - 表单设计列表
 * @data {Boolean}  dialogVisible    - 对话框显示状态
 * @data {Boolean}  showFileName     - 显示文件名称
 * @data {String}   operationType    - 操作类型
 * @data {Number}   idGlobal         - 标识Global
 * @data {unknown}  activeData       - 激活数据
 * @data {unknown}  activeId         - 激活标识
 * @data {null}     generateConf     - 生成配置
 * @data {Object}   formData         - 表单数据
 * @data {unknown}  formConf         - 表单配置
 * @data {Function} logo             - 模板使用的标志
 * @data {Function} inputComponents  - 模板使用的输入组件
 * @data {Function} selectComponents - 模板使用的选择组件
 * @data {Function} layoutComponents - 模板使用的布局组件
 *
 * 事件说明：
 * @event activeFormItem    - 激活表单项
 * @event copy              - 复制
 * @event download          - 下载
 * @event empty             - 空
 * @event onEnd             - 处理结束
 * @event addComponent      - 添加组件
 * @event cloneComponent    - Clone组件
 * @event drawingItemCopy   - 表单设计项复制
 * @event createIdAndKey    - 创建标识并且键
 * @event drawingItemDelete - 表单设计项删除
 * @event tagChange         - 标签变更
 * @event updateDrawingList - 更新表单设计列表
 * @event generate          - 生成
 * @event execDownload      - 执行下载
 * @event execCopy          - 执行复制
 * @event AssembleFormData  - Assemble表单数据
 * @event generateCode      - 生成代码
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import draggable from 'vuedraggable/dist/vuedraggable.common'
import ClipboardJS from 'clipboard'
import beautifier from 'js-beautify'
import logo from '@/assets/logo/logo.png'
import {
  inputComponents,
  selectComponents,
  layoutComponents,
  formConf as formConfData,
} from '@/utils/generator/config'
import { beautifierConf } from '@/utils/index'
import {
  drawingDefaultValue,
  initDrawingDefaultValue,
  cleanDrawingDefaultValue,
} from '@/utils/generator/drawingDefault'
import { makeUpHtml, vueTemplate, vueScript, cssStyle } from '@/utils/generator/html'
import { makeUpJs } from '@/utils/generator/js'
import { makeUpCss } from '@/utils/generator/css'
import Download from '@/plugins/download'
import { ElNotification } from 'element-plus'
import DraggableItem from './DraggableItem'
import RightPanel from './RightPanel'
import CodeTypeDialog from './CodeTypeDialog'
export default
{
  components:
  {
    draggable,
    DraggableItem,
    RightPanel,
    CodeTypeDialog,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    initDrawingDefaultValue()
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.drawingList = drawingDefaultValue
    componentData.dialogVisible = false
    componentData.showFileName = false
    componentData.operationType = ''
    componentData.idGlobal = 100
    componentData.activeData = drawingDefaultValue[0]
    componentData.activeId = drawingDefaultValue[0].formId
    componentData.generateConf = null
    componentData.formData = {}
    componentData.formConf = formConfData
    componentData.runtimeState.oldActiveId = undefined
    componentData.runtimeState.tempActiveData = undefined
    componentData.runtimeState.clipboard = null
    componentData.logo = logo
    componentData.inputComponents = inputComponents
    componentData.selectComponents = selectComponents
    componentData.layoutComponents = layoutComponents
    return componentData
  },
  computed:
  {
    /**
     * 提供 activeData.label 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.activeData.label
    },
    /**
     * 提供 activeId 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource2()
    {
      return this.activeId
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 activeData.label 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val, oldVal) =>
        {
          if (
            this.activeData.placeholder === undefined ||
            !this.activeData.tag ||
            this.runtimeState.oldActiveId !== this.activeId
          )
          {
            return
          }
          this.activeData.placeholder = this.activeData.placeholder.replace(oldVal, '') + val
        })(newValue, oldValue, onCleanup)
      },
    },
    watchSource2:
    {
      /**
       * 响应 activeId 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          this.runtimeState.oldActiveId = val
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.runtimeState.clipboard = new ClipboardJS('#copyNode', {
      /**
       * 文本
       * @param {unknown} trigger - Trigger
       * @returns {unknown} 当前处理结果
       */
      text: (trigger) =>
      {
        const codeStr = this.generateCode()
        ElNotification({
          title: '成功',
          message: '代码已复制到剪切板，可粘贴。',
          type: 'success',
        })
        return codeStr
      },
    })
    this.runtimeState.clipboard.on('error', (e) =>
    {
      this.$modal.msgError('代码复制失败')
    })
  },
  /**
   * 清理组件卸载后的资源
   */
  unmounted()
  {
    this.runtimeState.clipboard.destroy()
  },
  methods:
  {
    /**
     * 激活表单项
     * @param {unknown} element - 元素
     */
    activeFormItem(element)
    {
      this.activeData = element
      this.activeId = element.formId
    },
    /**
     * 复制
     */
    copy()
    {
      this.dialogVisible = true
      this.showFileName = false
      this.operationType = 'copy'
    },
    /**
     * 下载
     */
    download()
    {
      this.dialogVisible = true
      this.showFileName = true
      this.operationType = 'download'
    },
    /**
     * 空
     */
    empty()
    {
      this.$modal
        .confirm('确定要清空所有组件吗？', '提示', {
          type: 'warning',
        })
        .then(() =>
        {
          this.idGlobal = 100
          this.drawingList = []
          cleanDrawingDefaultValue()
        })
    },
    /**
     * 处理结束
     * @param {unknown} obj - 对象
     * @param {unknown} a - A
     */
    onEnd(obj, a)
    {
      if (obj.from !== obj.to)
      {
        this.activeData = this.runtimeState.tempActiveData
        this.activeId = this.idGlobal
      }
    },
    /**
     * 添加组件
     * @param {unknown} item - 项
     */
    addComponent(item)
    {
      const clone = this.cloneComponent(item)
      this.drawingList.push(clone)
      this.activeFormItem(clone)
    },
    /**
     * Clone组件
     * @param {unknown} origin - 来源
     * @returns {unknown} 当前处理结果
     */
    cloneComponent(origin)
    {
      const clone = JSON.parse(JSON.stringify(origin))
      clone.formId = ++this.idGlobal
      clone.span = this.formConf.span
      clone.renderKey = +new Date()
      // 改变renderKey后可以实现强制更新组件

      if (!clone.layout) clone.layout = 'colFormItem'
      if (clone.layout === 'colFormItem')
      {
        clone.vModel = `field${this.idGlobal}`
        clone.placeholder !== undefined && (clone.placeholder += clone.label)
        this.runtimeState.tempActiveData = clone
      }
      else if (clone.layout === 'rowFormItem')
      {
        delete clone.label
        clone.componentName = `row${this.idGlobal}`
        clone.gutter = this.formConf.gutter
        this.runtimeState.tempActiveData = clone
      }
      return this.runtimeState.tempActiveData
    },
    /**
     * 表单设计项复制
     * @param {unknown} item - 项
     * @param {unknown} parent - 父级
     */
    drawingItemCopy(item, parent)
    {
      let clone = JSON.parse(JSON.stringify(item))
      clone = this.createIdAndKey(clone)
      parent.push(clone)
      this.activeFormItem(clone)
    },
    /**
     * 创建标识并且键
     * @param {unknown} item - 项
     * @returns {unknown} 当前处理结果
     */
    createIdAndKey(item)
    {
      item.formId = ++this.idGlobal
      item.renderKey = +new Date()
      if (item.layout === 'colFormItem')
      {
        item.vModel = `field${this.idGlobal}`
      }
      else if (item.layout === 'rowFormItem')
      {
        item.componentName = `row${this.idGlobal}`
      }
      if (Array.isArray(item.children))
      {
        item.children = item.children.map((childItem) => this.createIdAndKey(childItem))
      }
      return item
    },
    /**
     * 表单设计项删除
     * @param {Number} index - 索引
     * @param {unknown} parent - 父级
     */
    drawingItemDelete(index, parent)
    {
      parent.splice(index, 1)
      nextTick(() =>
      {
        const len = this.drawingList.length
        if (len)
        {
          this.activeFormItem(this.drawingList[len - 1])
        }
      })
    },
    /**
     * 标签变更
     * @param {unknown} newTag - 新标签
     */
    tagChange(newTag)
    {
      newTag = this.cloneComponent(newTag)
      newTag.vModel = this.activeData.vModel
      newTag.formId = this.activeId
      newTag.span = this.activeData.span
      delete this.activeData.tag
      delete this.activeData.tagIcon
      delete this.activeData.document
      Object.keys(newTag).forEach((key) =>
      {
        if (
          this.activeData[key] !== undefined &&
          typeof this.activeData[key] === typeof newTag[key]
        )
        {
          newTag[key] = this.activeData[key]
        }
      })
      this.activeData = newTag
      this.updateDrawingList(newTag, this.drawingList)
    },
    /**
     * 更新表单设计列表
     * @param {unknown} newTag - 新标签
     * @param {Array} list - 列表
     */
    updateDrawingList(newTag, list)
    {
      const index = list.findIndex((item) => item.formId === this.activeId)
      if (index > -1)
      {
        list.splice(index, 1, newTag)
      }
      else
      {
        list.forEach((item) =>
        {
          if (Array.isArray(item.children)) this.updateDrawingList(newTag, item.children)
        })
      }
    },
    /**
     * 生成
     * @param {unknown} data - 数据
     */
    generate(data)
    {
      this.generateConf = data
      nextTick(() =>
      {
        switch (this.operationType)
        {
          case 'copy':
            this.execCopy(data)
            break
          case 'download':
            this.execDownload(data)
            break
          default:
            break
        }
      })
    },
    /**
     * 执行下载
     * @param {unknown} data - 数据
     */
    execDownload(data)
    {
      const codeStr = this.generateCode()
      const blob = new Blob([codeStr], {
        type: 'text/plain;charset=utf-8',
      })
      Download.saveAs(blob, data.fileName)
    },
    /**
     * 执行复制
     * @param {unknown} data - 数据
     */
    execCopy(data)
    {
      document.getElementById('copyNode').click()
    },
    /**
     * Assemble表单数据
     */
    AssembleFormData()
    {
      this.formData = {
        fields: JSON.parse(JSON.stringify(this.drawingList)),
        ...this.formConf,
      }
    },
    /**
     * 生成代码
     * @returns {unknown} 当前处理结果
     */
    generateCode()
    {
      const { type } = this.generateConf
      this.AssembleFormData()
      const script = vueScript(makeUpJs(this.formData, type))
      const html = vueTemplate(makeUpHtml(this.formData, type))
      const css = cssStyle(makeUpCss(this.formData))
      return beautifier.html(html + script + css, beautifierConf.html)
    },
  },
}
</script>
