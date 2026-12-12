<style lang="scss" scoped>
.file-statistics { margin-bottom: 16px; }
.file-statistics-header { display: flex; padding-left: 10px; border-left: 3px solid var(--el-color-primary); margin-bottom: 14px; align-items: center; justify-content: space-between; }
.file-statistics-title { font-size: 16px; font-weight: 600; color: var(--el-text-color-primary); line-height: 22px; }
.file-statistics-tip { margin-top: 2px; font-size: 12px; color: var(--el-text-color-secondary); line-height: 18px; }
.file-statistics-content { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 14px; }
.file-stat-item { position: relative; overflow: hidden; min-width: 0; min-height: 118px; padding: 16px; border: 1px solid var(--el-border-color-lighter); background: linear-gradient(145deg, color-mix(in srgb, var(--stat-color) 9%, var(--el-bg-color)) 0%, var(--el-bg-color) 58%); box-shadow: 0 4px 14px rgba(31, 45, 61, 0.05); border-radius: 10px; --stat-color: var(--el-color-primary); transition: transform 0.2s ease, box-shadow 0.2s ease; }
.file-stat-item::after { position: absolute; right: -22px; bottom: -28px; width: 78px; height: 78px; background-color: var(--stat-color); content: ""; border-radius: 50%; opacity: 0.05; }
.file-stat-item:hover { box-shadow: 0 8px 22px rgba(31, 45, 61, 0.09); transform: translateY(-2px); }
.file-stat-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.file-stat-title { font-size: 13px; color: var(--el-text-color-secondary); line-height: 20px; }
.file-stat-value { margin-top: 5px; font-size: 25px; font-weight: 650; color: var(--el-text-color-primary); white-space: nowrap; line-height: 32px; }
.file-stat-icon { display: flex; width: 38px; height: 38px; background-color: color-mix(in srgb, var(--stat-color) 12%, transparent); font-size: 20px; color: var(--stat-color); border-radius: 10px; flex: 0 0 38px; align-items: center; justify-content: center; }
.file-stat-extra { display: flex; margin-top: 12px; font-size: 12px; color: var(--el-text-color-secondary); white-space: nowrap; gap: 12px; line-height: 18px; }
.stat-purple { --stat-color: #7c5ce7; }
.stat-green { --stat-color: #20a162; }
.stat-orange { --stat-color: #e58a17; }
.stat-red { --stat-color: #e45656; }
.stat-cyan { --stat-color: #168d9c; }
@media (max-width: 1280px) {
  .file-statistics-content { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .file-statistics-content { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .file-statistics-content { grid-template-columns: minmax(0, 1fr); }
}
</style>

<template>
  <!-- 页面内容 -->
  <section class="file-statistics">
    <div class="file-statistics-header">
      <div>
        <div class="file-statistics-title">文件概览</div>
        <div class="file-statistics-tip">统计数据随当前查询条件实时更新</div>
      </div>
    </div>
    <div class="file-statistics-content">
      <div class="file-stat-item stat-primary">
        <div class="file-stat-main">
          <div>
            <div class="file-stat-title">文件总数</div>
            <div class="file-stat-value">{{ stats.totalCount }}</div>
          </div>
          <div class="file-stat-icon">
            <el-icon><files /></el-icon>
          </div>
        </div>
        <div class="file-stat-extra">
          <span>正常 {{ stats.activeCount }}</span>
          <span>回收站 {{ stats.deletedCount }}</span>
        </div>
      </div>

      <div class="file-stat-item stat-purple">
        <div class="file-stat-main">
          <div>
            <div class="file-stat-title">占用空间</div>
            <div class="file-stat-value">{{ formatFileSize(stats.totalSize) }}</div>
          </div>
          <div class="file-stat-icon">
            <el-icon><data-line /></el-icon>
          </div>
        </div>
        <div class="file-stat-extra">
          <span>全部文件累计占用</span>
        </div>
      </div>

      <div class="file-stat-item stat-green">
        <div class="file-stat-main">
          <div>
            <div class="file-stat-title">公开文件空间</div>
            <div class="file-stat-value">{{ formatFileSize(stats.publicSize) }}</div>
          </div>
          <div class="file-stat-icon">
            <el-icon><folder-opened /></el-icon>
          </div>
        </div>
        <div class="file-stat-extra">
          <span>占总空间 {{ formatPercentage(stats.publicSize) }}</span>
        </div>
      </div>

      <div class="file-stat-item stat-orange">
        <div class="file-stat-main">
          <div>
            <div class="file-stat-title">受保护文件空间</div>
            <div class="file-stat-value">{{ formatFileSize(stats.privateSize) }}</div>
          </div>
          <div class="file-stat-icon">
            <el-icon><lock /></el-icon>
          </div>
        </div>
        <div class="file-stat-extra">
          <span>占总空间 {{ formatPercentage(stats.privateSize) }}</span>
        </div>
      </div>

      <div class="file-stat-item stat-red">
        <div class="file-stat-main">
          <div>
            <div class="file-stat-title">已过期文件</div>
            <div class="file-stat-value">{{ stats.expiredCount }}</div>
          </div>
          <div class="file-stat-icon">
            <el-icon><timer /></el-icon>
          </div>
        </div>
        <div class="file-stat-extra">
          <span>7天内到期 {{ stats.retentionExpiringCount }}</span>
        </div>
      </div>

      <div class="file-stat-item stat-cyan">
        <div class="file-stat-main">
          <div>
            <div class="file-stat-title">即将过期授权</div>
            <div class="file-stat-value">{{ stats.aclExpiringCount }}</div>
          </div>
          <div class="file-stat-icon">
            <el-icon><key /></el-icon>
          </div>
        </div>
        <div class="file-stat-extra">
          <span>7天内失效的 ACL 项</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
/**
 * 组件名称：FileStatistics
 * 功能说明：页面 / 系统管理 / 文件 / 组件 / 文件统计组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object} stats - 统计
 *
 * 变量说明：
 * @data {Function} formatFileSize - 模板使用的格式化文件大小
 *
 * 事件说明：
 * @event formatPercentage - 格式化百分比
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { DataLine, Files, FolderOpened, Key, Lock, Timer } from '@element-plus/icons-vue'
import { formatFileSize } from './fileFormatters'
export default
{
  components:
  {
    DataLine,
    Files,
    FolderOpened,
    Key,
    Lock,
    Timer,
  },
  props:
  {
    stats: { type: Object, required: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.formatFileSize = formatFileSize
    return componentData
  },
  methods:
  {
    /**
     * 格式化百分比
     * @param {unknown} size - 大小
     * @returns {String} 处理后得到的文本
     */
    formatPercentage(size)
    {
      const totalSize = Number(this.$props.stats.totalSize || 0)
      if (!totalSize) return '0%'
      const percentage = (Number(size || 0) / totalSize) * 100
      return `${percentage >= 10 ? percentage.toFixed(0) : percentage.toFixed(1)}%`
    },
  },
}
</script>
