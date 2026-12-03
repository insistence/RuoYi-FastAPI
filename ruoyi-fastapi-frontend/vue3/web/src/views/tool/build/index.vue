<template>
  <div class="container form-builder">
    <div class="left-board">
      <div class="logo-wrapper">
        <div class="logo">
          <img
            :src="logo"
            alt="logo"
          />
          {{ $t('tools:builder.title') }}
        </div>
      </div>
      <el-scrollbar class="left-scrollbar">
        <div class="components-list">
          <div class="components-title">
            <svg-icon icon-class="component" />{{ $t('tools:inputComponents') }}
          </div>
          <draggable
            class="components-draggable"
            :list="inputComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            @end="onEnd"
            item-key="label"
          >
            <template #item="{ element, index }">
              <button
                type="button"
                :key="index"
                class="components-item"
                @click="addComponent(element)"
              >
                <span class="components-body">
                  <svg-icon :icon-class="element.tagIcon" />
                  {{ element.label }}
                </span>
              </button>
            </template>
          </draggable>
          <div class="components-title">
            <svg-icon icon-class="component" />{{ $t('tools:selectionComponents') }}
          </div>
          <draggable
            class="components-draggable"
            :list="selectComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            @end="onEnd"
            item-key="label"
          >
            <template #item="{ element, index }">
              <button
                type="button"
                :key="index"
                class="components-item"
                @click="addComponent(element)"
              >
                <span class="components-body">
                  <svg-icon :icon-class="element.tagIcon" />
                  {{ element.label }}
                </span>
              </button>
            </template>
          </draggable>
          <div class="components-title">
            <svg-icon icon-class="component" />{{ $t('tools:layoutComponents') }}
          </div>
          <draggable
            class="components-draggable"
            :list="layoutComponents"
            :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
            :clone="cloneComponent"
            draggable=".components-item"
            :sort="false"
            @end="onEnd"
            item-key="label"
          >
            <template #item="{ element, index }">
              <button
                type="button"
                :key="index"
                class="components-item"
                @click="addComponent(element)"
              >
                <span class="components-body">
                  <svg-icon :icon-class="element.tagIcon" />
                  {{ element.label }}
                </span>
              </button>
            </template>
          </draggable>
        </div>
      </el-scrollbar>
    </div>
    <div class="center-board">
      <div class="action-bar management-actions">
        <el-button
          icon="Download"
          type="warning"
          text
          @click="download"
          >{{ $t('tools:exportVueFile') }}</el-button
        >
        <el-button
          class="copy-btn-main"
          icon="DocumentCopy"
          type="primary"
          text
          @click="copy"
          >{{ $t('tools:copyCode') }}</el-button
        >
        <el-button
          icon="View"
          type="primary"
          text
          @click="showPreview = true"
          >{{ $t('tools:builder.preview') }}</el-button
        >
        <el-button
          icon="Delete"
          text
          @click="empty"
          type="danger"
          >{{ $t('monitor:clear') }}</el-button
        >
      </div>
      <el-scrollbar class="center-scrollbar">
        <el-row
          class="center-board-row"
          :gutter="formConf.gutter"
        >
          <el-form
            :size="formConf.size"
            :label-position="formConf.labelPosition"
            :disabled="formConf.disabled"
            :label-width="formConf.labelWidth + 'px'"
          >
            <draggable
              class="drawing-board"
              :list="drawingList"
              :animation="340"
              group="componentsGroup"
              item-key="label"
            >
              <template #item="{ element, index }">
                <draggable-item
                  :key="element.renderKey"
                  :drawing-list="drawingList"
                  :element="element"
                  :index="index"
                  :active-id="activeId"
                  :form-conf="formConf"
                  @activeItem="activeFormItem"
                  @copyItem="drawingItemCopy"
                  @deleteItem="drawingItemDelete"
                />
              </template>
            </draggable>
            <div
              v-show="!drawingList.length"
              class="empty-info"
            >
              {{ $t('tools:dragOrClickComponentsOnTheLeftToDesignYour') }}
            </div>
          </el-form>
        </el-row>
      </el-scrollbar>
    </div>
    <right-panel
      :active-data="activeData"
      :form-conf="formConf"
      :show-field="!!drawingList.length"
      @tag-change="tagChange"
    />

    <FormPreview
      v-if="showPreview"
      :fields="drawingList"
      :config="formConf"
      @close="showPreview = false"
    />
    <code-type-dialog
      v-model="dialogVisible"
      :title="$t('tools:chooseGenerationType')"
      :showFileName="showFileName"
      @confirm="generate"
    />
    <input
      id="copyNode"
      type="hidden"
    />
  </div>
