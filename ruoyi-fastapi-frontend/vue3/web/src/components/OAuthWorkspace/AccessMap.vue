<style lang="scss" scoped>
.access-map { display: grid; grid-template-columns: minmax(0, 1fr) 84px minmax(0, 1fr) 84px minmax(0, 1fr); align-items: stretch; }
.access-node { min-width: 0; padding: 14px 16px; border: 1px solid var(--el-border-color-lighter); background: var(--el-fill-color-lighter); border-radius: 8px; }
.node-label { display: block; margin-bottom: 7px; font-size: 11px; font-weight: 700; color: var(--el-color-primary); letter-spacing: 0.1em; }
.access-node strong, .access-node small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.access-node strong { font-size: 14px; color: var(--el-text-color-primary); }
.access-node small { margin-top: 5px; font-size: 12px; color: var(--el-text-color-secondary); }
.access-link { display: flex; font-size: 12px; color: var(--el-text-color-secondary); align-items: center; justify-content: center; gap: 4px; }
@media (max-width: 768px) {
  .access-map { grid-template-columns: 1fr; }
  .access-link { min-height: 34px; transform: rotate(90deg); }
}
</style>

<template>
  <div class="access-map">
    <div class="access-node">
      <span class="node-label">应用</span>
      <strong>{{ application || '尚未命名' }}</strong>
      <small>{{ applicationType }}</small>
    </div>
    <div class="access-link" aria-hidden="true">
      <span>申请</span>
      <el-icon><right /></el-icon>
    </div>
    <div class="access-node">
      <span class="node-label">权限</span>
      <strong>{{ permissionSummary }}</strong>
      <small>{{ permissionHint }}</small>
    </div>
    <div class="access-link" aria-hidden="true">
      <span>访问</span>
      <el-icon><right /></el-icon>
    </div>
    <div class="access-node">
      <span class="node-label">服务</span>
      <strong>{{ resourceSummary }}</strong>
      <small>{{ resourceHint }}</small>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：AccessMap
 * 功能说明：组件 / OAuthWorkspace / 访问映射组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} application - 应用
 * @prop {String} type        - 类型
 * @prop {Array}  permissions - 权限
 * @prop {Array}  resources   - Resources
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
    application: { type: String, default: '' },
    type: { type: String, default: 'confidential' },
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    permissions: { type: Array, default: () => [] },
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    resources: { type: Array, default: () => [] },
  },
  computed:
  {
    /**
     * 应用类型
     * @returns {String} 处理后得到的文本
     */
    applicationType()
    {
      return this.$props.type === 'public' ? '网页或移动端应用' : '后端服务应用'
    },
    /**
     * 权限摘要
     * @returns {unknown} 当前处理结果
     */
    permissionSummary()
    {
      return this.$props.permissions.slice(0, 2).join('、') || '尚未选择'
    },
    /**
     * 权限提示
     * @returns {String} 处理后得到的文本
     */
    permissionHint()
    {
      return this.$props.permissions.length > 2
        ? `另有 ${this.$props.permissions.length - 2} 项权限`
        : '应用可以申请的信息'
    },
    /**
     * 资源摘要
     * @returns {unknown} 当前处理结果
     */
    resourceSummary()
    {
      return this.$props.resources.slice(0, 2).join('、') || '仅身份信息'
    },
    /**
     * 资源提示
     * @returns {String} 处理后得到的文本
     */
    resourceHint()
    {
      return this.$props.resources.length > 2
        ? `另有 ${this.$props.resources.length - 2} 个服务`
        : '令牌可以访问的目标'
    },
  },
}
</script>
