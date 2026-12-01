<template>
  <el-dialog
    :title="title"
    :model-value="modelValue"
    width="min(720px, calc(100vw - 32px))"
    append-to-body
    @update:model-value="emit('update:modelValue', $event)"
  >
    <PluginConfigStatus
      v-if="modelValue && pluginId"
      :plugin-id="pluginId"
      :refresh-key="refreshKey"
    />
    <el-form
      ref="configRef"
      class="plugin-config-form"
      :model="configForm"
      label-width="120px"
    >
      <el-empty
        v-if="!items.length"
        :description="$t('plugins:noPluginConfiguration')"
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
            :model-value="configForm.values[item.key] === true"
            @update:model-value="setConfigValue(item.key, $event)"
          />
          <el-input-number
            v-else-if="item.type === 'number'"
            :model-value="getNumberValue(item.key)"
            @update:model-value="setConfigValue(item.key, $event)"
            :min="item.min ?? undefined"
            :max="item.max ?? undefined"
            :placeholder="getConfigInputPlaceholder(item)"
            class="plugin-config-control"
          />
          <el-select
            v-else-if="item.type === 'select'"
            :model-value="getSelectValue(item.key)"
            @update:model-value="setConfigValue(item.key, $event)"
            :placeholder="getConfigInputPlaceholder(item)"
            class="plugin-config-control"
          >
            <el-option
              v-for="option in item.options || []"
              :key="String(option.value)"
              :label="option.label ?? undefined"
              :value="option.value as NonNullable<JsonValue>"
            />
          </el-select>
          <template v-else-if="item.type === 'textarea' || item.type === 'json'">
            <el-input
              :model-value="getTextValue(item.key)"
              @update:model-value="setConfigValue(item.key, $event)"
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
                link
                type="primary"
                icon="MagicStick"
                @click="formatConfigJsonValue(item)"
                >{{ $t('plugins:formatJSON') }}</el-button
              >
            </div>
          </template>
          <el-input
            v-else
            :model-value="getTextValue(item.key)"
            @update:model-value="setConfigValue(item.key, $event)"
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
                >{{ $t('tools:required') }}</el-tag
              >
              <el-tag
                v-if="item.secret"
                size="small"
                type="warning"
                effect="plain"
                >{{ $t('plugins:sensitive') }}</el-tag
              >
              <el-tag
                v-if="formatConfigDefaultValue(item) !== '-'"
                size="small"
                type="info"
                effect="plain"
                >{{ $t('layout:size.default') }}{{ formatConfigDefaultValue(item) }}</el-tag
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
    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="primary"
          :disabled="!items.length"
          :loading="loading"
          @click="submit"
          v-hasPermi="['system:plugin:edit']"
          >{{ $t('files:save') }}</el-button
        >
        <el-button @click="emit('update:modelValue', false)">{{ $t('monitor:close') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts" name="PluginConfigDialog">
import { t } from '@/i18n/adapter'
import { useLocaleForm } from '@/composables/useLocaleForm'
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import type { JsonObject, JsonValue } from '@/types/api/contracts'
import type { PluginConfigItem } from '@/types/api/system/plugin.operations'
import PluginConfigStatus from './PluginConfigStatus.vue'

const props = withDefaults(
  defineProps<{
    pluginId?: string
    refreshKey?: number
    modelValue?: boolean
    title?: string
    items?: PluginConfigItem[]
    loading?: boolean
    formatConfigDefaultValue: (item: PluginConfigItem) => string
    formatConfigConstraint: (item: PluginConfigItem) => string
  }>(),
  {
    pluginId: '',
    refreshKey: 0,
    modelValue: false,
    title: () => t('plugins:pluginConfiguration'),
    items: () => [],
    loading: false,
  }
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean]; save: [values: JsonObject] }>()
const configRef = ref<FormInstance>()
useLocaleForm(configRef)
const configForm = reactive<{ values: Record<string, JsonValue | undefined> }>({
  values: {},
})

const configGroups = computed(() => {
  const groups = new Map<string, PluginConfigItem[]>()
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
    groups.get(groupName)?.push(item)
  })
  return Array.from(groups, ([name, items]) => ({ name, items }))
})

watch(
  () => props.items,
  (items) => {
    configForm.values = {}
    items.forEach((item) => {
      configForm.values[item.key] = normalizeConfigValueForForm(item)
    })
  },
  { immediate: true }
)

function setConfigValue(key: string, value: JsonValue | undefined) {
  configForm.values[key] = value
}

function getNumberValue(key: string) {
  const value = configForm.values[key]
  return typeof value === 'number' ? value : undefined
}

