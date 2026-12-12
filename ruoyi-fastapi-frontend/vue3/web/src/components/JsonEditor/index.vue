<style lang="scss" scoped>
.json-editor { overflow: hidden; width: 100%; min-width: 0; border: 1px solid var(--el-border-color); border-radius: var(--el-border-radius-base); line-height: 1.5; }
.json-editor:focus-within { border-color: var(--el-color-primary); }
.json-editor.has-error { border-color: var(--el-color-danger); }
.json-editor__toolbar, .json-editor__footer { display: flex; padding: 6px 10px; background: var(--el-fill-color-light); align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px 12px; }
.json-editor__toolbar { border-bottom: 1px solid var(--el-border-color-lighter); }
.json-editor__type { font-family: var(--el-font-family); font-size: 12px; color: var(--el-text-color-regular); }
.json-editor__actions { display: flex; align-items: center; gap: 12px; }
.json-editor__actions .el-button + .el-button { margin-left: 0; }
.json-editor__body { position: relative; }
.json-editor__canvas { width: 100%; height: 100%; }
.json-editor__loading { position: absolute; display: grid; color: var(--el-text-color-secondary); inset: 0; place-items: center; }
.json-editor__footer { border-top: 1px solid var(--el-border-color-lighter); font-size: 12px; }
.json-editor__valid { color: var(--el-color-success); }
.json-editor__hint { color: var(--el-text-color-secondary); }
.json-editor__error { display: flex; padding: 0; border: 0; background: transparent; color: var(--el-color-danger); text-align: left; align-items: baseline; gap: 6px; font: inherit; cursor: pointer; }
.json-editor__error:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 2px; }
</style>

