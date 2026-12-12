<style lang="scss" scoped>
.el-input-number--small, .el-select, .el-select--small { margin: 0 0.2rem; }
.el-select, .el-select--small { width: 18.8rem; }
</style>

<template>
  <el-form>
    <el-form-item>
      <el-radio v-model="radioValue" :value="1">
        月，允许的通配符[, - * /]
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="2">
        周期从
        <el-input-number
          v-model="cycle01"
          :min="1"
          :max="11" />
        -
        <el-input-number
          v-model="cycle02"
          :min="cycle01 + 1"
          :max="12" />
        月
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="3">
        从
        <el-input-number
          v-model="average01"
          :min="1"
          :max="11" />
        月开始，每
        <el-input-number
          v-model="average02"
          :min="1"
          :max="12 - average01" />
        月月执行一次
      </el-radio>
    </el-form-item>

    <el-form-item>
      <el-radio v-model="radioValue" :value="4">
        指定
        <el-select
          v-model="checkboxList"
          clearable
          placeholder="可多选"
          multiple
          :multiple-limit="8">
          <el-option
            :key="item.key"
            v-for="item in monthList"
            :label="item.value"
            :value="item.key" />
        </el-select>
      </el-radio>
    </el-form-item>
  </el-form>
</template>

<script>
/**
 * 组件名称：month
 * 功能说明：组件 / 定时表达式 / 月组件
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
 * @data {Array}  checkboxList - 复选项列表
 * @data {Array}  checkCopy    - 复选项的上一次有效选择
 * @data {Array}  monthList    - 月列表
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
    componentData.radioValue = 1
    componentData.cycle01 = 1
    componentData.cycle02 = 2
    componentData.average01 = 1
    componentData.average02 = 1
    componentData.checkboxList = []
    componentData.checkCopy = [1]
    componentData.monthList = [
      {
        key: 1,
        value: '一月',
      },
      {
        key: 2,
        value: '二月',
      },
      {
        key: 3,
        value: '三月',
      },
      {
        key: 4,
        value: '四月',
      },
      {
        key: 5,
        value: '五月',
      },
      {
        key: 6,
        value: '六月',
      },
      {
        key: 7,
        value: '七月',
      },
      {
        key: 8,
        value: '八月',
      },
      {
        key: 9,
        value: '九月',
      },
      {
        key: 10,
        value: '十月',
      },
      {
        key: 11,
        value: '十一月',
      },
      {
        key: 12,
        value: '十二月',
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
      this.cycle01 = this.$props.check(this.cycle01, 1, 11)
      this.cycle02 = this.$props.check(this.cycle02, this.cycle01 + 1, 12)
      return `${this.cycle01}-${this.cycle02}`
    },
    /**
     * 间隔总数
     * @returns {String} 处理后得到的文本
     */
    averageTotal()
    {
      this.average01 = this.$props.check(this.average01, 1, 11)
      this.average02 = this.$props.check(this.average02, 1, 12 - this.average01)
      return `${this.average01}/${this.average02}`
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
     * 提供 $props.cron.month 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.cron.month
    },
    /**
     * 提供 [radioValue, cycleTotal, averageTotal, checkboxString] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource2()
    {
      return [this.radioValue, this.cycleTotal, this.averageTotal, this.checkboxString]
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.cron.month 变化并执行对应处理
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
       * 响应 [radioValue, cycleTotal, averageTotal, checkboxString] 变化并执行对应处理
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
      else if (value.indexOf('-') > -1)
      {
        const indexArr = value.split('-')
        this.cycle01 = Number(indexArr[0])
        this.cycle02 = Number(indexArr[1])
        this.radioValue = 2
      }
      else if (value.indexOf('/') > -1)
      {
        const indexArr = value.split('/')
        this.average01 = Number(indexArr[0])
        this.average02 = Number(indexArr[1])
        this.radioValue = 3
      }
      else
      {
        this.checkboxList = [...new Set(value.split(',').map((item) => Number(item)))]
        this.radioValue = 4
      }
    },
    /**
     * 处理单选项变更
     */
    onRadioChange()
    {
      switch (this.radioValue)
      {
        case 1:
          this.$emit('update', 'month', '*', 'month')
          break
        case 2:
          this.$emit('update', 'month', this.cycleTotal, 'month')
          break
        case 3:
          this.$emit('update', 'month', this.averageTotal, 'month')
          break
        case 4:
          if (this.checkboxList.length === 0)
          {
            this.checkboxList.push(this.checkCopy[0])
          }
          else
          {
            this.checkCopy = this.checkboxList
          }
          this.$emit('update', 'month', this.checkboxString, 'month')
          break
      }
    },
  },
}
</script>
