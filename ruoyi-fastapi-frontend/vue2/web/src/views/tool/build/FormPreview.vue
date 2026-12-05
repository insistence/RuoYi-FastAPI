<template>
  <el-dialog
    :visible.sync="visible"
    :title="$t('tool:builder.previewTitle')"
    custom-class="builder-preview-dialog"
    width="min(900px, calc(100% - 24px))"
    append-to-body
    @closed="$emit('close')"
  >
    <el-form
      ref="form"
      :key="revision"
      v-bind="{ novalidate: true }"
      :model="values"
      :rules="rules"
      :label-width="config.labelWidth + 'px'"
      :label-position="config.labelPosition"
      :size="config.size"
      :data-preview-size="config.size"
      :disabled="config.disabled"
      @submit.native.prevent="submit"
    >
      <el-row :gutter="config.gutter">
        <PreviewField
          v-for="field in fields"
          :key="field.formId"
          :field="field"
          :values="values"
        />
      </el-row>
      <el-form-item v-if="config.formBtns">
        <el-button
          type="primary"
          native-type="submit"
          >{{ $t('tool:builder.previewSubmit') }}</el-button
        >
        <el-button @click="reset">{{ $t('tool:builder.previewReset') }}</el-button>
      </el-form-item>
    </el-form>
    <pre
      v-if="result"
      class="preview-result"
      aria-live="polite"
      >{{ result }}</pre>
  </el-dialog>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ElForm } from 'element-ui/types/form'
import type { FieldConfig, FormConfig } from '@/types/utils/generator/types'
import { t } from '@/i18n/adapter'
import { deepClone } from '@/utils/index'
import PreviewField from './PreviewField.vue'
import { flattenFields } from './draft'

const props = defineProps<{ fields: FieldConfig[]; config: FormConfig }>()
defineEmits<{ (event: 'close'): void }>()
const visible = ref(true)
const form = ref<ElForm>()
const revision = ref(0)
const result = ref('')
const fieldsWithModel = flattenFields(props.fields).filter(
  (field): field is FieldConfig & { vModel: string } => !!field.vModel
)
const defaults = Object.fromEntries(
  fieldsWithModel.map((field) => [field.vModel, field.defaultValue])
)
const values = ref<Record<string, FieldConfig['defaultValue']>>(deepClone(defaults))
const rules = computed(() =>
  Object.fromEntries(
    fieldsWithModel.map((field) => {
      const required = field.required
        ? [
            {
              required: true,
              message: t('tool:builder.previewRequired', { label: field.label || field.vModel }),
            },
          ]
        : []
      const patterns = (field.regList || [])
        .filter((rule) => rule.pattern)
        .map((rule) => {
          const literal = rule.pattern.match(/^\/(.*)\/([a-z]*)$/)
          try {
            return {
              pattern: new RegExp(literal?.[1] ?? rule.pattern, literal?.[2]),
              message: rule.message,
            }
          } catch {
            return {
              validator: (_: unknown, __: unknown, callback: (error?: Error) => void) =>
                callback(new Error(t('tool:builder.invalidPattern'))),
            }
          }
        })
      return [field.vModel, [...required, ...patterns]]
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
