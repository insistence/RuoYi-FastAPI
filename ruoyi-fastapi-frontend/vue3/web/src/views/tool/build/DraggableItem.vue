<style lang="scss" scoped>
</style>

<template>
  <el-col
    :class="className"
    :span="element.span"
    @click.stop="activeItem(element)">
    <el-form-item
      v-if="element.layout === 'colFormItem'"
      :label="element.label"
      :label-width="element.labelWidth ? element.labelWidth + 'px' : null"
      :required="element.required">
      <render
        v-model="element.defaultValue"
        :key="element.tag"
        :conf="element" />
    </el-form-item>
    <el-row
      :class="element.class"
      v-else
      :gutter="element.gutter"
      @click.stop="activeItem(element)">
      <span class="component-name"> {{ element.componentName }} </span>
      <draggable
        ref="draggableItemRef"
        class="drag-wrapper"
        group="componentsGroup"
        :animation="340"
        :list="element.children"
        item-key="label"
        :component-data="getComponentData()">
        <template #item="scoped">
          <draggable-item
            :key="scoped.element.renderKey"
            :drawing-list="element.children"
            :element="scoped.element"
            :index="index"
            :active-id="activeId"
            :form-conf="formConf"
            @active-item="activeItem(scoped.element)"
            @copy-item="copyItem(scoped.element, element.children)"
            @delete-item="deleteItem(scoped.index, element.children)" />
        </template>
      </draggable>
    </el-row>
    <span
      class="drawing-item-copy"
      title="复制"
      @click.stop="copyItem(element)">
      <el-icon><copy-document /></el-icon>
    </span>
    <span
      class="drawing-item-delete"
      title="删除"
      @click.stop="deleteItem(index)">
      <el-icon><delete /></el-icon>
    </span>
  </el-col>
</template>

<script>
/**
 * 组件名称：DraggableItem
 * 功能说明：页面 / 开发工具 / 表单构建 / Draggable项组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object}        element     - 元素
 * @prop {Number}        index       - 索引
 * @prop {Array}         drawingList - 表单设计列表
 * @prop {String|Number} activeId    - 激活标识
 * @prop {Object}        formConf    - 表单配置
 *
 * 变量说明：
 * @data {String} className - 类名名称
 *
 * 事件说明：
 * @event activeItem       - 激活项
 * @event copyItem         - 复制项
 * @event deleteItem       - 删除项
 * @event getComponentData - 获取组件数据
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import draggable from 'vuedraggable/dist/vuedraggable.common'
import render from '@/utils/generator/render'
export default
{
  name: 'DraggableItem',
  emits: ['active-item', 'copy-item', 'delete-item'],
  components:
  {
    draggable,
    render,
  },
  props:
  {
    element: Object,
    index: Number,
    drawingList: Array,
    activeId: { type: [String, Number] },
    formConf: Object,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.className = ''
    return componentData
  },
  computed:
  {
    /**
     * 提供 $props.activeId 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.activeId
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.activeId 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          this.className =
            (this.$props.element.layout === 'rowFormItem' ? 'drawing-row-item' : 'drawing-item') +
            (val === this.$props.element.formId ? ' active-from-item' : '')
          if (this.$props.formConf.unFocusedComponentBorder)
          {
            this.className += ' unfocus-bordered'
          }
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  methods:
  {
    /**
     * 激活项
     * @param {unknown} item - 项
     */
    activeItem(item)
    {
      this.$emit('active-item', item)
    },
    /**
     * 复制项
     * @param {unknown} item - 项
     * @param {unknown} parent - 父级
     */
    copyItem(item, parent)
    {
      this.$emit('copy-item', item, parent ?? this.$props.drawingList)
    },
    /**
     * 删除项
     * @param {unknown} item - 项
     * @param {unknown} parent - 父级
     */
    deleteItem(item, parent)
    {
      this.$emit('delete-item', item, parent ?? this.$props.drawingList)
    },
    /**
     * 获取组件数据
     * @returns {Object} 处理后得到的对象
     */
    getComponentData()
    {
      return {
        gutter: this.$props.element.gutter,
        justify: this.$props.element.justify,
        align: this.$props.element.align,
      }
    },
  },
}
</script>
