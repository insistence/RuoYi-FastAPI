<template>
  <div>
    <el-tabs type="border-card">
      <el-tab-pane
        :label="$t('common:seconds')"
        v-if="shouldHide('second')"
      >
        <CrontabSecond
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
          ref="cronsecond"
        />
      </el-tab-pane>

      <el-tab-pane
        :label="$t('common:minutes')"
        v-if="shouldHide('min')"
      >
        <CrontabMin
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
          ref="cronmin"
        />
      </el-tab-pane>

      <el-tab-pane
        :label="$t('common:hours')"
        v-if="shouldHide('hour')"
      >
        <CrontabHour
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
          ref="cronhour"
        />
      </el-tab-pane>

      <el-tab-pane
        :label="$t('components:cron.day')"
        v-if="shouldHide('day')"
      >
        <CrontabDay
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
          ref="cronday"
        />
      </el-tab-pane>

      <el-tab-pane
        :label="$t('components:cron.month')"
        v-if="shouldHide('month')"
      >
        <CrontabMonth
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
          ref="cronmonth"
        />
      </el-tab-pane>

      <el-tab-pane
        :label="$t('components:cron.week')"
        v-if="shouldHide('week')"
      >
        <CrontabWeek
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
          ref="cronweek"
        />
      </el-tab-pane>

      <el-tab-pane
        :label="$t('components:cron.year')"
        v-if="shouldHide('year')"
      >
        <CrontabYear
          @update="updateCrontabValue"
          :check="checkNumber"
          :cron="crontabValueObj"
          ref="cronyear"
        />
      </el-tab-pane>
    </el-tabs>

    <div class="popup-main">
      <div class="popup-result">
        <p class="title">{{ $t('components:cron.timeExpression') }}</p>
        <table>
          <thead>
            <th
              v-for="item of tabTitles"
              width="40"
              :key="item"
            >
              {{ item }}
            </th>
            <th>{{ $t('components:cron.cronExpression') }}</th>
          </thead>
          <tbody>
            <td>
              <span>{{ crontabValueObj.second }}</span>
            </td>
            <td>
              <span>{{ crontabValueObj.min }}</span>
            </td>
            <td>
              <span>{{ crontabValueObj.hour }}</span>
            </td>
            <td>
              <span>{{ crontabValueObj.day }}</span>
            </td>
            <td>
              <span>{{ crontabValueObj.month }}</span>
            </td>
            <td>
              <span>{{ crontabValueObj.week }}</span>
            </td>
            <td>
              <span>{{ crontabValueObj.year }}</span>
            </td>
            <td>
              <span>{{ crontabValueString }}</span>
            </td>
          </tbody>
        </table>
      </div>
      <CrontabResult
        :ex="crontabValueString"
        :time-zone="timeZone"
      ></CrontabResult>

      <div class="pop_btn">
        <el-button
          size="small"
          type="primary"
          @click="submitFill"
          >{{ $t('common:confirm') }}</el-button
        >
        <el-button
          size="small"
          type="warning"
          @click="clearCron"
          >{{ $t('common:reset') }}</el-button
        >
        <el-button
          size="small"
          @click="hidePopup"
          >{{ $t('common:cancel') }}</el-button
        >
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'

import type { CronField } from './field'
interface CronEditor {
  cycle01: number
  cycle02: number
  average01: number
  average02: number
  workday: number
  weekday: number
  checkboxList: string[]
  radioValue: number
}

import CrontabSecond from './second.vue'
import CrontabMin from './min.vue'
import CrontabHour from './hour.vue'
import CrontabDay from './day.vue'
import CrontabMonth from './month.vue'
import CrontabWeek from './week.vue'
import CrontabYear from './year.vue'
import CrontabResult from './result.vue'