</template>

<script setup lang="ts">
import type { SortableEvent } from 'sortablejs'
import type {
  FieldConfig,
  GenerationConfig,
  GenerationOptions,
} from '@/types/utils/generator/types'

import { t } from '@/i18n/adapter'
import { FieldDraggable as draggable } from '@/utils/generator/draggable'
import ClipboardJS from 'clipboard'
import beautifier from 'js-beautify'
import logo from '@/assets/logo/logo.png'
import {
  inputComponents,
  selectComponents,
  layoutComponents,
  formConf as formConfData,
} from '@/utils/generator/config'
import { beautifierConf, deepClone } from '@/utils/index'
import { drawingDefaultValue, initDrawingDefaultValue } from '@/utils/generator/drawingDefault'
import { makeUpHtml, vueTemplate, vueScript, cssStyle } from '@/utils/generator/html'
import { makeUpJs } from '@/utils/generator/js'
import { makeUpCss } from '@/utils/generator/css'
import Download from '@/plugins/download'
import modal from '@/plugins/modal'
import { ElNotification } from 'element-plus'
import DraggableItem from './DraggableItem.vue'
import RightPanel from './RightPanel.vue'
import CodeTypeDialog from './CodeTypeDialog.vue'
import { onMounted, watch } from 'vue'
import FormPreview from './FormPreview.vue'
import { draftKey, flattenFields, restoreDraft } from './draft'

initDrawingDefaultValue()

const draft = restoreDraft(deepClone(drawingDefaultValue), deepClone(formConfData))
const drawingList = ref(draft.fields)
const showPreview = ref(false)
const dialogVisible = ref(false)
const showFileName = ref(false)
const operationType = ref('')
const idGlobal = ref(
  flattenFields(draft.fields).reduce((max, field) => Math.max(max, field.formId ?? 0), 100)
)
const activeData = ref(drawingList.value[0] ?? deepClone(drawingDefaultValue[0]))
const activeId = ref(drawingList.value[0]?.formId)
const generateConf = ref<GenerationOptions>()
const formConf = ref(draft.config)
watch(
  [drawingList, formConf],
  ([fields, config]) => {
    try {
      localStorage.setItem(draftKey, JSON.stringify({ fields, config }))
    } catch {
      // Keep the current draft usable when browser storage is unavailable.
    }
  },
  { deep: true }
)
let oldActiveId: number | undefined
let tempActiveData: FieldConfig | undefined

function activeFormItem(element: FieldConfig) {
  activeData.value = element
  activeId.value = element.formId
}
function copy() {
  dialogVisible.value = true
  showFileName.value = false
  operationType.value = 'copy'
}
function download() {
  dialogVisible.value = true
  showFileName.value = true
  operationType.value = 'download'
}
function empty() {
  modal.confirm(t('tools:builder.clearConfirm')).then(() => {
    idGlobal.value = 100
    drawingList.value = []
    activeId.value = undefined
  })
}

function onEnd(obj: SortableEvent) {
  if (obj.from !== obj.to && tempActiveData) {
    activeData.value = tempActiveData
    activeId.value = idGlobal.value
  }
}

function addComponent(item: FieldConfig) {
  const clone = cloneComponent(item)
  drawingList.value.push(clone)
  activeFormItem(clone)
}

