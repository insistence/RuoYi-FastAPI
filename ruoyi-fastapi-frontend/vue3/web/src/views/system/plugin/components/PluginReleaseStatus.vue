<style lang="scss" scoped>
.plugin-release-status { display: flex; align-items: center; flex-direction: column; gap: 4px; }
.plugin-release-workers { font-size: 12px; color: var(--el-text-color-regular); line-height: 1.5; }
</style>

<template>
  <div class="plugin-release-status">
    <el-tag :type="view.tagType">{{ view.label }}</el-tag>
    <span class="plugin-release-workers">{{ view.workerSummary }}</span>
  </div>
</template>

<script>
/**
 * 组件名称：PluginReleaseStatus
 * 功能说明：页面 / 系统管理 / 插件 / 组件 / 插件Release状态组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object} plugin - 插件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getPluginReleaseView } from '@/utils/pluginReleaseFormatter'
export default
{
  name: 'PluginReleaseStatus',
  props:
  {
    plugin: { type: Object, required: true },
  },
  computed:
  {
    /**
     * 查看
     * @returns {unknown} 当前处理结果
     */
    view()
    {
      return getPluginReleaseView(this.$props.plugin)
    },
  },
}
</script>
