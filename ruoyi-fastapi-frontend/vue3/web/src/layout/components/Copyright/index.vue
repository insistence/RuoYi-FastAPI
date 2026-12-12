<style lang="scss" scoped>
.copyright { position: fixed; left: 0; right: 0; bottom: 0; z-index: 999; height: 36px; padding: 10px 20px; border-top: 1px solid #e7e7e7; background-color: #f8f8f8; font-size: 14px; color: #666; text-align: right; }
</style>

<template>
  <footer class="copyright" v-if="visible">
    <span>{{ content }}</span>
  </footer>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：布局 / 组件 / Copyright / 索引组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} settingsStore - 设置状态仓库
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import useSettingsStore from '@/store/modules/settings'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.settingsStore = useSettingsStore()
    return componentData
  },
  computed:
  {
    /**
     * 显示状态
     * @returns {unknown} 当前处理结果
     */
    visible()
    {
      return this.settingsStore.footerVisible
    },
    /**
     * 内容
     * @returns {unknown} 当前处理结果
     */
    content()
    {
      return this.settingsStore.footerContent
    },
  },
}
</script>
