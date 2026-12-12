<style lang="scss" scoped>
.pop_btn { margin-top: 20px; text-align: center; }
.popup-main { position: relative; overflow: hidden; margin: 10px auto; font-size: 12px; border-radius: 5px; }
.popup-title { overflow: hidden; padding-top: 6px; background: #f2f2f2; line-height: 34px; }
.popup-result { position: relative; padding: 15px 10px 10px; border: 1px solid #ccc; margin: 25px auto; box-sizing: border-box; line-height: 24px; }
.popup-result .title { position: absolute; left: 50%; top: -28px; width: 140px; margin-left: -70px; background: #fff; font-size: 14px; text-align: center; line-height: 30px; }
.popup-result table { width: 100%; margin: 0 auto; text-align: center; }
.popup-result table td:not(.result) { width: 3.5rem; min-width: 3.5rem; max-width: 3.5rem; }
.popup-result table span { display: block; overflow: hidden; width: 100%; height: 30px; border: 1px solid #e8e8e8; font-family: arial; white-space: nowrap; line-height: 30px; }
.popup-result-scroll { overflow-y: auto; height: 10em; font-size: 12px; line-height: 24px; }
</style>

<template>
  <div>
    <!-- 分页签内容 -->
    <el-tabs type="border-card">
      <!-- 秒 -->
      <el-tab-pane v-if="shouldHide('second')" label="秒">
        <crontab-second
          ref="cronsecond"
          :check="checkNumber"
          :cron="crontabValueObj"
          @update="updateCrontabValue" />
      </el-tab-pane>

      <!-- 分钟 -->
      <el-tab-pane v-if="shouldHide('min')" label="分钟">
        <crontab-min
          ref="cronmin"
          :check="checkNumber"
          :cron="crontabValueObj"
          @update="updateCrontabValue" />
      </el-tab-pane>

      <!-- 小时 -->
      <el-tab-pane v-if="shouldHide('hour')" label="小时">
        <crontab-hour
          ref="cronhour"
          :check="checkNumber"
          :cron="crontabValueObj"
          @update="updateCrontabValue" />
      </el-tab-pane>

      <!-- 日 -->
      <el-tab-pane v-if="shouldHide('day')" label="日">
        <crontab-day
          ref="cronday"
          :check="checkNumber"
          :cron="crontabValueObj"
          @update="updateCrontabValue" />
      </el-tab-pane>

      <!-- 月 -->
      <el-tab-pane v-if="shouldHide('month')" label="月">
        <crontab-month
          ref="cronmonth"
          :check="checkNumber"
          :cron="crontabValueObj"
          @update="updateCrontabValue" />
      </el-tab-pane>

      <!-- 周 -->
      <el-tab-pane v-if="shouldHide('week')" label="周">
        <crontab-week
          ref="cronweek"
          :check="checkNumber"
          :cron="crontabValueObj"
          @update="updateCrontabValue" />
      </el-tab-pane>

      <!-- 年 -->
      <el-tab-pane v-if="shouldHide('year')" label="年">
        <crontab-year
          ref="cronyear"
          :check="checkNumber"
          :cron="crontabValueObj"
          @update="updateCrontabValue" />
      </el-tab-pane>
    </el-tabs>

    <div class="popup-main">
      <div class="popup-result">
        <p class="title">时间表达式</p>
        <table>
          <thead>
            <tr>
              <th :key="item" v-for="item of tabTitles">
                {{ item }}
              </th>
              <th>Cron 表达式</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <span v-if="crontabValueObj.second.length < 10">{{ crontabValueObj.second }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.second"
                  placement="top"><span>{{ crontabValueObj.second }}</span></el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.min.length < 10">{{ crontabValueObj.min }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.min"
                  placement="top"><span>{{ crontabValueObj.min }}</span></el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.hour.length < 10">{{ crontabValueObj.hour }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.hour"
                  placement="top"><span>{{ crontabValueObj.hour }}</span></el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.day.length < 10">{{ crontabValueObj.day }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.day"
                  placement="top"><span>{{ crontabValueObj.day }}</span></el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.month.length < 10">{{ crontabValueObj.month }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.month"
                  placement="top"><span>{{ crontabValueObj.month }}</span></el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.week.length < 10">{{ crontabValueObj.week }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.week"
                  placement="top"><span>{{ crontabValueObj.week }}</span></el-tooltip>
              </td>
              <td>
                <span v-if="crontabValueObj.year.length < 10">{{ crontabValueObj.year }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueObj.year"
                  placement="top"><span>{{ crontabValueObj.year }}</span></el-tooltip>
              </td>
              <td class="result">
                <span v-if="crontabValueString.length < 90">{{ crontabValueString }}</span>
                <el-tooltip
                  v-else
                  :content="crontabValueString"
                  placement="top"><span>{{ crontabValueString }}</span></el-tooltip>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <crontab-result :ex="crontabValueString" :time-zone="timeZone"></crontab-result>

      <div class="pop_btn">
        <el-button type="primary" @click="submitFill">确定</el-button>
        <el-button type="warning" @click="clearCron">重置</el-button>
        <el-button @click="hidePopup">取消</el-button>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：组件 / 定时表达式 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array}  hideComponent - 隐藏组件
 * @prop {String} expression    - 表达式
 * @prop {String} timeZone      - 时间时区
 *
 * 变量说明：
 * @data {Array}  tabTitles       - 页签Titles
 * @data {Number} tabActive       - 页签激活
 * @data {Array}  hideComponent   - 隐藏组件
 * @data {String} expression      - 表达式
 * @data {Object} crontabValueObj - 定时表达式值对象
 *
 * 事件说明：
 * @event shouldHide         - 判断隐藏
 * @event resolveExp         - 解析表达式
 * @event tabCheck           - 页签切换值 页签切换值
 * @event updateCrontabValue - 由子组件触发，更改表达式组成的字段值 由子组件触发，更改表达式组成的字段值
 * @event checkNumber        - 表单选项的子组件校验数字格式（通过-props传递） 表单选项的子组件校验数字格式（通过-props传递）
 * @event hidePopup          - 隐藏弹窗 隐藏弹窗
 * @event submitFill         - 填充表达式 填充表达式
 * @event clearCron          - 清除计划表达式
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import CrontabSecond from './second.vue'
import CrontabMin from './min.vue'
import CrontabHour from './hour.vue'
import CrontabDay from './day.vue'
import CrontabMonth from './month.vue'
import CrontabWeek from './week.vue'
import CrontabYear from './year.vue'
import CrontabResult from './result.vue'
export default
{
  emits: ['hide', 'fill'],
  components:
  {
    CrontabSecond,
    CrontabMin,
    CrontabHour,
    CrontabDay,
    CrontabMonth,
    CrontabWeek,
    CrontabYear,
    CrontabResult,
  },
  props:
  {
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    hideComponent: { type: Array, default: () => [] },
    expression: { type: String, default: '' },
    timeZone: { type: String, required: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.tabTitles = ['秒', '分钟', '小时', '日', '月', '周', '年']
    componentData.tabActive = 0
    componentData.hideComponent = []
    componentData.expression = ''
    componentData.crontabValueObj = {
      second: '*',
      min: '*',
      hour: '*',
      day: '*',
      month: '*',
      week: '?',
      year: '',
    }
    return componentData
  },
  computed:
  {
    /**
     * 定时表达式值字符串
     * @returns {String} 处理后得到的文本
     */
    crontabValueString()
    {
      const obj = this.crontabValueObj
      return `${obj.second} ${obj.min} ${obj.hour} ${obj.day} ${obj.month} ${obj.week}${obj.year === '' ? '' : ` ${obj.year}`}`
    },
    /**
     * 提供 expression 的监听值
     * @returns {String} 处理后得到的文本
     */
    watchSource1()
    {
      return this.expression
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 expression 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (() => this.resolveExp())(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.expression = this.$props.expression
    this.hideComponent = this.$props.hideComponent
  },
  methods:
  {
    /**
     * 判断隐藏
     * @param {String|Number} key - 键
     * @returns {Boolean} 是否满足对应条件
     */
    shouldHide(key)
    {
      return !(this.hideComponent && this.hideComponent.includes(key))
    },
    /**
     * 解析表达式
     */
    resolveExp()
    {
      // 反解析 表达式
      if (this.expression)
      {
        const arr = this.expression.split(/\s+/)
        if (arr.length >= 6)
        {
          //6 位以上是合法表达式
          const obj = {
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
        }
      }
      else
      {
        // 没有传入的表达式 则还原
        this.clearCron()
      }
    },
    /**
     * 页签切换值
     * @param {Number} index - 索引
     */
    tabCheck(index)
    {
      this.tabActive = index
    },
    /**
     * 由子组件触发，更改表达式组成的字段值
     * @param {String} name - 名称
     * @param {unknown} value - 值
     * @param {unknown} from - From
     */
    updateCrontabValue(name, value, from)
    {
      this.crontabValueObj[name] = value
    },
    /**
     * 表单选项的子组件校验数字格式（通过-props传递）
     * @param {unknown} value - 值
     * @param {unknown} minLimit - 最小值条数
     * @param {unknown} maxLimit - 最大值条数
     * @returns {unknown} 当前处理结果
     */
    checkNumber(value, minLimit, maxLimit)
    {
      // 检查必须为整数
      value = Math.floor(value)
      if (value < minLimit)
      {
        value = minLimit
      }
      else if (value > maxLimit)
      {
        value = maxLimit
      }
      return value
    },
    /**
     * 隐藏弹窗
     */
    hidePopup()
    {
      this.$emit('hide')
    },
    /**
     * 填充表达式
     */
    submitFill()
    {
      this.$emit('fill', this.crontabValueString)
      this.hidePopup()
    },
    /**
     * 清除计划表达式
     */
    clearCron()
    {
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
    },
  },
}
</script>
