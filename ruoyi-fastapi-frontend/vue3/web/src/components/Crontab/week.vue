<style lang="scss" scoped>
.el-input-number--small, .el-select, .el-select--small { margin: 0 0.5rem; }
.el-select, .el-select--small { width: 8rem; }
.el-select.multiselect, .el-select--small.multiselect { width: 17.8rem; }
</style>

<template>
  <!-- 表单与查询条件 -->
  <el-form>
    <el-form-item>
      <el-radio v-model="radioValue" :value="1">
        周，允许的通配符[, - * ? / L #]
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="2">
        不指定
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="3">
        周期从
        <el-select v-model="cycle01" clearable>
          <el-option
            :key="index"
            v-for="(item, index) of weekList"
            :label="item.value"
            :value="item.key"
            :disabled="item.key === 7">{{ item.value }}</el-option>
        </el-select>
        -
        <el-select v-model="cycle02" clearable>
          <el-option
            :key="index"
            v-for="(item, index) of weekList"
            :label="item.value"
            :value="item.key"
            :disabled="item.key <= cycle01">{{ item.value }}</el-option>
        </el-select>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="4">
        第
        <el-input-number
          v-model="average01"
          :min="1"
          :max="4" />
        周的
        <el-select v-model="average02" clearable>
          <el-option
            :key="item.key"
            v-for="item in weekList"
            :label="item.value"
            :value="item.key" />
        </el-select>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="5">
        本月最后一个
        <el-select v-model="weekday" clearable>
          <el-option
            :key="item.key"
            v-for="item in weekList"
            :label="item.value"
            :value="item.key" />
        </el-select>
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="6">
        指定
        <el-select
          class="multiselect"
          v-model="checkboxList"
          clearable
          placeholder="可多选"
          multiple
          :multiple-limit="6">
          <el-option
            :key="item.key"
            v-for="item in weekList"
            :label="item.value"
            :value="item.key" />
        </el-select>
      </el-radio>
    </el-form-item>
  </el-form>
</template>

<script>
/**
 * 组件名称：week
 * 功能说明：组件 / 定时表达式 / 星期组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object}   cron  - 计划表达式
 * @prop {Function} check - 检查
 *
 * 变量说明：
 * @data {Number} radioValue   - 当前选择的表达式模式
 * @data {Number} cycle01      - 周期起始值
 * @data {Number} cycle02      - 周期结束值
 * @data {Number} average01    - 间隔起始值
 * @data {Number} average02    - 每次递增间隔
 * @data {Number} weekday      - Weekday
 * @data {Array}  checkboxList - 复选项列表
 * @data {Array}  checkCopy    - 复选项的上一次有效选择
 * @data {Array}  weekList     - 星期列表
 *
 * 事件说明：
 * @event changeRadioValue - 变更单选项值
 * @event onRadioChange    - 处理单选项变更
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
export default
{
  emits: ['update'],
  props:
  {
    cron: { type: Object, default: { second: '*', min: '*', hour: '*', day: '*', month: '*', week: '?', year: '' } },
    /**
     * 默认
     */
    check: {
      type: Function,
      default: () =>
      {
      },
    },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.radioValue = 2
    componentData.cycle01 = 2
    componentData.cycle02 = 3
    componentData.average01 = 1
    componentData.average02 = 2
    componentData.weekday = 2
    componentData.checkboxList = []
    componentData.checkCopy = [2]
    componentData.weekList = [
      {
        key: 1,
        value: '星期日',
      },
      {
        key: 2,
        value: '星期一',
      },
      {
        key: 3,
        value: '星期二',
      },
      {
        key: 4,
        value: '星期三',
      },
      {
        key: 5,
        value: '星期四',
      },
      {
        key: 6,
        value: '星期五',
      },
      {
        key: 7,
        value: '星期六',
      },
    ]
    return componentData
  },
  computed:
  {
    /**
     * 周期总数
     * @returns {String} 处理后得到的文本
     */
    cycleTotal()
    {
      this.cycle01 = this.$props.check(this.cycle01, 1, 6)
      this.cycle02 = this.$props.check(this.cycle02, this.cycle01 + 1, 7)
      return `${this.cycle01}-${this.cycle02}`
    },
    /**
     * 间隔总数
     * @returns {String} 处理后得到的文本
     */
    averageTotal()
    {
      this.average01 = this.$props.check(this.average01, 1, 4)
      this.average02 = this.$props.check(this.average02, 1, 7)
      return `${this.average02}#${this.average01}`
    },
    /**
     * Weekday总数
     * @returns {String} 处理后得到的文本
     */
    weekdayTotal()
    {
      this.weekday = this.$props.check(this.weekday, 1, 7)
      return `${this.weekday}L`
    },
    /**
     * 复选项字符串
     * @returns {String} 处理后得到的文本
     */
    checkboxString()
    {
      return this.checkboxList.join(',')
    },
    /**
     * 提供 $props.cron.week 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.cron.week
    },
    /**
     * 提供 [ radioValue, cycleTotal, averageTotal, weekdayTotal, checkboxString, ] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource2()
    {
      return [
        this.radioValue,
        this.cycleTotal,
        this.averageTotal,
        this.weekdayTotal,
        this.checkboxString,
      ]
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.cron.week 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((value) => this.changeRadioValue(value))(newValue, oldValue, onCleanup)
      },
    },
    watchSource2:
    {
      /**
       * 响应 [ radioValue, cycleTotal, averageTotal, weekdayTotal, checkboxString, ] 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        if (oldValue && newValue.every((value, index) => Object.is(value, oldValue[index]))) return
        return (() => this.onRadioChange())(newValue, oldValue, onCleanup)
      },
    },
  },
  methods:
  {
    /**
     * 变更单选项值
     * @param {unknown} value - 值
     */
    changeRadioValue(value)
    {
      if (value === '*')
      {
        this.radioValue = 1
      }
      else if (value === '?')
      {
        this.radioValue = 2
      }
      else if (value.indexOf('-') > -1)
      {
        const indexArr = value.split('-')
        this.cycle01 = Number(indexArr[0])
        this.cycle02 = Number(indexArr[1])
        this.radioValue = 3
      }
      else if (value.indexOf('#') > -1)
      {
        const indexArr = value.split('#')
        this.average01 = Number(indexArr[1])
        this.average02 = Number(indexArr[0])
        this.radioValue = 4
      }
      else if (value.indexOf('L') > -1)
      {
        const indexArr = value.split('L')
        this.weekday = Number(indexArr[0])
        this.radioValue = 5
      }
      else
      {
        this.checkboxList = [...new Set(value.split(',').map((item) => Number(item)))]
        this.radioValue = 6
      }
    },
    /**
     * 处理单选项变更
     */
    onRadioChange()
    {
      if (this.radioValue === 2 && this.$props.cron.day === '?')
      {
        this.$emit('update', 'day', '*', 'week')
      }
      if (this.radioValue !== 2 && this.$props.cron.day !== '?')
      {
        this.$emit('update', 'day', '?', 'week')
      }
      switch (this.radioValue)
      {
        case 1:
          this.$emit('update', 'week', '*', 'week')
          break
        case 2:
          this.$emit('update', 'week', '?', 'week')
          break
        case 3:
          this.$emit('update', 'week', this.cycleTotal, 'week')
          break
        case 4:
          this.$emit('update', 'week', this.averageTotal, 'week')
          break
        case 5:
          this.$emit('update', 'week', this.weekdayTotal, 'week')
          break
        case 6:
          if (this.checkboxList.length === 0)
          {
            this.checkboxList.push(this.checkCopy[0])
          }
          else
          {
            this.checkCopy = this.checkboxList
          }
          this.$emit('update', 'week', this.checkboxString, 'week')
          break
      }
    },
  },
}
</script>
