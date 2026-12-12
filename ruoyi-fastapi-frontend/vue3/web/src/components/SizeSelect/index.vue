<style lang="scss" scoped>
.size-icon--style { padding-right: 7px; font-size: 18px; line-height: 50px; }
</style>

<template>
  <div>
    <el-dropdown trigger="click" @command="handleSetSize">
      <div class="size-icon--style">
        <svg-icon class-name="size-icon" icon-class="size" />
      </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item
            :key="item.value"
            v-for="item of sizeOptions"
            :disabled="size === item.value"
            :command="item.value">
            {{ item.label }}
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：组件 / 大小选择 / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} appStore    - 应用状态仓库
 * @data {Array}  sizeOptions - 大小选项
 *
 * 事件说明：
 * @event handleSetSize - 处理集合大小
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import useAppStore from '@/store/modules/app'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.appStore = useAppStore()
    componentData.sizeOptions = [
      {
        label: '较大',
        value: 'large',
      },
      {
        label: '默认',
        value: 'default',
      },
      {
        label: '稍小',
        value: 'small',
      },
    ]
    return componentData
  },
  computed:
  {
    /**
     * 大小
     * @returns {unknown} 当前处理结果
     */
    size()
    {
      return this.appStore.size
    },
  },
  methods:
  {
    /**
     * 处理集合大小
     * @param {unknown} size - 大小
     */
    handleSetSize(size)
    {
      this.$modal.loading('正在设置布局大小，请稍候...')
      this.appStore.setSize(size)
      setTimeout('window.location.reload()', 1000)
    },
  },
}
</script>
