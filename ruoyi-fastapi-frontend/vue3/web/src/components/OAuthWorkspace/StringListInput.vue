<style lang="scss" scoped>
.string-list-input { width: 100%; }
.string-list-row { display: grid; margin-bottom: 8px; grid-template-columns: minmax(0, 1fr) 36px; gap: 6px; }
.string-list-row :deep(.el-button) { width: 36px; margin: 0; }
.add-row { margin-left: 0; }
</style>

<template>
  <div class="string-list-input">
    <div
      class="string-list-row"
      :key="index"
      v-for="(_item, index) in localItems">
      <el-input
        v-model="localItems[index]"
        :placeholder="placeholder"
        @blur="emitValue"
        @keyup.enter="appendAfter(index)" />
      <el-button
        text
        type="danger"
        icon="Delete"
        :aria-label="`删除第 ${index + 1} 项`"
        @click="remove(index)" />
    </div>
    <el-button
      class="add-row"
      text
      type="primary"
      icon="Plus"
      @click="append">
      {{ addText }}
    </el-button>
  </div>
</template>

<script>
/**
 * 组件名称：StringListInput
 * 功能说明：组件 / OAuthWorkspace / 字符串列表输入组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Array}  modelValue  - 模型值
 * @prop {String} placeholder - 占位提示
 * @prop {String} addText     - 添加文本
 *
 * 变量说明：
 * @data {Array} localItems - Local项集合
 *
 * 事件说明：
 * @event syncFromValue - 同步外部列表，空列表保留一个输入行
 * @event emitValue     - 过滤空值并更新列表绑定
 * @event append        - 新增输入行
 * @event appendAfter   - 在当前非空输入行后插入一行
 * @event remove        - 删除输入行并更新列表绑定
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
  emits: ['update:modelValue'],
  props:
  {
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    modelValue: { type: Array, default: () => [] },
    placeholder: { type: String, default: '' },
    addText: { type: String, default: '添加一项' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.localItems = []
    return componentData
  },
  computed:
  {
    /**
     * 提供 $props.modelValue 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.modelValue
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.modelValue 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return this.syncFromValue(newValue, oldValue, onCleanup)
      },
      immediate: true,
      deep: true,
    },
  },
  methods:
  {
    /**
     * 同步外部列表，空列表保留一个输入行
     * @param {unknown} value - 值
     */
    syncFromValue(value)
    {
      const items = Array.isArray(value) ? value.map((item) => String(item ?? '')) : []
      this.localItems = items.length ? items : ['']
    },
    /**
     * 过滤空值并更新列表绑定
     */
    emitValue()
    {
      this.$emit('update:modelValue', this.localItems.map((item) => item.trim()).filter(Boolean))
    },
    /**
     * 新增输入行
     */
    append()
    {
      this.localItems.push('')
    },
    /**
     * 在当前非空输入行后插入一行
     * @param {Number} index - 索引
     */
    appendAfter(index)
    {
      if (!this.localItems[index]?.trim())
      {
        return
      }
      this.localItems.splice(index + 1, 0, '')
    },
    /**
     * 删除输入行并更新列表绑定
     * @param {Number} index - 索引
     */
    remove(index)
    {
      this.localItems.splice(index, 1)
      if (!this.localItems.length)
      {
        this.localItems.push('')
      }
      this.emitValue()
    },
  },
}
</script>