<template>
  <div class="json-editor" :class="jsonEditorClass">
    <div class="json-editor__toolbar">
      <span class="json-editor__type">{{ valueType === 'array' ? 'JSON 数组 [ ]' : 'JSON 对象 { }' }}</span>
      <div class="json-editor__actions">
        <el-button
          link
          type="primary"
          icon="Operation"
          :disabled="!editorReady || !validation.valid"
          :aria-label="`格式化${label}`"
          @click="formatDocument">格式化</el-button>
        <el-button
          link
          icon="FullScreen"
          :aria-label="`${expanded ? '收起' : '展开'}${label}编辑器`"
          :aria-expanded="expanded"
          @click="expanded = !expanded">{{ expanded ? '收起' : '展开' }}</el-button>
      </div>
    </div>
    <div class="json-editor__body" :style="jsonEditor__bodyStyle">
      <div
        ref="editorRef"
        class="json-editor__canvas"
        v-if="!loadFailed" />
      <div
        class="json-editor__loading"
        v-if="jsonEditor__loadingVisible"
        role="status">
        正在加载编辑器…
      </div>
      <el-input
        v-if="loadFailed"
        :model-value="modelValue"
        type="textarea"
        :rows="expanded ? 16 : 7"
        :aria-label="label"
        @update:model-value="updateValue"
        @blur="validateForm" />
    </div>
    <div class="json-editor__footer">
      <span
        class="json-editor__valid"
        v-if="validation.valid"
        role="status">格式正确</span>
      <button
        class="json-editor__error"
        v-else
        type="button"
        @click="revealError">
        <el-icon><warning-filled /></el-icon>
        <span>{{ errorLocation }}{{ validation.message }}</span>
      </button>
      <span class="json-editor__hint" v-if="validation.valid">{{ loadFailed ? '编辑器加载失败，已切换文本输入' : 'Tab 切换焦点 · Alt+Shift+F 格式化'
        }}</span>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：编辑 JSON 参数并同步所在表单的字段校验
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String}   modelValue - 模型值
 * @prop {String}   label      - 标签
 * @prop {String}   valueType  - 值类型
 * @prop {Function} validate   - 校验
 *
 * 变量说明：
 * @data {Object}  runtimeState - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {unknown} formItem     - 表单项
 * @data {Boolean} editorReady  - 编辑器就绪
 * @data {Boolean} loadFailed   - 加载失败
 * @data {Boolean} expanded     - 展开状态
 * @data {unknown} firstMarker  - FirstMarker
 * @data {Array}   listeners    - Listeners
 *
 * 事件说明：
 * @event updateValue    - 同步输入内容，修正后及时清除表单错误
 * @event validateForm   - 与所在表单共用字段校验
 * @event formatDocument - 格式化当前文档，保留编辑器撤销记录
 * @event revealError    - 定位JSON语法错误，容器类型错误定位到文档开头
 * @event updateTheme    - 跟随页面亮暗主题切换
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { useFormItem } from 'element-plus'
export default
{
  name: 'JsonEditor',
  emits: ['update:modelValue'],
  props:
  {
    modelValue: { type: String, default: '' },
    label: { type: String, default: 'JSON参数' },
    valueType: { type: String, default: 'object' },
    /**
     * 默认
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    validate: { type: Function, default: (value) => JSON.parse(value) },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    const { formItem } = useFormItem()
    componentData.formItem = formItem
    componentData.editorReady = false
    componentData.loadFailed = false
    componentData.expanded = false
    componentData.firstMarker = shallowRef()
    componentData.runtimeState.editor = undefined
    componentData.runtimeState.model = undefined
    componentData.runtimeState.themeObserver = undefined
    componentData.runtimeState.disposed = false
    componentData.listeners = markRaw([])
    return componentData
  },
  computed:
  {
    /**
     * 校验
     * @returns {Object} 处理后得到的对象
     */
    validation()
    {
      try
      {
        this.$props.validate(this.$props.modelValue)
        return {
          valid: true,
        }
      }
      catch (error)
      {
        return {
          valid: false,
          message: error.message,
        }
      }
    },
    /**
     * 错误位置
     * @returns {String} 处理后得到的文本
     */
    errorLocation()
    {
      return this.firstMarker
        ? `第 ${this.firstMarker.startLineNumber} 行，第 ${this.firstMarker.startColumn} 列：`
        : ''
    },
    /**
     * 提供 $props.modelValue 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.modelValue
    },
    /**
     * 计算json-editor的动态类名
     * @returns {Object} 模板绑定结果
     */
    jsonEditorClass()
    {
      return {
        'has-error': !this.validation.valid,
      }
    },
    /**
     * 计算json-editor__body的动态样式
     * @returns {Object} 模板绑定结果
     */
    jsonEditor__bodyStyle()
    {
      return {
        height: this.expanded ? '360px' : '160px',
      }
    },
    /**
     * 计算json-editor__loading的显示条件
     * @returns {unknown} 模板绑定结果
     */
    jsonEditor__loadingVisible()
    {
      return !this.editorReady && !this.loadFailed
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.modelValue 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((value) =>
        {
          if (this.runtimeState.model && this.runtimeState.model.getValue() !== value)
          {
            this.runtimeState.model.setValue(value)
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   * @returns {Promise<void>} 异步操作完成后的结果
   */
  async mounted()
  {
    try
    {
      const [monaco] = await Promise.all([
        import('monaco-editor/esm/vs/editor/editor.api'),
        import('monaco-editor/esm/vs/language/json/monaco.contribution'),
      ])
      if (this.runtimeState.disposed) return
      this.runtimeState.model = monaco.editor.createModel(this.$props.modelValue, 'json')
      this.runtimeState.model.updateOptions({
        tabSize: 2,
        insertSpaces: true,
      })
      this.runtimeState.editor = monaco.editor.create(this.$refs.editorRef, {
        model: this.runtimeState.model,
        ariaLabel: this.$props.label,
        automaticLayout: true,
        fontSize: 13,
        lineHeight: 22,
        lineNumbersMinChars: 3,
        minimap: {
          enabled: false,
        },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        folding: true,
        tabFocusMode: true,
        padding: {
          top: 8,
          bottom: 8,
        },
        stickyScroll: {
          enabled: false,
        },
        formatOnPaste: true,
        suggest: {
          showWords: false,
        },
        scrollbar: {
          alwaysConsumeMouseWheel: false,
        },
      })
      this.listeners.push(
        this.runtimeState.editor.onDidChangeModelContent(() =>
          this.updateValue(this.runtimeState.model.getValue())
        )
      )
      this.listeners.push(this.runtimeState.editor.onDidBlurEditorText(this.validateForm))
      this.listeners.push(
        monaco.editor.onDidChangeMarkers((resources) =>
        {
          if (
            resources.some(
              (resource) => resource.toString() === this.runtimeState.model.uri.toString()
            )
          )
          {
            this.firstMarker = monaco.editor
              .getModelMarkers({
                resource: this.runtimeState.model.uri,
              })
              .filter((marker) => marker.severity === monaco.MarkerSeverity.Error)
              .sort(
                (left, right) =>
                  left.startLineNumber - right.startLineNumber ||
                  left.startColumn - right.startColumn
              )[0]
          }
        })
      )
      this.updateTheme()
      this.runtimeState.themeObserver = new MutationObserver(this.updateTheme)
      this.runtimeState.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      })
      this.editorReady = true
    }
    catch
    {
      if (!this.runtimeState.disposed) this.loadFailed = true
    }
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.runtimeState.disposed = true
    this.runtimeState.themeObserver?.disconnect()
    this.listeners.forEach((listener) => listener.dispose())
    this.runtimeState.editor?.dispose()
    this.runtimeState.model?.dispose()
  },
  methods:
  {
    /**
     * 同步输入内容，修正后及时清除表单错误
     * @param {unknown} value - 值
     */
    updateValue(value)
    {
      this.$emit('update:modelValue', value)
      if (this.formItem?.validateState === 'error')
      {
        nextTick(this.validateForm)
      }
    },
    /**
     * 与所在表单共用字段校验
     */
    validateForm()
    {
      this.formItem?.validate('blur').catch(() =>
      {
      })
    },
    /**
     * 格式化当前文档，保留编辑器撤销记录
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async formatDocument()
    {
      if (!this.runtimeState.editor || !this.validation.valid) return
      await this.runtimeState.editor.getAction('editor.action.formatDocument')?.run()
      this.runtimeState.editor.focus()
    },
    /**
     * 定位JSON语法错误，容器类型错误定位到文档开头
     */
    revealError()
    {
      const marker = this.firstMarker
      const position = {
        lineNumber: marker?.startLineNumber || 1,
        column: marker?.startColumn || 1,
      }
      this.runtimeState.editor?.setPosition(position)
      this.runtimeState.editor?.revealPositionInCenter(position)
      this.runtimeState.editor?.focus()
    },
    /**
     * 跟随页面亮暗主题切换
     */
    updateTheme()
    {
      this.runtimeState.editor?.updateOptions({
        theme: document.documentElement.classList.contains('dark') ? 'vs-dark' : 'vs',
      })
    },
  },
}
</script>
