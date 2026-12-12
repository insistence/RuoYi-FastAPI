<style lang="scss" scoped>
.icon-ul { padding: 0; margin: 0; font-size: 0; }
.icon-ul li { display: inline-flex; overflow: hidden; width: 16.66%; height: 108px; padding: 6px 6px 6px 6px; font-size: 14px; text-align: center; list-style-type: none; box-sizing: border-box; cursor: pointer; align-items: center; justify-content: center; }
.icon-ul li:hover { background: #f2f2f2; }
.icon-ul li.active-item { background: #e1f3fb; color: #7a6df0; }
.icon-ul li i { margin-bottom: 10px; font-size: 30px; line-height: 50px; }
.icon-dialog :deep() .el-dialog { display: flex; overflow: hidden; max-height: 92vh; margin-bottom: 0; margin-top: 4vh !important; border-radius: 8px; flex-direction: column; box-sizing: border-box; }
.icon-dialog :deep() .el-dialog .el-dialog__header { padding-top: 14px; }
.icon-dialog :deep() .el-dialog .el-dialog__body { overflow: auto; padding: 0; margin: 0 20px 20px 20px; }
</style>

<template>
  <div class="icon-dialog">
    <el-dialog
      v-model="value"
      width="980px"
      :close-on-click-modal="false"
      :modal-append-to-body="false"
      @open="onOpen"
      @close="onClose">
      <template #header="{ close, titleId, titleClass }">
        选择图标
        <el-input
          v-model="key"
          :style="elInputStyle"
          size="small"
          placeholder="请输入图标名称"
          prefix-icon="Search"
          clearable />
      </template>
      <ul class="icon-ul">
        <li
          :class="getActiveIconClass(icon)"
          :key="icon"
          v-for="icon in iconList"
          @click="onSelect(icon)">
          <div>
            <el-icon :size="30">
              <component :is="icon" />
            </el-icon>
            <div>{{ icon }}</div>
          </div>
        </li>
      </ul>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：IconsDialog
 * 功能说明：页面 / 开发工具 / 表单构建 / 图标对话框组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {unknown} modelValue - 模型值
 *
 * 变量说明：
 * @data {Array}  iconList   - 图标列表
 * @data {Array}  originList - 来源列表
 * @data {String} key        - 键
 * @data {String} active     - 激活
 *
 * 事件说明：
 * @event onOpen             - 处理打开状态
 * @event onClose            - 处理关闭
 * @event onSelect           - 处理选择
 * @event getActiveIconClass - 计算li的动态类名
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
export default
{
  emits: ['select', 'update:modelValue'],
  props:
  {
    modelValue: {},
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.iconList = []
    componentData.originList = markRaw([])
    componentData.key = ''
    componentData.active = ''
    return componentData
  },
  computed:
  {
    value:
    {
      /**
       * 读取 value 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.modelValue
      },
      /**
       * 更新 value 的值
       * @param {unknown} value - 值
       */
      set(value)
      {
        this.$emit('update:modelValue', value)
      },
    },
    /**
     * 提供 key 的监听值
     * @returns {String} 处理后得到的文本
     */
    watchSource1()
    {
      return this.key
    },
    /**
     * 计算组件-input的动态样式
     * @returns {Object} 模板绑定结果
     */
    elInputStyle()
    {
      return {
        width: '260px',
      }
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 key 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((val) =>
        {
          if (val)
          {
            this.iconList = this.originList.filter((name) => name.indexOf(val) > -1)
          }
          else
          {
            this.iconList = this.originList
          }
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    for (const [key] of Object.entries(ElementPlusIconsVue))
    {
      this.iconList.push(key)
      this.originList.push(key)
    }
  },
  methods:
  {
    /**
     * 处理打开状态
     */
    onOpen()
    {
    },
    /**
     * 处理关闭
     */
    onClose()
    {
    },
    /**
     * 处理选择
     * @param {unknown} icon - 图标
     */
    onSelect(icon)
    {
      this.active = icon
      this.$emit('select', icon)
      this.value = false
    },
    /**
     * 计算li的动态类名
     * @param {unknown} icon - 模板作用域中的icon
     * @returns {String} 模板绑定结果
     */
    getActiveIconClass(icon)
    {
      return this.active === icon ? 'active-item' : ''
    },
  },
}
</script>
