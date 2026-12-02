<template>
  <el-dialog
    v-model="visible"
    :title="$t('tools:builder.previewTitle')"
    width="900px"
    append-to-body
    @closed="$emit('close')"
    class="builder-preview-dialog"
  >
    <el-form
      v-bind="{ novalidate: true }"
      ref="form"
      :key="revision"
      :model="values"
      :rules="rules"
      :label-width="config.labelWidth + 'px'"
      :label-position="config.labelPosition"
      :size="config.size"
      :disabled="config.disabled"
      @submit.prevent="submit"
    >
      <el-row :gutter="config.gutter">
        <PreviewFields
          :fields="fields"
          :values="values"
        />
      </el-row>
      <el-form-item v-if="config.formBtns">
        <el-button
          type="primary"
          native-type="submit"
          >{{ $t('tools:builder.submit') }}</el-button
        >
        <el-button @click="reset">{{ $t('tools:builder.reset') }}</el-button>
      </el-form-item>
    </el-form>
    <pre
      v-if="result"
      class="preview-result"
      >{{ result }}</pre>
  </el-dialog>
</template>
<script setup lang="ts">
import type { FormInstance, FormRules, FormItemRule } from 'element-plus'
import type { FieldConfig, FormConfig } from '@/types/utils/generator/types'
import { t } from '@/i18n/adapter'
import { deepClone } from '@/utils/index'
import PreviewFields from './PreviewFields.vue'
import { flattenFields } from './draft'

const props = defineProps<{ fields: FieldConfig[]; config: FormConfig }>()
defineEmits<{ close: [] }>()
const visible = ref(true)
const form = ref<FormInstance>()
const revision = ref(0)
const result = ref('')
const fieldsWithModel = flattenFields(props.fields).filter(
  (field): field is FieldConfig & { vModel: string } => !!field.vModel
)
const defaults = Object.fromEntries(
  fieldsWithModel.map((field) => [field.vModel, field.defaultValue])
)
const values = ref<Record<string, FieldConfig['defaultValue']>>(deepClone(defaults))
const rules = computed<FormRules>(() =>
  Object.fromEntries(
    fieldsWithModel.map((field) => {
      const fieldRules: FormItemRule[] = []
      if (field.required)
        fieldRules.push({
          required: true,
          message: t('tools:builder.required', { label: field.label ?? field.vModel }),
        })
      for (const rule of field.regList ?? []) {
        if (!rule.pattern) continue
        const literal = rule.pattern.match(/^\/(.*)\/([a-z]*)$/)
        try {
          fieldRules.push({
            pattern: new RegExp(literal?.[1] ?? rule.pattern, literal?.[2]),
            message: rule.message,
          })
        } catch {
          fieldRules.push({
            validator: (_, __, callback) =>
              callback(new Error(rule.message || t('tools:builder.invalidPattern'))),
          })
        }
      }
      return [field.vModel, fieldRules]
    })
  )
)
async function submit() {
  result.value = ''
  if (await form.value?.validate().catch(() => false))
    result.value = JSON.stringify(values.value, null, 2)
}
function reset() {
  values.value = deepClone(defaults)
  revision.value++
  result.value = ''
}
</script>
<style scoped>
.preview-result {
  margin: 16px 0 0;
  padding: 12px;
  overflow: auto;
  background: var(--ui-control-bg);
  color: var(--ui-text);
}
</style>
