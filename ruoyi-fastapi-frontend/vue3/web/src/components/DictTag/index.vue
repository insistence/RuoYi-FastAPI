<style lang="scss" scoped>
.el-tag + .el-tag { margin-left: 10px; }
</style>

<template>
  <div>
    <template :key="item.value" v-for="(item, index) in options">
      <template v-if="isValueMatch(item.value)">
        <span
          :class="item.elTagClass"
          :key="item.value"
          v-if="getItemVisible(item)"
          :index="index">{{ item.label + ' ' }}</span>
        <el-tag
          :class="item.elTagClass"
          :key="item.value + ''"
          v-else
          :disable-transitions="true"
          :index="index"
          :type="item.elTagType">{{ item.label + ' ' }}</el-tag>
      </template>
    </template>
    <template v-if="unmatchShowValueVisible"> {{ unmatchArray | handleArray }} </template>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：按字典值显示对应文本和状态标签
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array}   options   - 数据
 * @prop {unknown} value     - 当前的值
 * @prop {Boolean} showValue - 当未找到匹配的数据时，显示值
 * @prop {String}  separator - 分隔符
 *
 * 变量说明：
 * @data {Array} unmatchArray - 记录未匹配的项
 *
 * 事件说明：
 * @event handleArray    - 处理数组
 * @event isValueMatch   - 判断值Match
 * @event getItemVisible - 计算span的显示条件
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
  props:
  {
    // 数据
    options: { type: Array, default: null },
    // 当前的值
    value: [Number, String, Array],
    // 当未找到匹配的数据时，显示value
    showValue: { type: Boolean, default: true },
    separator: { type: String, default: ',' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    // 记录未匹配的项

    componentData.unmatchArray = []
    return componentData
  },
  computed:
  {
    /**
     * 值集合
     * @returns {Array} 处理后得到的列表
     */
    values()
    {
      if (
        this.$props.value === null ||
        typeof this.$props.value === 'undefined' ||
        this.$props.value === ''
      )
        return []
      if (typeof this.$props.value === 'number' || typeof this.$props.value === 'boolean')
        return [this.$props.value]
      return Array.isArray(this.$props.value)
        ? this.$props.value.map((item) => `${item}`)
        : String(this.$props.value).split(this.$props.separator)
    },
    /**
     * Unmatch
     * @returns {Boolean} 是否满足对应条件
     */
    unmatch()
    {
      this.unmatchArray = []
      // 没有value不显示

      if (
        this.$props.value === null ||
        typeof this.$props.value === 'undefined' ||
        this.$props.value === '' ||
        !Array.isArray(this.$props.options) ||
        this.$props.options.length === 0
      )
        return false
      // 传入值为数组

      let unmatch = false
      // 添加一个标志来判断是否有未匹配项

      this.values.forEach((item) =>
      {
        if (!this.$props.options.some((v) => v.value == item))
        {
          this.unmatchArray.push(item)
          unmatch = true // 如果有未匹配项，将标志设置为true
        }
      })
      return unmatch // 返回标志的值
    },
    /**
     * 计算模板的显示条件
     * @returns {unknown} 模板绑定结果
     */
    unmatchShowValueVisible()
    {
      return this.unmatch && this.showValue
    },
  },
  methods:
  {
    /**
     * 处理数组
     * @param {unknown} array - 数组
     * @returns {unknown} 当前处理结果
     */
    handleArray(array)
    {
      if (array.length === 0) return ''
      return array.reduce((pre, cur) =>
      {
        return `${pre} ${cur}`
      })
    },
    /**
     * 判断值Match
     * @param {unknown} itemValue - 项值
     * @returns {Boolean} 是否满足对应条件
     */
    isValueMatch(itemValue)
    {
      return this.values.some((val) => val == itemValue)
    },
    /**
     * 计算span的显示条件
     * @param {unknown} item - 模板作用域中的项目
     * @returns {unknown} 模板绑定结果
     */
    getItemVisible(item)
    {
      return (
        (item.elTagType == 'default' || item.elTagType == '') &&
        (item.elTagClass == '' || item.elTagClass == null)
      )
    },
  },
}
</script>
