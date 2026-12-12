<style lang="scss" scoped>
.el-input-number--small, .el-select, .el-select--small { margin: 0 0.2rem; }
.el-select, .el-select--small { width: 18.8rem; }
</style>

<template>
  <!-- 表单与查询条件 -->
  <el-form>
    <el-form-item>
      <el-radio v-model="radioValue" :value="1">
        日，允许的通配符[, - * ? / L W]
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
        <el-input-number
          v-model="cycle01"
          :min="1"
          :max="30" />
        -
        <el-input-number
          v-model="cycle02"
          :min="cycle01 + 1"
          :max="31" />
        日
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="4">
        从
        <el-input-number
          v-model="average01"
          :min="1"
          :max="30" />
        号开始，每
        <el-input-number
          v-model="average02"
          :min="1"
          :max="31 - average01" />
        日执行一次
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="5">
        每月
        <el-input-number
          v-model="workday"
          :min="1"
          :max="31" />
        号最近的那个工作日
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="6">
        本月最后一天
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="7">
        指定
        <el-select
          v-model="checkboxList"
          clearable
          placeholder="可多选"
          multiple
          :multiple-limit="10">
          <el-option
            :key="item"
            v-for="item in 31"
            :label="item"
            :value="item" />
        </el-select>
      </el-radio>
    </el-form-item>
  </el-form>
</template>

<script>
/**
 * 组件名称：day
 * 功能说明：组件 / 定时表达式 / 日组件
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
 * @data {Number} workday      - Workday
 * @data {Array}  checkboxList - 复选项列表
 * @data {Array}  checkCopy    - 复选项的上一次有效选择
 *
 * 事件说明：
 * @event changeRadioValue - 变更单选项值
 * @event onRadioChange    - 单选按钮值变化时 单选按钮值变化时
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
    componentData.radioValue = 1
    componentData.cycle01 = 1
    componentData.cycle02 = 2
    componentData.average01 = 1
    componentData.average02 = 1
    componentData.workday = 1
    componentData.checkboxList = []
    componentData.checkCopy = [1]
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
      this.cycle01 = this.$props.check(this.cycle01, 1, 30)
      this.cycle02 = this.$props.check(this.cycle02, this.cycle01 + 1, 31)
      return `${this.cycle01}-${this.cycle02}`
    },
    /**
     * 间隔总数
     * @returns {String} 处理后得到的文本
     */
    averageTotal()
    {
      this.average01 = this.$props.check(this.average01, 1, 30)
      this.average02 = this.$props.check(this.average02, 1, 31 - this.average01)
      return `${this.average01}/${this.average02}`
    },
    /**
     * Workday总数
     * @returns {String} 处理后得到的文本
     */
    workdayTotal()
    {
      this.workday = this.$props.check(this.workday, 1, 31)
      return `${this.workday}W`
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
     * 提供 $props.cron.day 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.cron.day
    },
    /**
     * 提供 [ radioValue, cycleTotal, averageTotal, workdayTotal, checkboxString, ] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource2()
    {
      return [
        this.radioValue,
        this.cycleTotal,
        this.averageTotal,
        this.workdayTotal,
        this.checkboxString,
      ]
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.cron.day 变化并执行对应处理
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
       * 响应 [ radioValue, cycleTotal, averageTotal, workdayTotal, checkboxString, ] 变化并执行对应处理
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
      else if (value.indexOf('/') > -1)
      {
        const indexArr = value.split('/')
        this.average01 = Number(indexArr[0])
        this.average02 = Number(indexArr[1])
        this.radioValue = 4
      }
      else if (value.indexOf('W') > -1)
      {
        const indexArr = value.split('W')
        this.workday = Number(indexArr[0])
        this.radioValue = 5
      }
      else if (value === 'L')
      {
        this.radioValue = 6
      }
      else
      {
        this.checkboxList = [...new Set(value.split(',').map((item) => Number(item)))]
        this.radioValue = 7
      }
    },
    /**
     * 单选按钮值变化时
     */
    onRadioChange()
    {
      if (this.radioValue === 2 && this.$props.cron.week === '?')
      {
        this.$emit('update', 'week', '*', 'day')
      }
      if (this.radioValue !== 2 && this.$props.cron.week !== '?')
      {
        this.$emit('update', 'week', '?', 'day')
      }
      switch (this.radioValue)
      {
        case 1:
          this.$emit('update', 'day', '*', 'day')
          break
        case 2:
          this.$emit('update', 'day', '?', 'day')
          break
        case 3:
          this.$emit('update', 'day', this.cycleTotal, 'day')
          break
        case 4:
          this.$emit('update', 'day', this.averageTotal, 'day')
          break
        case 5:
          this.$emit('update', 'day', this.workdayTotal, 'day')
          break
        case 6:
          this.$emit('update', 'day', 'L', 'day')
          break
        case 7:
          if (this.checkboxList.length === 0)
          {
            this.checkboxList.push(this.checkCopy[0])
          }
          else
          {
            this.checkCopy = this.checkboxList
          }
          this.$emit('update', 'day', this.checkboxString, 'day')
          break
      }
    },
  },
}
</script>
