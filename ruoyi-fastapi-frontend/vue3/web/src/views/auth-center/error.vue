<style lang="scss" scoped>
.error-flow { display: flex; min-height: 370px; flex-direction: column; align-items: flex-start; justify-content: center; }
.error-symbol { display: grid; width: 48px; height: 48px; border: 1px solid var(--el-color-danger-light-7); background: var(--el-color-danger-light-9); font-size: 20px; color: var(--el-color-danger); border-radius: 13px; place-items: center; }
.panel-kicker { margin: 22px 0 8px; font-size: 12px; font-weight: 700; color: var(--el-color-danger); letter-spacing: 0.1em; }
h2 { margin: 0; font-size: 25px; font-weight: 650; color: var(--el-text-color-primary); line-height: 1.4; }
.panel-lead { margin: 13px 0 20px; font-size: 14px; color: var(--el-text-color-regular); line-height: 1.75; }
.next-steps { width: 100%; padding: 15px 17px; background: var(--el-fill-color-lighter); border-radius: 9px; }
.next-steps strong { font-size: 13px; color: var(--el-text-color-primary); }
.next-steps ol { padding-left: 20px; margin: 9px 0 0; font-size: 12px; color: var(--el-text-color-regular); line-height: 1.8; }
.return-action { width: 100%; height: 44px; margin-top: 22px; }
.close-help { width: 100%; margin: 20px 0 0; font-size: 12px; color: var(--el-text-color-secondary); text-align: center; }
</style>

<template>
  <auth-center-shell :show-progress="false">
    <div class="error-flow">
      <span class="error-symbol" aria-hidden="true"><el-icon><close-bold /></el-icon></span>
      <p class="panel-kicker">{{ serviceUnavailable ? '服务不可用' : '认证未完成' }}</p>
      <h2>{{ errorTitle }}</h2>
      <p class="panel-lead" role="alert">
        {{ safeMessage }}
      </p>

      <div class="next-steps">
        <strong>你可以这样处理</strong>
        <ol v-if="serviceUnavailable">
          <li>返回刚才的应用，或关闭当前页面。</li>
          <li>联系管理员确认服务状态。</li>
        </ol>
        <ol v-else>
          <li>返回刚才的应用，重新发起登录。</li>
          <li>如果仍然失败，把出现问题的时间和应用名称告诉管理员。</li>
        </ol>
      </div>

      <el-button
        class="return-action"
        v-if="canGoBack"
        type="primary"
        size="large"
        @click="returnBack">
        返回上一页
      </el-button>
      <p class="close-help" v-else>
        {{ serviceUnavailable ? '可以安全关闭此页面，返回原应用。' :
        '可以安全关闭此页面，再回到应用重新登录。' }}
      </p>
    </div>
  </auth-center-shell>
</template>

<script>
/**
 * 组件名称：error
 * 功能说明：页面 / 认证center / 错误组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown} canGoBack - 能否跳转Back
 *
 * 事件说明：
 * @event returnBack - 返回浏览器历史中的上一页
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import AuthCenterShell from './AuthCenterShell.vue'
export default
{
  name: 'AuthCenterError',
  components:
  {
    AuthCenterShell,
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.canGoBack = typeof window !== 'undefined' && window.history.length > 1
    return componentData
  },
  computed:
  {
    /**
     * 服务原因
     * @returns {unknown} 当前处理结果
     */
    serviceReason()
    {
      return this.$route.query.reason
    },
    /**
     * 服务Unavailable
     * @returns {Boolean} 是否满足对应条件
     */
    serviceUnavailable()
    {
      return ['disabled', 'unavailable'].includes(this.serviceReason)
    },
    /**
     * 错误标题
     * @returns {String} 处理后得到的文本
     */
    errorTitle()
    {
      if (this.serviceReason === 'disabled') return '统一认证服务未启用'
      if (this.serviceReason === 'unavailable') return '统一认证服务暂不可用'
      return '这次访问无法继续'
    },
    /**
     * Safe消息
     * @returns {unknown} 当前处理结果
     */
    safeMessage()
    {
      if (this.serviceReason === 'disabled')
      {
        return '当前未开放统一认证服务，请返回原应用或联系管理员。'
      }
      if (this.serviceReason === 'unavailable')
      {
        return '暂时无法连接认证服务，请稍后从原应用重试。'
      }
      const message = typeof this.$route.query.message === 'string' ? this.$route.query.message : ''
      return message.slice(0, 240) || '认证请求可能已经过期、内容不完整，或应用的接入配置已经变更。'
    },
  },
  methods:
  {
    /**
     * 返回浏览器历史中的上一页
     */
    returnBack()
    {
      this.$router.back()
    },
  },
}
</script>