function cloneComponent(origin: FieldConfig): FieldConfig {
  const clone = deepClone(origin)
  clone.formId = ++idGlobal.value
  clone.span = formConf.value.span
  clone.renderKey = +new Date() // 改变renderKey后可以实现强制更新组件
  if (!clone.layout) clone.layout = 'colFormItem'
  if (clone.layout === 'colFormItem') {
    clone.vModel = `field${idGlobal.value}`
    if (clone.placeholder !== undefined) {
      clone.placeholder = ['select', 'cascader', 'time', 'date'].includes(clone.tagIcon)
        ? t('tools:builder.chooseField', { label: clone.label })
        : t('tools:builder.enterField', { label: clone.label })
    }
    tempActiveData = clone
  } else if (clone.layout === 'rowFormItem') {
    delete clone.label
    clone.componentName = `row${idGlobal.value}`
    clone.gutter = formConf.value.gutter
    tempActiveData = clone
  }
  return clone
}

function drawingItemCopy(item: FieldConfig, parent: FieldConfig[]) {
  const clone = createIdAndKey(deepClone(item))
  parent.push(clone)
  activeFormItem(clone)
}

function createIdAndKey(item: FieldConfig): FieldConfig {
  item.formId = ++idGlobal.value
  item.renderKey = +new Date()
  if (item.layout === 'colFormItem') {
    item.vModel = `field${idGlobal.value}`
  } else if (item.layout === 'rowFormItem') {
    item.componentName = `row${idGlobal.value}`
  }
  if (Array.isArray(item.children)) {
    item.children = item.children.map((childItem) => createIdAndKey(childItem))
  }
  return item
}

function drawingItemDelete(index: number, parent: FieldConfig[]) {
  parent.splice(index, 1)
  nextTick(() => {
    const len = drawingList.value.length
    if (len) {
      activeFormItem(drawingList.value[len - 1])
    }
  })
}

function tagChange(newTag: FieldConfig) {
  newTag = cloneComponent(newTag)
  newTag.vModel = activeData.value.vModel
  newTag.formId = activeId.value
  newTag.span = activeData.value.span
  delete activeData.value.tag
  activeData.value.tagIcon = newTag.tagIcon
  delete activeData.value.document
  Object.keys(newTag).forEach((key) => {
    if (
      activeData.value[key] !== undefined &&
      typeof activeData.value[key] === typeof newTag[key]
    ) {
      newTag[key] = activeData.value[key]
    }
  })
  activeData.value = newTag
  updateDrawingList(newTag, drawingList.value)
}

function updateDrawingList(newTag: FieldConfig, list: FieldConfig[]) {
  const index = list.findIndex((item) => item.formId === activeId.value)
  if (index > -1) {
    list.splice(index, 1, newTag)
  } else {
    list.forEach((item) => {
      if (Array.isArray(item.children)) updateDrawingList(newTag, item.children)
    })
  }
}
function generate(data: GenerationOptions) {
  generateConf.value = data
  nextTick(() => {
    switch (operationType.value) {
      case 'copy':
        execCopy()
        break
      case 'download':
        execDownload(data)
        break
      default:
        break
    }
  })
}

function execDownload(data: GenerationOptions) {
  const codeStr = generateCode()
  const blob = new Blob([codeStr], { type: 'text/plain;charset=utf-8' })
  Download.saveAs(blob, data.fileName || 'form.vue')
}

function execCopy() {
  document.getElementById('copyNode')?.click()
}
function generateCode() {
  const type = generateConf.value?.type ?? 'file'
  const formData: GenerationConfig = { ...formConf.value, fields: drawingList.value }
  const script = vueScript(makeUpJs(formData, type))
  const html = vueTemplate(makeUpHtml(formData, type))
  const css = cssStyle(makeUpCss(formData))
  return beautifier.html(html + script + css, beautifierConf.html)
}
watch(
  () => activeData.value.label,
  (val, oldVal) => {
    if (
      activeData.value.placeholder === undefined ||
      !activeData.value.tag ||
      oldActiveId !== activeId.value
    ) {
      return
    }
    activeData.value.placeholder =
      activeData.value.placeholder.replace(oldVal ?? '', '') + (val ?? '')
  }
)
watch(
  activeId,
  (val) => {
    oldActiveId = val
  },
  { immediate: true }
)

