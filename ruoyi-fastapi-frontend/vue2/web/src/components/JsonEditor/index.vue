<template>
  <div
    class="json-editor"
    :class="{ 'has-error': !validation.valid }"
  >
    <div class="json-editor__toolbar">
      <span class="json-editor__type">{{
        valueType === 'array'
          ? $t('common:expression.jSONArray')
          : $t('common:expression.jSONObject')
      }}</span>
      <div class="json-editor__actions">
        <el-button
          type="text"
          size="mini"
          icon="el-icon-s-operation"
          :disabled="!editorReady || !validation.valid"
          :aria-label="$t('components:editor.formatLabel', { label: displayLabel })"
          @click="formatDocument"
          >{{ $t('common:format') }}</el-button
        >
        <el-button
          type="text"
          size="mini"
          icon="el-icon-full-screen"
          :aria-label="
            $t('components:editor.toggleLabel', {
              action: expanded ? $t('common:expression.collapse') : $t('common:expression.expand'),
              label,
            })
          "
          :aria-expanded="expanded"
          @click="expanded = !expanded"
          >{{
            expanded ? $t('common:expression.collapse') : $t('common:expression.expand')
          }}</el-button
        >
      </div>
    </div>
    <div
      class="json-editor__body"
      :style="{ height: expanded ? '360px' : '100px' }"
    >
      <div
        v-if="!loadFailed"
        ref="editorRef"
        class="json-editor__canvas"
      />
      <div
        v-if="!editorReady && !loadFailed"
        class="json-editor__loading"
        role="status"
      >
        {{ $t('common:loadingEditor') }}
      </div>
      <el-input
        v-if="loadFailed"
        :value="value"
        type="textarea"
        :rows="expanded ? 16 : 4"
        :aria-label="displayLabel"
        @input="updateValue"
        @blur="validateForm"
      />
    </div>
    <div class="json-editor__footer">
      <span
        v-if="validation.valid"
        class="json-editor__valid"
        role="status"
        >{{ $t('common:validFormat') }}</span
      >
      <button
        v-else
        type="button"
        class="json-editor__error"
        @click="revealError"
      >
        <i
          class="el-icon-warning"
          aria-hidden="true"
        ></i>
        <span>{{ errorLocation }}{{ validation.message }}</span>
      </button>
      <span
        v-if="validation.valid"
        class="json-editor__hint"
        >{{
          loadFailed
            ? $t('common:expression.failedToLoadTheEditorPlainTextInputIsAvailable')
            : $t('common:expression.tabToChangeFocusAltShiftFToFormat')
        }}</span
      >
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, inject, markRaw } from 'vue'
import type { editor, IDisposable } from 'monaco-editor'
interface EditorState {
  editor?: editor.IStandaloneCodeEditor
  model?: editor.ITextModel
  themeObserver?: MutationObserver
  disposed: boolean
  listeners: IDisposable[]
}
import { t } from '@/i18n/adapter'

