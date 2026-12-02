<template>
  <el-col
    :xs="24"
    :sm="field.span || 24"
  >
    <el-row
      v-if="field.layout === 'rowFormItem'"
      :type="field.type === 'flex' ? 'flex' : undefined"
      :gutter="field.gutter"
      :align="field.align"
      :justify="field.justify"
    >
      <PreviewField
        v-for="child in field.children"
        :key="child.formId"
        :field="child"
        :values="values"
      />
    </el-row>
    <el-form-item
      v-else
      :label="field.label"
      :prop="field.vModel"
      :label-width="field.labelWidth == null ? undefined : field.labelWidth + 'px'"
    >
      <el-upload
        v-if="field.tag === 'el-upload'"
        action="#"
        :auto-upload="false"
        :accept="field.accept"
        :multiple="field.multiple"
        :disabled="field.disabled"
        :on-change="updateFiles"
        :on-remove="updateFiles"
      >
        <el-button :disabled="field.disabled">{{ field.buttonText }}</el-button>
      </el-upload>
      <Render
        v-else
        :conf="control"
        @input="updateValue"
      />
    </el-form-item>
  </el-col>
</template>
<script lang="ts">
export default { name: 'PreviewField' }
</script>
<script setup lang="ts">
import { computed, set } from 'vue'
import type { FieldConfig } from '@/types/utils/generator/types'
import Render from '@/utils/generator/render'

const props = defineProps<{
  field: FieldConfig
  values: Record<string, FieldConfig['defaultValue']>
}>()
const control = computed(() =>
  props.field.vModel
    ? { ...props.field, defaultValue: props.values[props.field.vModel] }
    : props.field
)
function updateValue(value: FieldConfig['defaultValue']) {
  if (props.field.vModel) set(props.values, props.field.vModel, value)
}
function updateFiles(_file: unknown, files: { name: string }[]) {
  updateValue(files.map((file) => file.name))
}
</script>
