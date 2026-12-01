<template>
  <div class="business-datetime-input">
    <div class="business-datetime-input__fields">
      <el-input
        v-model="dateInput"
        type="date"
        :aria-label="$t('common:dateLabel', { label: label || $t('common:dateAndTime') })"
        :disabled="disabled"
        :clearable="clearable"
      />
      <el-input
        v-model="timeInput"
        type="time"
        step="1"
        :aria-label="$t('common:timeLabel', { label: label || $t('common:dateAndTime') })"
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
import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'

import { formatBusinessTime, getDisplayTimezone, getWallTimeCandidates } from '@/utils/time'

// 日期和时间分别保存为字符串，避免 Date 控件先按宿主机时区修正不存在的时间。
export default defineComponent({
  name: 'BusinessDateTimePicker',
  props: {
    value: {
      type: String,
      default: undefined,
    },
    label: {
      type: String,
      default: '',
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
  computed: {
    wallValue() {
      return this.value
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
          : t('common:thisTimeDoesNotExistInTheSelectedTimeZone')
      } catch {
        return t('common:selectACompleteValidDateAndTime')
      }
    },
  },
  methods: {
    /**
     * 通过 Vue 2 的 value/input 绑定更新业务时间。
     *
     * @param {string|null} value 业务时间，清空时为 null
     */
    updateValue(value: string | null) {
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
