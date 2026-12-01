<template>
  <el-col
    :span="element.span"
    :class="className"
    @click.stop="activeItem(element)"
  >
    <el-form-item
      :label="element.label"
      :label-width="element.labelWidth ? element.labelWidth + 'px' : undefined"
      :required="element.required"
      v-if="element.layout === 'colFormItem'"
    >
      <render
        :key="element.tag"
        :conf="element"
        v-model="element.defaultValue"
      />
    </el-form-item>
    <el-row
      :gutter="element.gutter"
      :class="element.class"
      @click.stop="activeItem(element)"
      v-else
    >
      <span class="component-name"> {{ element.componentName }} </span>
      <draggable
        group="componentsGroup"
        :animation="340"
        :list="element.children"
        class="drag-wrapper"
        item-key="label"
        :component-data="getComponentData()"
      >
        <template #item="scoped">
          <draggable-item
            :key="scoped.element.renderKey"
            :drawing-list="element.children ?? []"
            :element="scoped.element"
            :index="index"
            :active-id="activeId"
            :form-conf="formConf"
            @activeItem="activeItem(scoped.element)"
            @copyItem="copyItem(scoped.element, element.children)"
            @deleteItem="deleteItem(scoped.index, element.children)"
          />
        </template>
      </draggable>
    </el-row>
    <span
      class="drawing-item-copy"
      :title="$t('monitor:copy')"
      @click.stop="copyItem(element)"
    >
      <el-icon><CopyDocument /></el-icon>
    </span>
    <span
      class="drawing-item-delete"
      :title="$t('system:delete')"
      @click.stop="deleteItem(index)"
    >
      <el-icon><Delete /></el-icon>
    </span>
  </el-col>
</template>
<script setup lang="ts" name="DraggableItem">
import type { FieldConfig, FormConfig } from '@/types/utils/generator/types'
import { FieldDraggable as draggable } from '@/utils/generator/draggable'
import render from '@/utils/generator/render'

const props = defineProps<{
  element: FieldConfig
  index: number
  drawingList: FieldConfig[]
  activeId?: number
  formConf: FormConfig
}>()
const className = ref('')
const emits = defineEmits<{
  activeItem: [item: FieldConfig]
  copyItem: [item: FieldConfig, parent: FieldConfig[]]
  deleteItem: [index: number, parent: FieldConfig[]]
}>()

function activeItem(item: FieldConfig) {
  emits('activeItem', item)
}
function copyItem(item: FieldConfig, parent = props.drawingList) {
  emits('copyItem', item, parent)
}
function deleteItem(index: number, parent = props.drawingList) {
  emits('deleteItem', index, parent)
}

function getComponentData() {
  return {
    gutter: props.element.gutter,
    justify: props.element.justify,
    align: props.element.align,
  }
}

watch(
  () => props.activeId,
  (val) => {
    className.value =
      (props.element.layout === 'rowFormItem' ? 'drawing-row-item' : 'drawing-item') +
      (val === props.element.formId ? ' active-from-item' : '')
    if (props.formConf.unFocusedComponentBorder) {
      className.value += ' unfocus-bordered'
    }
  },
  { immediate: true }
)
</script>