let clipboard: ClipboardJS | null = null
onMounted(() => {
  clipboard = new ClipboardJS('#copyNode', {
    text: (trigger) => {
      const codeStr = generateCode()
      ElNotification({
        get title() {
          return t('system:success')
        },
        get message() {
          return t('tools:builder.copied')
        },
        type: 'success',
      })
      return codeStr
    },
  })
  clipboard.on('error', (e) => {
    modal.msgError(t('tools:builder.copyFailed'))
  })
})
onUnmounted(() => {
  clipboard?.destroy()
})
</script>

<style lang="scss">
$lighterBlue: #409eff;

.container.form-builder {
  position: relative;
  width: 100%;
  background-color: var(--el-bg-color-overlay);
  height: var(--shell-content-height);
  overflow: hidden;

  .left-board {
    width: 260px;
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    display: flex;
    flex-direction: column;

    .logo-wrapper {
      flex: none;
      position: relative;
      height: 42px;
      border-bottom: 1px solid var(--el-border-color-extra-light);
      box-sizing: border-box;

      .logo {
        position: absolute;
        left: 12px;
        top: 6px;
        line-height: 30px;
        color: #00afff;
        font-weight: 600;
        font-size: 17px;
        white-space: nowrap;

        > img {
          width: 30px;
          height: 30px;
          vertical-align: top;
        }

        .github {
          display: inline-block;
          vertical-align: sub;
          margin-left: 15px;

          > img {
            height: 22px;
          }
        }
      }
    }

    .left-scrollbar {
      flex: 1;
      min-height: 0;

      .el-scrollbar__wrap {
        box-sizing: border-box;
        overflow-x: hidden !important;
        margin-bottom: 0 !important;

        .components-list {
          padding: 8px;
          box-sizing: border-box;
          height: 100%;

          .components-title {
            font-size: 14px;
            // color: #222;
            margin: 6px 2px;

            .svg-icon {
              // color: #666;
              font-size: 18px;
              margin-right: 5px;
            }
          }

          .components-draggable {
            padding-bottom: 20px;
            display: grid;
            grid-template-columns: repeat(var(--palette-columns, 2), minmax(0, 1fr));
            gap: 5px;

            .components-item {
              display: block;
              min-width: 0;
              width: 100%;
              margin: 0;
              transition: transform 0ms !important;
              padding: 0;
              border: 0;
              border-radius: 3px;
              color: inherit;
              background: transparent;
              text-align: start;
              font: inherit;
              &:focus-visible {
                outline: 2px solid var(--ui-focus-ring);
              }

              .components-body {
                display: block;
                padding: 8px 10px;
                background: var(--el-border-color-extra-light);
                font-size: 12px;
                cursor: move;
                border: 1px dashed var(--el-border-color-extra-light);
                border-radius: 3px;

                .svg-icon {
                  // color: #777;
                  font-size: 15px;
                  margin-right: 5px;
                }

                &:hover {
                  border: 1px dashed #787be8;
                  color: #787be8;

                  .svg-icon {
                    color: #787be8;
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  .center-board {
    height: 100%;
    display: flex;
    flex-direction: column;
    width: auto;
    margin: 0 350px 0 260px;
    box-sizing: border-box;

    .action-bar {
      flex: none;
      position: relative;
      height: 42px;
      padding: 0 15px;
      box-sizing: border-box;
      border: 1px solid var(--el-border-color-extra-light);
      border-top: none;
      border-left: none;
      display: flex;
      align-items: center;
      justify-content: flex-end;

      gap: var(--ui-action-gap);
      .el-button {
        margin: 0;
      }
    }

    .center-scrollbar {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      border-left: 1px solid var(--el-border-color-extra-light);
      border-right: 1px solid var(--el-border-color-extra-light);
      box-sizing: border-box;

      .el-scrollbar__view {
        min-height: 100%;
        display: flex;
        flex-direction: column;
        overflow-x: hidden;
      }

      .center-board-row {
        flex: 1;
        padding: 12px 12px 15px 12px;
        box-sizing: border-box;

        & > .el-form {
          display: flex;
          flex-direction: column;
          min-width: 0;
          flex: 1;

          .drawing-board {
            flex: 1;
            position: relative;

            .components-body {
              padding: 0;
              margin: 0;
              font-size: 0;
            }

            .sortable-ghost {
              position: relative;
              display: block;
              overflow: hidden;

              &::before {
                content: ' ';
                position: absolute;
                left: 0;
                right: 0;
                top: 0;
                height: 3px;
                background: rgb(89, 89, 223);
                z-index: 2;
              }
            }

            .components-item.sortable-ghost {
              width: 100%;
              height: 60px;
              background: var(--el-border-color-extra-light);
            }

            .active-from-item {
              & > .el-form-item {
                background: var(--el-border-color-extra-light);
                border-radius: 6px;
              }

              & > .drawing-item-copy,
              & > .drawing-item-delete {
                display: initial;
              }

              & > .component-name {
                color: $lighterBlue;
              }

              .el-input__wrapper {
                box-shadow: 0 0 0 1px var(--el-input-hover-border-color) inset;
              }
            }

            .el-form-item {
              margin-bottom: 15px;
            }
          }

          .drawing-item {
            position: relative;
            cursor: move;

            &.unfocus-bordered:not(.activeFromItem) > div:first-child {
              border: 1px dashed #ccc;
            }

            .el-form-item {
              padding: 12px 10px;
            }
          }

          .drawing-row-item {
            position: relative;
            cursor: move;
            box-sizing: border-box;
            border: 1px dashed #ccc;
            border-radius: 3px;
            padding: 0 2px;
            margin-bottom: 15px;

            .drawing-row-item {
              margin-bottom: 2px;
            }

            .el-col {
              margin-top: 22px;
            }

            .el-form-item {
              margin-bottom: 0;
            }

            .drag-wrapper {
              min-height: 80px;
              flex: 1;
              display: flex;
              flex-wrap: wrap;
            }

            &.active-from-item {
              border: 1px dashed $lighterBlue;
            }

            .component-name {
              position: absolute;
              top: 0;
              left: 0;
              font-size: 12px;
              color: #bbb;
              display: inline-block;
              padding: 0 6px;
            }
          }

          .drawing-item,
          .drawing-row-item {
            &:hover {
              & > .el-form-item {
                background: var(--el-border-color-extra-light);
                border-radius: 6px;
              }

              & > .drawing-item-copy,
              & > .drawing-item-delete {
                display: initial;
              }
            }

            & > .drawing-item-copy,
            & > .drawing-item-delete {
              display: none;
              position: absolute;
              top: -10px;
              width: 22px;
              height: 22px;
              line-height: 22px;
              text-align: center;
              border-radius: 50%;
              font-size: 12px;
              border: 1px solid;
              cursor: pointer;
              z-index: 1;
            }

            & > .drawing-item-copy {
              right: 56px;
              border-color: $lighterBlue;
              color: $lighterBlue;
              background: #fff;

              &:hover {
                background: $lighterBlue;
                color: #fff;
              }
            }

            & > .drawing-item-delete {
              right: 24px;
              border-color: #f56c6c;
              color: #f56c6c;
              background: #fff;

              &:hover {
                background: #f56c6c;
                color: #fff;
              }
            }
          }

          .empty-info {
            position: absolute;
            top: 46%;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 18px;
            color: #ccb1ea;
            letter-spacing: 4px;
          }
        }
      }
    }
  }
}
@media (max-width: 850px) {
  .container.form-builder {
    --palette-columns: 4;
    display: flex;
    flex-direction: column;
    height: auto;
    overflow: visible;

    .left-board,
    .center-board,
    .right-board {
      position: relative;
      inset: auto;
      margin: 0;
      width: 100%;
      min-width: 0;
      height: auto;
    }
    .left-scrollbar,
    .center-board .center-scrollbar,
    .right-board .field-box {
      flex: none;
      height: auto;
    }
    .center-board .action-bar {
      flex-wrap: wrap;
      justify-content: flex-start;
      height: auto;
      min-height: 42px;
      padding: 5px 8px;
      .el-button {
        padding-inline: 6px;
      }
    }
    .center-board .drawing-board {
      min-height: 340px;
    }
    .center-board .center-scrollbar .center-board-row {
      margin-inline: 0 !important;
    }
  }
}
@media (max-width: 480px) {
  .container.form-builder {
    --palette-columns: 3;
  }
}
</style>
