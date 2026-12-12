<style lang="scss" scoped>
.notice-page { max-width: 760px; padding: 8px 8px 20px; margin: 0 auto; animation: notice-fade-up 0.28s ease both; }
@keyframes notice-fade-up {
  from { transform: translateY(14px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.notice-type-tag { display: inline-flex; padding: 3px 12px; margin-bottom: 14px; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; border-radius: 2px; align-items: center; gap: 5px; }
.type-notify { border-left: 3px solid #d97706; background: var(--notice-tag-notify-bg, #fff8e6); color: var(--notice-tag-notify-color, #b7791f); }
.type-announce { border-left: 3px solid #38a169; background: var(--notice-tag-announce-bg, #e8f5e9); color: var(--notice-tag-announce-color, #276749); }
.notice-title { margin: 0 0 16px; font-size: 22px; font-weight: 700; color: var(--notice-title-color, #1a202c); letter-spacing: -0.2px; line-height: 1.45; }
.notice-meta { display: flex; padding: 12px 0; border-top: 1px solid var(--notice-border-color, #e9ecef); border-bottom: 1px solid var(--notice-border-color, #e9ecef); margin-bottom: 28px; align-items: center; flex-wrap: wrap; gap: 16px; }
.meta-item { display: flex; font-size: 12px; color: var(--notice-meta-color, #718096); align-items: center; gap: 5px; }
.meta-item .el-icon { font-size: 12px; color: var(--notice-meta-icon-color, #a0aec0); }
.status-dot { display: inline-block; width: 7px; height: 7px; margin-right: 4px; border-radius: 50%; }
.status-ok { background: #38a169; }
.status-off { background: #e53e3e; }
.notice-divider { display: flex; margin-bottom: 24px; align-items: center; gap: 12px; }
.notice-divider::before, .notice-divider::after { height: 1px; background: var(--notice-divider-gradient, linear-gradient(to right, transparent, #dee2e6, transparent)); content: ""; flex: 1; }
.notice-divider-dot { width: 6px; height: 6px; background: var(--notice-divider-dot-color, #cbd5e0); border-radius: 50%; }
.notice-body { min-height: 120px; padding: 28px 32px; background: var(--notice-body-bg, #fff); box-shadow: var(--notice-body-shadow, 0 1px 4px rgba(0, 0, 0, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.04)); border-radius: 6px; }
.notice-content { font-size: 14px; color: var(--notice-content-color, #2d3748); line-height: 1.85; word-break: break-word; }
.notice-content :deep(p) { margin: 0 0 1em; }
.notice-content :deep(h1), .notice-content :deep(h2), .notice-content :deep(h3) { margin: 1.4em 0 0.6em; font-weight: 700; color: var(--notice-title-color, #1a202c); }
.notice-content :deep(h1) { font-size: 18px; }
.notice-content :deep(h2) { font-size: 16px; }
.notice-content :deep(h3) { font-size: 14px; }
.notice-content :deep(a) { color: #3182ce; text-decoration: underline; }
.notice-content :deep(a:hover) { color: #2b6cb0; }
.notice-content :deep(img) { max-width: 100%; margin: 8px 0; border-radius: 4px; }
.notice-content :deep(ul), .notice-content :deep(ol) { padding-left: 20px; margin: 0 0 1em; }
.notice-content :deep(li) { margin-bottom: 4px; }
.notice-content :deep(blockquote) { padding: 6px 16px; border-left: 3px solid var(--notice-blockquote-border, #cbd5e0); margin: 1em 0; background: var(--notice-blockquote-bg, #f7fafc); color: var(--notice-meta-color, #718096); }
.notice-content :deep(table) { width: 100%; border-collapse: collapse; margin: 1em 0; font-size: 13px; }
.notice-content :deep(table th), .notice-content :deep(table td) { padding: 7px 12px; border: 1px solid var(--notice-table-border, #e2e8f0); }
.notice-content :deep(table th) { background: var(--notice-table-header-bg, #f7fafc); font-weight: 600; }
.notice-empty { padding: 40px 0; font-size: 13px; color: var(--notice-meta-icon-color, #a0aec0); text-align: center; }
.notice-empty .el-icon { display: inline-flex; margin-bottom: 10px; font-size: 28px; }
.notice-empty--inner { padding: 32px 0; }
.notice-detail-drawer__body { overflow: auto; height: 100%; padding: 10px 16px 22px; }
:global(.notice-detail-drawer .el-drawer__header) { padding: 16px 20px; border-bottom: 1px solid var(--notice-border-color, #ebeef5); margin-bottom: 0; font-size: 16px; font-weight: 600; color: var(--notice-title-color, #303133); }
:global(.notice-detail-drawer .el-drawer__body) { padding: 0; background: var(--notice-drawer-body-bg, #f5f6f8); }
</style>

<template>
  <el-drawer
    class="notice-detail-drawer"
    v-model="visible"
    title="公告详情"
    direction="rtl"
    size="50%"
    append-to-body
    :before-close="handleClose">
    <div class="notice-detail-drawer__body" v-loading="loading">
      <div class="notice-empty" v-if="!detail">
        <el-icon><document /></el-icon>
        <span>暂无数据</span>
      </div>
      <div class="notice-page" v-else>
        <div class="notice-type-wrap">
          <span class="notice-type-tag type-notify" v-if="detail.noticeType === '1'">
            <el-icon><bell /></el-icon> 通知
          </span>
          <span class="notice-type-tag type-announce" v-else-if="detail.noticeType === '2'">
            <el-icon><message /></el-icon> 公告
          </span>
          <span class="notice-type-tag type-notify" v-else>
            <el-icon><document /></el-icon> 消息
          </span>
        </div>

        <h1 class="notice-title">{{ detail.noticeTitle }}</h1>

        <div class="notice-meta">
          <span class="meta-item">
            <el-icon><user /></el-icon>
            <span>{{ detail.createBy || '—' }}</span>
          </span>
          <span class="meta-item">
            <el-icon><clock /></el-icon>
            <span>{{ parseTime(detail.createTime) || '—' }}</span>
          </span>
          <span class="meta-item">
            <span :class="isStatusNormalClass"></span>
            <span>{{ isStatusNormal ? '正常' : '已关闭' }}</span>
          </span>
        </div>

        <div class="notice-divider">
          <span class="notice-divider-dot"></span>
          <span class="notice-divider-dot"></span>
          <span class="notice-divider-dot"></span>
        </div>

        <div class="notice-body">
          <div
            class="notice-content"
            v-if="hasContent"
            v-html="detail.noticeContent" />
          <div class="notice-empty notice-empty--inner" v-else>
            <el-icon><document /></el-icon> 暂无内容
          </div>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script>
/**
 * 组件名称：DetailView
 * 功能说明：布局 / 组件 / 头部通知 / 详情查看组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Boolean} visible - 显示状态
 * @data {Boolean} loading - 加载状态
 * @data {null}    detail  - 详情
 *
 * 事件说明：
 * @event open        - 打开
 * @event handleClose - 处理关闭
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getNotice } from '@/api/system/notice'
export default
{
  expose: ['open'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.visible = false
    componentData.loading = false
    componentData.detail = null
    return componentData
  },
  computed:
  {
    /**
     * 判断状态正常
     * @returns {unknown} 当前处理结果
     */
    isStatusNormal()
    {
      const status = this.detail && this.detail.status
      return status === '0' || status === 0
    },
    /**
     * 判断内容
     * @returns {unknown} 当前处理结果
     */
    hasContent()
    {
      const content = this.detail && this.detail.noticeContent
      return content != null && String(content).trim() !== ''
    },
    /**
     * 计算span的动态类名
     * @returns {Array} 模板绑定结果
     */
    isStatusNormalClass()
    {
      return ['status-dot', this.isStatusNormal ? 'status-ok' : 'status-off']
    },
  },
  methods:
  {
    /**
     * 打开
     * @param {Object} payload - 提交数据
     */
    open(payload)
    {
      let id = null
      let preset = null
      if (payload != null && typeof payload === 'object')
      {
        id = payload.noticeId
        if (payload.noticeContent != null)
        {
          preset = payload
        }
      }
      else
      {
        id = payload
      }
      this.visible = true
      if (preset)
      {
        this.detail = preset
        return
      }
      if (id == null || id === '')
      {
        this.detail = null
        return
      }
      this.loading = true
      this.detail = null
      getNotice(id)
        .then((res) =>
        {
          this.detail = res.data
        })
        .catch(() =>
        {
          this.detail = null
        })
        .finally(() =>
        {
          this.loading = false
        })
    },
    /**
     * 处理关闭
     */
    handleClose()
    {
      this.visible = false
      this.detail = null
      this.loading = false
    },
  },
}
</script>
