<template>
  <el-dialog
    :title="title"
    :visible="visible"
    width="min(720px, calc(100vw - 32px))"
    append-to-body
    @close="emit('update:visible', false)"
  >
    <PluginConfigStatus
      v-if="visible && pluginId"
      :plugin-id="pluginId"
      :refresh-key="refreshKey"
    />
    <el-form
      :validate-on-rule-change="false"
      ref="configRef"
      class="plugin-config-form"
      :model="configForm"
      label-width="120px"
    >
      <el-empty
        v-if="!items.length"
        :description="$t('pluginAdmin:messages.noPluginConfiguration')"
      />
      <div
        v-for="group in configGroups"
        :key="group.name"
        class="plugin-config-section"
      >
        <div
          v-if="configGroups.length > 1 || group.name !== 'default'"
          class="plugin-config-section-title"
        >
          {{ formatConfigGroupLabel(group.name) }}
        </div>
        <el-form-item
          v-for="item in group.items"
          :key="item.key"
          :label="item.label || item.key"
          :prop="'values.' + item.key"
          :rules="getConfigItemRules(item)"
          class="plugin-config-item"
        >
          <el-switch
            v-if="item.type === 'boolean'"
            v-model="configForm.values[item.key]"
          />
          <el-input-number
            v-else-if="item.type === 'number'"
            v-model="configForm.values[item.key]"
            :min="normalizeConfigBound(item.min)"
            :max="normalizeConfigBound(item.max)"
            :placeholder="getConfigInputPlaceholder(item)"
            class="plugin-config-control"
          />
          <el-select
            v-else-if="item.type === 'select'"
            v-model="configForm.values[item.key]"
            :placeholder="getConfigInputPlaceholder(item)"
            class="plugin-config-control"
          >
            <el-option
              v-for="option in item.options || []"
              :key="String(option.value)"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <template v-else-if="item.type === 'textarea' || item.type === 'json'">
            <el-input
              v-model="configForm.values[item.key]"
              type="textarea"
              :rows="4"
              :placeholder="getConfigInputPlaceholder(item)"
              class="plugin-config-control"
            />
            <div
              v-if="item.type === 'json'"
              class="config-inline-actions"
            >
              <el-button
                type="text"
                icon="el-icon-magic-stick"
                @click="formatConfigJsonValue(item)"
                >{{ $t('pluginAdmin:messages.formatJSON') }}</el-button
              >
            </div>
          </template>
          <el-input
            v-else
            v-model="configForm.values[item.key]"
            :type="isSecretConfigItem(item) ? 'password' : 'text'"
            :show-password="isSecretConfigItem(item)"
            :placeholder="getConfigInputPlaceholder(item)"
            class="plugin-config-control"
          />
          <div class="config-help">
            <span
              v-if="item.description"
              class="config-help-text"
              >{{ item.description }}</span
            >
            <div
              v-if="hasConfigMeta(item)"
              class="config-meta-list"
            >
              <el-tag
                size="small"
                type="info"
                effect="plain"
                >{{ item.key }}</el-tag
              >
              <el-tag
                v-if="item.required"
                size="small"
                type="warning"
                effect="plain"
                >{{ $t('pluginAdmin:messages.required') }}</el-tag
              >
              <el-tag
                v-if="item.secret"
                size="small"
                type="warning"
                effect="plain"
                >{{ $t('pluginAdmin:messages.sensitive') }}</el-tag
              >
              <el-tag
                v-if="formatConfigDefaultValue(item) !== '-'"
                size="small"
                type="info"
                effect="plain"
                >{{ $t('layout:size.default') }} {{ formatConfigDefaultValue(item) }}</el-tag
              >
              <el-tag
                v-if="formatConfigConstraint(item) !== '-'"
                size="small"
                type="info"
                effect="plain"
                >{{ formatConfigConstraint(item) }}</el-tag
              >
            </div>
          </div>
        </el-form-item>
      </div>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
    >
      <el-button
        type="primary"
        :disabled="!items.length"
        :loading="loading"
        @click="submit"
        v-hasPermi="['system:plugin:edit']"
        >{{ $t('file:messages.save') }}</el-button
      >
      <el-button @click="emit('update:visible', false)">{{ $t('common:close') }}</el-button>
    </div>
  </el-dialog>
</template>