export default defineComponent({
  data() {
    return {
      tabActive: 0,
      myindex: 0,
      crontabValueObj: {
        second: '*',
        min: '*',
        hour: '*',
        day: '*',
        month: '*',
        week: '?',
        year: '',
      },
    }
  },
  name: 'vcrontab',
  props: {
    expression: String,
    hideComponent: Array,
    timeZone: { type: String, required: true },
  },
  methods: {
    shouldHide(key: string) {
      if (this.hideComponent && this.hideComponent.includes(key)) return false
      return true
    },
    resolveExp() {
      // 反解析 表达式
      if (this.expression) {
        let arr = this.expression.split(' ')
        if (arr.length >= 6) {
          //6 位以上是合法表达式
          let obj = {
            second: arr[0],
            min: arr[1],
            hour: arr[2],
            day: arr[3],
            month: arr[4],
            week: arr[5],
            year: arr[6] ? arr[6] : '',
          }
          this.crontabValueObj = {
            ...obj,
          }
          for (const i of Object.keys(obj) as CronField[]) {
            if (obj[i]) this.changeRadio(i, obj[i])
          }
        }
      } else {
        // 没有传入的表达式 则还原
        this.clearCron()
      }
    },
    // tab切换值
    tabCheck(index: number) {
      this.tabActive = index
    },
    // 由子组件触发，更改表达式组成的字段值
    updateCrontabValue(name: CronField, value: string, from?: CronField) {
      this.crontabValueObj[name] = value
      if (from && from !== name) {
        console.log(`来自组件 ${from} 改变了 ${name} ${value}`)
        this.changeRadio(name, value)
      }
    },
    // 赋值到组件
    changeRadio(name: CronField, value: string) {
      let arr = ['second', 'min', 'hour', 'month'],
        refName = 'cron' + name,
        insValue

      const editor = this.$refs[refName] as CronEditor | undefined
      if (!editor) return

      if (arr.includes(name)) {
        if (value === '*') {
          insValue = 1
        } else if (value.indexOf('-') > -1) {
          let indexArr = value.split('-')
          isNaN(Number(indexArr[0])) ? (editor.cycle01 = 0) : (editor.cycle01 = Number(indexArr[0]))
          editor.cycle02 = Number(indexArr[1])
          insValue = 2
        } else if (value.indexOf('/') > -1) {
          let indexArr = value.split('/')
          isNaN(Number(indexArr[0]))
            ? (editor.average01 = 0)
            : (editor.average01 = Number(indexArr[0]))
          editor.average02 = Number(indexArr[1])
          insValue = 3
        } else {
          insValue = 4
          editor.checkboxList = value.split(',')
        }
      } else if (name == 'day') {
        if (value === '*') {
          insValue = 1
        } else if (value == '?') {
          insValue = 2
        } else if (value.indexOf('-') > -1) {
          let indexArr = value.split('-')
          isNaN(Number(indexArr[0])) ? (editor.cycle01 = 0) : (editor.cycle01 = Number(indexArr[0]))
          editor.cycle02 = Number(indexArr[1])
          insValue = 3
        } else if (value.indexOf('/') > -1) {
          let indexArr = value.split('/')
          isNaN(Number(indexArr[0]))
            ? (editor.average01 = 0)
            : (editor.average01 = Number(indexArr[0]))
          editor.average02 = Number(indexArr[1])
          insValue = 4
        } else if (value.indexOf('W') > -1) {
          let indexArr = value.split('W')
          isNaN(Number(indexArr[0])) ? (editor.workday = 0) : (editor.workday = Number(indexArr[0]))
          insValue = 5
        } else if (value === 'L') {
          insValue = 6
        } else {
          editor.checkboxList = value.split(',')
          insValue = 7
        }
      } else if (name == 'week') {
        if (value === '*') {
          insValue = 1
        } else if (value == '?') {
          insValue = 2
        } else if (value.indexOf('-') > -1) {
          let indexArr = value.split('-')
          isNaN(Number(indexArr[0])) ? (editor.cycle01 = 0) : (editor.cycle01 = Number(indexArr[0]))
          editor.cycle02 = Number(indexArr[1])
          insValue = 3
        } else if (value.indexOf('#') > -1) {
          let indexArr = value.split('#')
          isNaN(Number(indexArr[0]))
            ? (editor.average01 = 1)
            : (editor.average01 = Number(indexArr[0]))
          editor.average02 = Number(indexArr[1])
          insValue = 4
        } else if (value.indexOf('L') > -1) {
          let indexArr = value.split('L')
          isNaN(Number(indexArr[0])) ? (editor.weekday = 1) : (editor.weekday = Number(indexArr[0]))
          insValue = 5
        } else {
          editor.checkboxList = value.split(',')
          insValue = 6
        }
      } else if (name == 'year') {
        if (value == '') {
          insValue = 1
        } else if (value == '*') {
          insValue = 2
        } else if (value.indexOf('-') > -1) {
          insValue = 3
        } else if (value.indexOf('/') > -1) {
          insValue = 4
        } else {
          editor.checkboxList = value.split(',')
          insValue = 5
        }
      }
      if (insValue !== undefined) editor.radioValue = insValue
    },
    // 表单选项的子组件校验数字格式（通过-props传递）
    checkNumber(value: number, minLimit: number, maxLimit: number) {
      // 检查必须为整数
      value = Math.floor(value)
      if (value < minLimit) {
        value = minLimit
      } else if (value > maxLimit) {
        value = maxLimit
      }
      return value
    },
    // 隐藏弹窗
    hidePopup() {
      this.$emit('hide')
    },
    // 填充表达式
    submitFill() {
      this.$emit('fill', this.crontabValueString)
      this.hidePopup()
    },
    clearCron() {
      // 还原选择项

      this.crontabValueObj = {
        second: '*',
        min: '*',
        hour: '*',
        day: '*',
        month: '*',
        week: '?',
        year: '',
      }
      for (const j of Object.keys(this.crontabValueObj) as CronField[]) {
        this.changeRadio(j, this.crontabValueObj[j])
      }
    },
  },
  computed: {
    tabTitles() {
      return [
        t('common:seconds'),
        t('common:minutes'),
        t('common:hours'),
        t('components:cron.days'),
        t('components:cron.months'),
        t('components:cron.weeks'),
        t('components:cron.years'),
      ]
    },

    crontabValueString: function () {
      let obj = this.crontabValueObj
      let str =
        obj.second +
        ' ' +
        obj.min +
        ' ' +
        obj.hour +
        ' ' +
        obj.day +
        ' ' +
        obj.month +
        ' ' +
        obj.week +
        (obj.year == '' ? '' : ' ' + obj.year)
      return str
    },
  },
  components: {
    CrontabSecond,
    CrontabMin,
    CrontabHour,
    CrontabDay,
    CrontabMonth,
    CrontabWeek,
    CrontabYear,
    CrontabResult,
  },
  watch: {
    expression: 'resolveExp',
    hideComponent() {
      // 隐藏部分组件
    },
  },
  mounted: function () {
    this.resolveExp()
  },
})
</script>
<style scoped>
.pop_btn {
  text-align: center;
  margin-top: 20px;
}
.popup-main {
  position: relative;
  margin: 10px auto;
  background: #fff;
  border-radius: 5px;
  font-size: 12px;
  overflow: hidden;
}
.popup-title {
  overflow: hidden;
  line-height: 34px;
  padding-top: 6px;
  background: #f2f2f2;
}
.popup-result {
  box-sizing: border-box;
  line-height: 24px;
  margin: 25px auto;
  padding: 15px 10px 10px;
  border: 1px solid #ccc;
  position: relative;
}
.popup-result .title {
  position: absolute;
  top: -28px;
  left: 50%;
  width: 140px;
  font-size: 14px;
  margin-left: -70px;
  text-align: center;
  line-height: 30px;
  background: #fff;
}
.popup-result table {
  text-align: center;
  width: 100%;
  margin: 0 auto;
}
.popup-result table span {
  display: block;
  width: 100%;
  font-family: arial;
  line-height: 30px;
  height: 30px;
  white-space: nowrap;
  overflow: hidden;
  border: 1px solid #e8e8e8;
}
.popup-result-scroll {
  font-size: 12px;
  line-height: 24px;
  height: 10em;
  overflow-y: auto;
}
</style>
