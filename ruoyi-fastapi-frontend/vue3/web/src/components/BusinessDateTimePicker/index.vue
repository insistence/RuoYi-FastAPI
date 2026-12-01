<template>
  <div class="business-datetime-input">
    <div class="business-datetime-input__fields">
      <el-input
        v-model="dateInput"
        type="date"
        :aria-label="label + '日期'"
        :disabled="disabled"
        :clearable="clearable"
      />
      <el-input
        v-model="timeInput"
        type="time"
        v-bind="{ step: 1 }"
        :aria-label="label + '时间'"
        :disabled="disabled"
      />
    </div>
    <div class="business-datetime-input__zone">{{ timezoneName }}</div>
    <div
      v-if="validationMessage"
      class="business-datetime-input__error"
      role="alert"
    >
      {{ validationMessage }}
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import { t } from '@/i18n/adapter'
import { formatBusinessTime, getDisplayTimezone, getWallTimeCandidates } from '@/utils/time'

// 日期和时间分别保存为字符串，避免 Date 控件先按宿主机时区修正不存在的时间。
export default defineComponent({
  name: 'BusinessDateTimePicker',
  props: {
    modelValue: {
      type: String as PropType<string | null>,
      default: undefined,
    },
    // Vue 2 生成页面使用 value/input 绑定。
    value: {
      type: String as PropType<string | null>,
      default: undefined,
    },
    label: {
      type: String,
      default: () => t('components:dateAndTime'),
    },
    timezone: {
      type: String,
      default: '',
    },
    disabled: Boolean,
    clearable: {
      type: Boolean,
      default: true,
    },
  },
  emits: {
    'update:modelValue': (_value: string | null) => true,
    input: (_value: string | null) => true,
  },
  computed: {
    wallValue() {
      return this.modelValue !== undefined ? this.modelValue : this.value
    },
    timezoneName() {
      return this.timezone || getDisplayTimezone()
    },
    dateInput: {
      get(): string {
        return this.wallValue?.slice(0, 10) || ''
      },
      set(value: string) {
        this.updateValue(value ? `${value} ${this.timeInput || '00:00:00'}` : null)
      },
    },
    timeInput: {
      get(): string {
        return this.wallValue?.slice(11, 19) || ''
      },
      set(value: string) {
        const date =
          this.dateInput || formatBusinessTime(new Date(), 'YYYY-MM-DD', this.timezoneName)
        const time = value.length === 5 ? value + ':00' : value
        this.updateValue(`${date} ${time}`)
      },
    },
    validationMessage() {
      if (!this.wallValue) {
        return ''
      }
      try {
        return getWallTimeCandidates(this.wallValue, this.timezoneName).length
          ? ''
          : t('components:thisTimeDoesNotExistInTheSelectedTimeZone')
      } catch {
        return t('components:selectACompleteValidDateAndTime')
      }
    },
  },
  methods: {
    /**
     * 更新 Vue 2 和 Vue 3 表单绑定的业务时间。
     *
     * @param {string|null} value 业务时间，清空时为 null
     */
    updateValue(value: string | null) {
      this.$emit('update:modelValue', value)
      this.$emit('input', value)
    },
  },
})
</script>

<style scoped>
.business-datetime-input {
  width: 100%;
  line-height: 1.5;
}

.business-datetime-input__fields {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 6px;
}

.business-datetime-input__zone {
  margin-top: 3px;
  color: #606266;
  font-size: 12px;
}

.business-datetime-input__error {
  color: #c45656;
  font-size: 12px;
}
</style>
