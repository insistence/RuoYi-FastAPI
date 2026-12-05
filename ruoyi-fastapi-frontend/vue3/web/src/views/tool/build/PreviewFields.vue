<template>
  <el-col
    v-for="field in fields"
    :key="field.formId"
    :xs="24"
    :sm="field.span ?? 24"
  >
    <el-row
      v-if="field.layout === 'rowFormItem'"
      :gutter="field.gutter"
      :align="field.align"
      :justify="field.justify"
    >
      <PreviewFields
        :fields="field.children ?? []"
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
        v-if="field.tag === 'el-upload' && field.vModel"
        action="#"
        :auto-upload="false"
        :accept="field.accept"
        :multiple="field.multiple"
        :disabled="field.disabled"
        :on-change="(_, files) => (values[field.vModel!] = files.map((file) => file.name))"
        :on-remove="(_, files) => (values[field.vModel!] = files.map((file) => file.name))"
      >
        <el-button>{{ field.buttonText }}</el-button>
      </el-upload>
      <Render
        v-else-if="field.vModel"
        :conf="field"
        v-model="values[field.vModel]"
      />
      <Render
        v-else
        :conf="field"
      />
    </el-form-item>
  </el-col>
</template>
<script setup lang="ts">
import type { FieldConfig } from '@/types/utils/generator/types'
import Render from '@/utils/generator/render'
defineProps<{ fields: FieldConfig[]; values: Record<string, FieldConfig['defaultValue']> }>()
</script>
