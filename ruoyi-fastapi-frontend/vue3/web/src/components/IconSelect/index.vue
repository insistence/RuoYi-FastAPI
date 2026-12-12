<style lang="scss" scoped>
.icon-body { width: 100%; padding: 10px; }
.icon-body .icon-search { position: relative; margin-bottom: 5px; }
.icon-body .icon-list { overflow: auto; height: 200px; }
.icon-body .icon-list .list-container { display: flex; flex-wrap: wrap; }
.icon-body .icon-list .list-container .icon-item-wrapper { display: flex; width: 33.3333333333%; height: 25px; line-height: 25px; cursor: pointer; }
.icon-body .icon-list .list-container .icon-item-wrapper .icon-item { display: flex; max-width: 100%; height: 100%; padding: 0 5px; }
.icon-body .icon-list .list-container .icon-item-wrapper .icon-item:hover { background: #ececec; border-radius: 5px; }
.icon-body .icon-list .list-container .icon-item-wrapper .icon-item .icon { flex-shrink: 0; }
.icon-body .icon-list .list-container .icon-item-wrapper .icon-item span { display: inline-block; overflow: hidden; padding-left: 2px; vertical-align: -0.15em; white-space: nowrap; text-overflow: ellipsis; fill: currentColor; }
.icon-body .icon-list .list-container .icon-item-wrapper .icon-item.active { background: #ececec; border-radius: 5px; }
</style>

<template>
  <div class="icon-body">
    <el-input
      class="icon-search"
      v-model="iconName"
      clearable
      placeholder="请输入图标名称"
      @clear="filterIcons"
      @input="filterIcons">
      <template #suffix><i class="el-icon-search el-input__icon" /></template>
    </el-input>
    <div class="icon-list">
      <div class="list-container">
        <div
          class="icon-item-wrapper"
          :key="index"
          v-for="(item, index) in iconList"
          @click="selectedIcon(item)">
          <div :class="getActiveIconItemClass(item)">
            <svg-icon
              style="height: 25px; width: 16px"
              :icon-class="item"
              class-name="icon" />
            <span>{{ item }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：组件 / 图标选择 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} activeIcon - 激活图标
 *
 * 变量说明：
 * @data {String}  iconName - 图标名称
 * @data {unknown} iconList - 图标列表
 *
 * 事件说明：
 * @event filterIcons            - 筛选图标
 * @event selectedIcon           - 选中图标
 * @event reset                  - 重置
 * @event getActiveIconItemClass - 计算div的动态类名
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import icons from './requireIcons'
export default
{
  emits: ['selected'],
  expose: ['reset'],
  props:
  {
    activeIcon: { type: String },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.iconName = ''
    componentData.iconList = icons
    return componentData
  },
  methods:
  {
    /**
     * 筛选图标
     */
    filterIcons()
    {
      this.iconList = icons
      if (this.iconName)
      {
        this.iconList = icons.filter((item) => item.indexOf(this.iconName) !== -1)
      }
    },
    /**
     * 选中图标
     * @param {String} name - 名称
     */
    selectedIcon(name)
    {
      this.$emit('selected', name)
      document.body.click()
    },
    /**
     * 重置
     */
    reset()
    {
      this.iconName = ''
      this.iconList = icons
    },
    /**
     * 计算div的动态类名
     * @param {unknown} item - 模板作用域中的项目
     * @returns {Array} 模板绑定结果
     */
    getActiveIconItemClass(item)
    {
      return [
        'icon-item',
        {
          active: this.activeIcon === item,
        },
      ]
    },
  },
}
</script>