<script setup name="PluginConfigDialog" lang="ts">
import type { PropType } from 'vue'

import type { ElForm as FormInstance } from 'element-ui/types/form'
import type { JsonValue } from '@/types/api/contracts'
import type { PluginConfigItem } from '@/types/api/system/plugin.operations'
import { t } from '@/i18n/adapter'
import { computed, reactive, ref, watch } from 'vue'
import { Message } from 'element-ui'
import PluginConfigStatus from './PluginConfigStatus.vue'

const props = defineProps({
  pluginId: { type: String, default: '' },
  refreshKey: { type: Number, default: 0 },
  visible: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    get default() {
      return t('pluginAdmin:messages.pluginConfiguration')
    },
  },
  items: {
    type: Array as PropType<PluginConfigItem[]>,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  formatConfigDefaultValue: {
    type: Function as PropType<(item: PluginConfigItem) => string>,
    required: true,
  },
  formatConfigConstraint: {
    type: Function as PropType<(item: PluginConfigItem) => string>,
    required: true,
  },
})

const emit = defineEmits(['update:visible', 'submit'])
const configRef = ref<FormInstance | null>(null)
const configForm = reactive<{ values: Record<string, JsonValue | undefined> }>({
  values: {},
})

const configGroups = computed(() => {
  const groups = new Map()
  const sortedItems = [...props.items].sort((left, right) => {
    const leftGroup = left.group || 'default'
    const rightGroup = right.group || 'default'
    if (leftGroup !== rightGroup) {
      return leftGroup.localeCompare(rightGroup)
    }
    const leftOrder = Number(left.order || 0)
    const rightOrder = Number(right.order || 0)
    if (leftOrder !== rightOrder) {
      return leftOrder - rightOrder
    }
    return String(left.key || '').localeCompare(String(right.key || ''))
  })
  sortedItems.forEach((item) => {
    const groupName = item.group || 'default'
    if (!groups.has(groupName)) {
      groups.set(groupName, [])
    }
    groups.get(groupName).push(item)
  })
  return Array.from(groups, ([name, items]) => ({ name, items }))
})

watch(
  () => props.items,
  (items) => {
    const values: Record<string, JsonValue | undefined> = {}
    items.forEach((item) => {
      values[item.key] = normalizeConfigValueForForm(item)
    })
    configForm.values = values
  },
  { immediate: true }
)

function submit() {
  configRef.value?.validate((valid) => {
    if (!valid) {
      return
    }
    let values
    try {
      values = buildConfigSubmitValues()
    } catch (error) {
      Message.error(
        (error instanceof Error && error.message) ||
          t('pluginAdmin:messages.invalidConfigurationFormat')
      )
      return
    }
    emit('submit', values)
  })
}

function normalizeConfigValueForForm(item: PluginConfigItem) {
  if (item.type !== 'json') {
    return item.value
  }
  if (item.value === null || item.value === undefined || item.value === '') {
    return ''
  }
  if (typeof item.value === 'string') {
    return item.value
  }
  return JSON.stringify(item.value, null, 2)
}

function buildConfigSubmitValues() {
  return props.items.reduce<Record<string, JsonValue | undefined>>((values, item) => {
    const value = configForm.values[item.key]
    if (item.type === 'json' && typeof value === 'string' && value.trim()) {
      try {
        values[item.key] = JSON.parse(String(value))
      } catch {
        throw new Error(
          t('pluginAdmin:confirmation.valueIsNotValidJSON', { value0: item.label || item.key })
        )
      }
      return values
    }
    values[item.key] = value
    return values
  }, {})
}

function getConfigItemRules(item: PluginConfigItem) {
  const rules = []
  if (item.required) {
    rules.push({
      required: true,
      message: () => t('pluginAdmin:messages.required'),
      trigger: item.type === 'select' ? 'change' : 'blur',
    })
  }
  if (item.type === 'number') {
    rules.push({ validator: buildNumberConfigValidator(item), trigger: 'change' })
  }
  if (item.pattern && ['string', 'textarea', 'password'].includes(item.type || '')) {
    rules.push({ validator: buildPatternConfigValidator(item), trigger: 'blur' })
  }
  if (item.type === 'json') {
    rules.push({ validator: validateJsonConfig, trigger: 'blur' })
  }
  return rules
}

function isSecretConfigItem(item: PluginConfigItem) {
  return item.type === 'password' || item.secret
}