function getTextValue(key: string) {
  const value = configForm.values[key]
  return typeof value === 'string' || typeof value === 'number' ? value : undefined
}

function getSelectValue(key: string) {
  return configForm.values[key] ?? undefined
}

function submit() {
  configRef.value?.validate((valid) => {
    if (!valid) {
      return
    }
    let values
    try {
      values = buildConfigSubmitValues()
    } catch (error) {
      ElMessage.error(
        (error instanceof Error && error.message) || t('plugins:invalidConfigurationFormat')
      )
      return
    }
    emit('save', values)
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
  return props.items.reduce<JsonObject>((values, item) => {
    const value = configForm.values[item.key]
    if (item.type === 'json' && typeof value === 'string' && value.trim()) {
      try {
        values[item.key] = JSON.parse(value)
      } catch {
        throw new Error((item.label || item.key) + ' 不是合法 JSON')
      }
      return values
    }
    if (value !== undefined) values[item.key] = value
    return values
  }, {})
}

function getConfigItemRules(item: PluginConfigItem) {
  const rules: FormItemRule[] = []
  if (item.required) {
    rules.push({
      required: true,
      get message() {
        return t('plugins:required')
      },
      trigger: item.type === 'select' ? 'change' : 'blur',
    })
  }
  if (item.type === 'number') {
    rules.push({ validator: buildNumberConfigValidator(item), trigger: 'change' })
  }
  if (item.pattern && ['string', 'textarea', 'password'].includes(item.type ?? '')) {
    rules.push({ validator: buildPatternConfigValidator(item), trigger: 'blur' })
  }
  if (item.type === 'json') {
    rules.push({ validator: validateJsonConfig, trigger: 'blur' })
  }
  return rules
}

function isSecretConfigItem(item: PluginConfigItem) {
  return item.type === 'password' || item.secret === true
}

function buildNumberConfigValidator(item: PluginConfigItem) {
  return (_rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    if (value === undefined || value === null || value === '') {
      callback()
      return
    }
    const numberValue = Number(value)
    if (Number.isNaN(numberValue)) {
      callback(new Error(t('plugins:enterANumber')))
      return
    }
    if (item.min !== undefined && item.min !== null && numberValue < Number(item.min)) {
      callback(new Error(t('plugins:minValue', { limit: item.min })))
      return
    }
    if (item.max !== undefined && item.max !== null && numberValue > Number(item.max)) {
      callback(new Error(t('plugins:maxValue', { limit: item.max })))
      return
    }
    callback()
  }
}

function buildPatternConfigValidator(item: PluginConfigItem) {
  return (_rule: unknown, value: unknown, callback: (error?: Error) => void) => {
    if (value === undefined || value === null || value === '') {
      callback()
      return
    }
    try {
      if (!new RegExp(item.pattern ?? '').test(String(value))) {
        callback(new Error(t('plugins:invalidFormat')))
        return
      }
    } catch {
      callback(new Error(t('plugins:invalidConfigurationRegularExpression')))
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
    callback(new Error(t('plugins:enterValidJSON')))
  }
}

function formatConfigJsonValue(item: PluginConfigItem) {
  const value = configForm.values[item.key]
  if (value === undefined || value === null || value === '') {
    return
  }
  try {
    configForm.values[item.key] = JSON.stringify(
      typeof value === 'string' ? JSON.parse(value) : value,
      null,
      2
    )
  } catch {
    ElMessage.error((item.label || item.key) + ' 不是合法 JSON')
  }
}

function getConfigInputPlaceholder(item: PluginConfigItem) {
  return item.placeholder || item.description || ''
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
    get default() {
      return t('plugins:basicConfiguration')
    },
    get model() {
      return t('plugins:modelConfiguration')
    },
    get security() {
      return t('plugins:securityConfiguration')
    },
    get advanced() {
      return t('plugins:advancedConfiguration')
    },
  }
  return groupMap[groupName] || groupName
}
</script>

<style scoped>
.config-help {
  width: 100%;
  margin-top: 4px;
  color: var(--el-text-color-regular);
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

.plugin-config-control :deep(.el-input__wrapper) {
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
  color: var(--el-text-color-regular);
  font-size: 13px;
  font-weight: 600;
}

@media (max-width: 600px) {
  .plugin-config-form :deep(.el-form-item) {
    display: block;
  }

  .plugin-config-form :deep(.el-form-item__label) {
    width: auto !important;
    justify-content: flex-start;
  }

  .plugin-config-form :deep(.el-form-item__content) {
    margin-left: 0 !important;
  }

  .plugin-config-section-title {
    padding-left: 0;
  }
}
</style>