import { loadMonaco } from '@/utils/monaco'
export default defineComponent({
  name: 'JsonEditor',
  props: {
    value: {
      type: String,
      default: '',
    },
    label: {
      type: String,
      default: '',
    },
    valueType: {
      type: String,
      default: 'object',
    },
    validate: {
      type: Function,
      default: (value: string) => JSON.parse(value),
    },
  },
  setup() {
    const formItem = inject<{
      validateState: string
      validate(trigger: string, done: () => void): void
    } | null>('elFormItem', null)
    return { formItem, runtime: markRaw<EditorState>({ disposed: false, listeners: [] }) }
  },
  data() {
    return {
      editorReady: false,
      loadFailed: false,
      expanded: false,
      firstMarker: undefined as editor.IMarker | undefined,
    }
  },
  computed: {
    displayLabel() {
      return this.label || t('common:jSONParameters')
    },
    validation() {
      try {
        this.validate(this.value)
        return {
          valid: true,
        }
      } catch (error) {
        return {
          valid: false,
          message: error instanceof Error ? error.message : String(error),
        }
      }
    },
    errorLocation() {
      return this.firstMarker
        ? t('file:interface.lineValueColumnValue', {
            value0: this.firstMarker.startLineNumber,
            value1: this.firstMarker.startColumn,
          })
        : ''
    },
  },
  watch: {
    value(value: string) {
      if (this.runtime.model && this.runtime.model.getValue() !== value) {
        this.runtime.model.setValue(value)
      }
    },
  },
  async mounted() {
    try {
      const monaco = await loadMonaco()
      if (this.runtime.disposed) return
      const model = (this.runtime.model = monaco.editor.createModel(this.value, 'json'))
      this.runtime.model.updateOptions({
        tabSize: 2,
        insertSpaces: true,
      })
      this.runtime.editor = monaco.editor.create(this.$refs.editorRef as HTMLElement, {
        model: this.runtime.model,
        ariaLabel: this.displayLabel,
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
      this.runtime.listeners.push(
        this.runtime.editor.onDidChangeModelContent(() =>
          this.updateValue(this.runtime.model?.getValue() ?? '')
        )
      )
      this.runtime.listeners.push(this.runtime.editor.onDidBlurEditorText(this.validateForm))
      this.runtime.listeners.push(
        monaco.editor.onDidChangeMarkers((resources) => {
          if (resources.some((resource) => resource.toString() === model.uri.toString())) {
            this.firstMarker = monaco.editor
              .getModelMarkers({
                resource: model.uri,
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
      this.runtime.themeObserver = new MutationObserver(this.updateTheme)
      this.runtime.themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      })
      this.editorReady = true
    } catch {
      if (!this.runtime.disposed) this.loadFailed = true
    }
  },
  beforeDestroy() {
    this.runtime.disposed = true
    this.runtime.themeObserver?.disconnect()
    this.runtime.listeners.forEach((listener) => listener.dispose())
    this.runtime.editor?.dispose()
    this.runtime.model?.dispose()
  },
  methods: {
    /** 同步输入内容，修正后及时清除表单错误 */
    updateValue(value: string) {
      this.$emit('input', value)
      if (this.formItem?.validateState === 'error') {
        this.$nextTick(this.validateForm)
      }
    },
    /** 与所在表单共用字段校验 */
    validateForm() {
      if (this.formItem) this.formItem.validate('blur', () => {})
    },
    /** 格式化当前文档，保留编辑器撤销记录 */
    async formatDocument() {
      if (!this.runtime.editor || !this.validation.valid) return
      await this.runtime.editor.getAction('editor.action.formatDocument')?.run()
      this.runtime.editor.focus()
    },
    /** 定位JSON语法错误，容器类型错误定位到文档开头 */
    revealError() {
      const marker = this.firstMarker
      const position = {
        lineNumber: marker?.startLineNumber || 1,
        column: marker?.startColumn || 1,
      }
      this.runtime.editor?.setPosition(position)
      this.runtime.editor?.revealPositionInCenter(position)
      this.runtime.editor?.focus()
    },
    /** 跟随页面亮暗主题切换 */
    updateTheme() {
      this.runtime.editor?.updateOptions({
        theme: document.documentElement.classList.contains('dark') ? 'vs-dark' : 'vs',
      })
    },
  },
})
</script>

<style scoped>
.json-editor {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  line-height: 1.5;
}
.json-editor:focus-within {
  border-color: #409eff;
}
.json-editor.has-error {
  border-color: #f56c6c;
}
.json-editor__toolbar,
.json-editor__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 6px 10px;
  background: #f5f7fa;
}
.json-editor__toolbar {
  border-bottom: 1px solid #ebeef5;
}
.json-editor__type {
  color: #606266;
  font-family: inherit;
  font-size: 12px;
}
.json-editor__actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.json-editor__actions .el-button + .el-button {
  margin-left: 0;
}
.json-editor__body {
  position: relative;
}
.json-editor__canvas {
  width: 100%;
  height: 100%;
}
.json-editor__loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #909399;
}
.json-editor__footer {
  border-top: 1px solid #ebeef5;
  font-size: 12px;
}
.json-editor__valid {
  color: #67c23a;
}
.json-editor__hint {
  color: #909399;
}
.json-editor__error {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #f56c6c;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.json-editor__error:focus-visible {
  outline: 2px solid #409eff;
  outline-offset: 2px;
}
</style>