function buildNumberConfigValidator(item: PluginConfigItem) {
  return (_rule: unknown, value: string, callback: (error?: Error) => void) => {
    if (value === undefined || value === null || value === '') {
      callback()
      return
    }
    const numberValue = Number(value)
    if (Number.isNaN(numberValue)) {
      callback(new Error(t('pluginAdmin:messages.enterANumber')))
      return
    }
    if (item.min !== undefined && item.min !== null && numberValue < Number(item.min)) {
      callback(new Error(t('pluginAdmin:confirmation.mustBeAtLeastValue', { value0: item.min })))
      return
    }
    if (item.max !== undefined && item.max !== null && numberValue > Number(item.max)) {
      callback(new Error(t('pluginAdmin:confirmation.mustNotExceedValue', { value0: item.max })))
      return
    }
    callback()
  }
}

function buildPatternConfigValidator(item: PluginConfigItem) {
  return (_rule: unknown, value: string, callback: (error?: Error) => void) => {
    if (value === undefined || value === null || value === '') {
      callback()
      return
    }
    try {
      if (item.pattern && !new RegExp(item.pattern).test(String(value))) {
        callback(new Error(t('pluginAdmin:messages.invalidFormat')))
        return
      }
    } catch {
      callback(new Error(t('pluginAdmin:messages.invalidConfigurationRegularExpression')))
      return
    }
    callback()
  }
}

function validateJsonConfig(_rule: unknown, value: unknown, callback: (error?: Error) => void) {
  if (value === undefined || value === null || value === '') {
    callback()
    return
  }
  try {
    JSON.parse(String(value))
    callback()
  } catch {
    callback(new Error(t('pluginAdmin:messages.enterValidJSON')))
  }
}

function formatConfigJsonValue(item: PluginConfigItem) {
  const value = configForm.values[item.key]
  if (value === undefined || value === null || value === '') {
    return
  }
  try {
    configForm.values[item.key] = JSON.stringify(
      typeof value === 'string' ? JSON.parse(String(value)) : value,
      null,
      2
    )
  } catch {
    Message.error(
      t('pluginAdmin:confirmation.valueIsNotValidJSON', { value0: item.label || item.key })
    )
  }
}

function getConfigInputPlaceholder(item: PluginConfigItem) {
  return item.placeholder || item.description || ''
}

function normalizeConfigBound(value: unknown) {
  return value === null || value === undefined ? undefined : value
}

function hasConfigMeta(item: PluginConfigItem) {
  return Boolean(
    item.key ||
    item.required ||
    item.secret ||
    props.formatConfigDefaultValue(item) !== '-' ||
    props.formatConfigConstraint(item) !== '-'
  )
}

function formatConfigGroupLabel(groupName: string) {
  const groupMap: Record<string, string> = {
    default: t('pluginAdmin:messages.basicConfiguration'),
    model: t('pluginAdmin:messages.modelConfiguration'),
    security: t('pluginAdmin:messages.securityConfiguration'),
    advanced: t('pluginAdmin:messages.advancedConfiguration'),
  }
  return groupMap[groupName] || groupName
}
</script>

<style scoped>
.config-help {
  width: 100%;
  margin-top: 4px;
  color: var(--el-text-color-regular, #606266);
  font-size: 12px;
  line-height: 18px;
}

.config-help-text {
  display: block;
}

.config-inline-actions {
  width: 100%;
  margin-top: 4px;
  line-height: 20px;
}

.config-meta-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.plugin-config-control {
  width: 320px;
  max-width: 100%;
}

.plugin-config-control ::v-deep .el-input {
  width: 100%;
}

.plugin-config-item {
  margin-bottom: 18px;
}

.plugin-config-section + .plugin-config-section {
  margin-top: 6px;
}

.plugin-config-section-title {
  padding-left: 120px;
  margin: 0 0 10px;
  color: var(--el-text-color-regular, #606266);
  font-size: 13px;
  font-weight: 600;
}

@media (max-width: 600px) {
  .plugin-config-form :deep(.el-form-item) {
    display: block;
  }

  .plugin-config-form :deep(.el-form-item__label) {
    width: auto !important;
    float: none;
    display: block;
    text-align: left;
  }

  .plugin-config-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
  }

  .plugin-config-section-title {
    padding-left: 0;
  }
}
</style>
