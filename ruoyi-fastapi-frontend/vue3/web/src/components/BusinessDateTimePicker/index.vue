<style lang="scss" scoped>
.business-datetime-input { width: 100%; line-height: 1.5; }
.business-datetime-input__fields { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 6px; }
.business-datetime-input__zone { margin-top: 3px; font-size: 12px; color: #606266; }
.business-datetime-input__error { font-size: 12px; color: #c45656; }
</style>

<template>
  <div class="business-datetime-input">
    <div class="business-datetime-input__fields">
      <el-input
        v-model="dateInput"
        type="date"
        :aria-label="label + '日期'"
        :disabled="disabled"
        :clearable="clearable" />
      <el-input
        v-model="timeInput"
        type="time"
        step="1"
        :aria-label="label + '时间'"
        :disabled="disabled" />
    </div>
    <div class="business-datetime-input__zone">{{ timezoneName }}</div>
    <div
      class="business-datetime-input__error"
      v-if="validationMessage"
      role="alert">
      {{ validationMessage }}
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：编辑业务日期时间并处理时区校验
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String}  modelValue - 模型值
 * @prop {String}  value      - Vue 2 生成页面使用 值/input 绑定。
 * @prop {String}  label      - 标签
 * @prop {String}  timezone   - 时区
 * @prop {Boolean} disabled   - 禁用
 * @prop {Boolean} clearable  - 允许清空
 *
 * 事件说明：
 * @event updateValue - 更新 Vue 2 和 Vue 3 表单绑定的业务时间。
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { formatBusinessTime, getDisplayTimezone, getWallTimeCandidates } from '@/utils/time'
// 日期和时间分别保存为字符串，避免 Date 控件先按宿主机时区修正不存在的时间。

export default
{
  name: 'BusinessDateTimePicker',
  emits: ['update:modelValue', 'input'],
  props:
  {
    modelValue: { type: String, default: undefined },
    // Vue 2 生成页面使用 value/input 绑定。
    value: { type: String, default: undefined },
    label: { type: String, default: '日期时间' },
    timezone: { type: String, default: '' },
    disabled: Boolean,
    clearable: { type: Boolean, default: true },
  },
  computed:
  {
    /**
     * 本地值
     * @returns {String} 处理后得到的文本
     */
    wallValue()
    {
      return this.modelValue !== undefined ? this.modelValue : this.value
    },
    /**
     * 时区名称
     * @returns {unknown} 当前处理结果
     */
    timezoneName()
    {
      return this.timezone || getDisplayTimezone()
    },
    dateInput:
    {
      /**
       * 读取 dateInput 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.wallValue?.slice(0, 10) || ''
      },
      /**
       * 更新 dateInput 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.updateValue(value ? `${value} ${this.timeInput || '00:00:00'}` : null)
      },
    },
    timeInput:
    {
      /**
       * 读取 timeInput 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.wallValue?.slice(11, 19) || ''
      },
      /**
       * 更新 timeInput 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        const date =
          this.dateInput || formatBusinessTime(new Date(), 'YYYY-MM-DD', this.timezoneName)
        const time = value.length === 5 ? `${value}:00` : value
        this.updateValue(`${date} ${time}`)
      },
    },
    /**
     * 校验消息
     * @returns {String} 处理后得到的文本
     */
    validationMessage()
    {
      if (!this.wallValue)
      {
        return ''
      }
      try
      {
        return getWallTimeCandidates(this.wallValue, this.timezoneName).length
          ? ''
          : '该时间在此时区不存在，请重新选择'
      }
      catch
      {
        return '请选择完整有效的日期和时间'
      }
    },
  },
  methods:
  {
    /**
     * 更新 Vue 2 和 Vue 3 表单绑定的业务时间。
     * @param {string|null} value - 业务时间，清空时为 null
     */
    updateValue(value)
    {
      this.$emit('update:modelValue', value)
      this.$emit('input', value)
    },
  },
}
</script>
