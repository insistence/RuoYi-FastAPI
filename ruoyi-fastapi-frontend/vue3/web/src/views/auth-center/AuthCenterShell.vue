<style lang="scss" scoped>
.auth-center { display: grid; min-height: 100vh; padding: 32px; background: var(--el-bg-color-page); --trust-bg: #16324f; --trust-text: #f5f8fb; place-items: center; }
.auth-shell { display: grid; overflow: hidden; width: min(960px, 100%); min-height: 620px; border: 1px solid var(--el-border-color-lighter); background: var(--el-bg-color-overlay); box-shadow: 0 18px 50px rgba(15, 35, 55, 0.1); border-radius: 16px; grid-template-columns: 330px minmax(0, 1fr); }
.auth-shell.is-compact { min-height: 530px; }
.trust-panel { display: flex; padding: 34px 30px 28px; background: var(--trust-bg); color: var(--trust-text); flex-direction: column; justify-content: space-between; }
.brand-row, .application-identity, .trust-points li, .request-status, .mobile-security-note { display: flex; align-items: center; }
.brand-row { gap: 11px; }
.brand-mark { display: grid; width: 38px; height: 38px; background: #fff; font-size: 19px; color: #16324f; border-radius: 10px; place-items: center; }
.brand-row strong, .brand-row small { display: block; }
.brand-row strong { font-size: 15px; color: #fff; }
.brand-row small { margin-top: 3px; font-size: 11px; color: rgba(255, 255, 255, 0.66); letter-spacing: 0.08em; }
.trust-copy { margin-top: 70px; }
.trust-kicker { margin: 0 0 10px; font-size: 12px; font-weight: 700; color: #99c4ee; letter-spacing: 0.12em; }
.trust-copy h1 { margin: 0; font-size: 27px; font-weight: 650; color: #fff; line-height: 1.35; }
.trust-copy > p:last-child { margin: 16px 0 0; font-size: 13px; color: rgba(255, 255, 255, 0.7); line-height: 1.75; }
.application-card { padding: 16px; border: 1px solid rgba(255, 255, 255, 0.13); margin-top: 30px; background: rgba(255, 255, 255, 0.08); border-radius: 11px; }
.application-card > small { font-size: 11px; color: rgba(255, 255, 255, 0.58); }
.application-identity { margin-top: 10px; gap: 10px; }
.application-identity > span { display: grid; width: 34px; height: 34px; background: #fff; font-weight: 700; color: #16324f; border-radius: 9px; flex: 0 0 34px; place-items: center; }
.application-identity > div { min-width: 0; }
.application-identity strong, .application-identity code { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.application-identity strong { font-size: 14px; color: #fff; }
.application-identity code { margin-top: 3px; font-size: 11px; color: rgba(255, 255, 255, 0.56); }
.trust-points { padding: 0; margin: 24px 0 0; list-style: none; }
.trust-points li { font-size: 12px; color: rgba(255, 255, 255, 0.72); gap: 8px; line-height: 1.5; }
.trust-points li + li { margin-top: 10px; }
.trust-points .el-icon { color: #76d5a8; flex: 0 0 auto; }
.request-status { font-size: 11px; color: rgba(255, 255, 255, 0.62); gap: 8px; }
.status-dot { width: 7px; height: 7px; background: #76d5a8; box-shadow: 0 0 0 4px rgba(118, 213, 168, 0.12); border-radius: 50%; }
.auth-main { display: flex; min-width: 0; padding: 32px 44px 24px; flex-direction: column; }
.progress-wrap { padding-bottom: 24px; border-bottom: 1px solid var(--el-border-color-lighter); }
.progress-wrap > span { display: block; margin-bottom: 17px; font-size: 11px; font-weight: 600; color: var(--el-text-color-secondary); letter-spacing: 0.08em; }
.progress-wrap :deep(.el-step__title) { font-size: 12px; }
.progress-wrap :deep(.el-step__icon) { width: 26px; height: 26px; font-size: 12px; }
.auth-content { padding: 28px 8px 16px; flex: 1; }
.mobile-security-note { display: none; padding-top: 16px; border-top: 1px solid var(--el-border-color-lighter); font-size: 11px; color: var(--el-text-color-secondary); gap: 7px; }
@media (max-width: 800px) {
  .auth-center { padding: 16px; place-items: start center; }
  .auth-shell { min-height: 0; grid-template-columns: 1fr; }
  .trust-panel { display: block; padding: 20px 22px; }
  .trust-copy, .trust-points { display: none; }
  .application-card { padding: 12px; margin-top: 18px; }
  .request-status { margin-top: 14px; }
  .auth-main { padding: 24px 24px 18px; }
  .auth-content { padding: 24px 0 12px; }
  .mobile-security-note { display: flex; }
}
@media (max-width: 460px) {
  .auth-center { padding: 0; background: var(--el-bg-color-overlay); }
  .auth-shell { border: 0; box-shadow: none; border-radius: 0; }
  .auth-main { padding: 22px 18px 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .auth-center *, .auth-center *::before, .auth-center *::after { transition-duration: 0.01ms !important; }
}
</style>

<template>
  <main class="auth-center">
    <section
      class="auth-shell"
      :class="authShellClass"
      aria-label="统一认证中心">
      <aside class="trust-panel">
        <div>
          <div class="brand-row">
            <span class="brand-mark"><el-icon><lock /></el-icon></span>
            <div><strong>{{ productTitle }}</strong><small>统一认证中心</small></div>
          </div>

          <div class="trust-copy">
            <p class="trust-kicker">安全连接</p>
            <h1>确认身份后，安全返回应用</h1>
            <p>认证过程在这里完成。你的密码、验证码和登录会话不会交给接入应用。</p>
          </div>

          <div class="application-card" v-if="applicationCardVisible">
            <small>正在请求访问的应用</small>
            <div class="application-identity">
              <span>{{ applicationInitial }}</span>
              <div>
                <strong>{{ applicationName || '外部应用' }}</strong><code v-if="applicationId">{{ applicationId }}</code>
              </div>
            </div>
          </div>

          <ul class="trust-points">
            <li>
              <el-icon><circle-check /></el-icon><span>只会分享你明确确认的信息</span>
            </li>
            <li>
              <el-icon><circle-check /></el-icon><span>你可以取消，并返回发起登录的应用</span>
            </li>
          </ul>
        </div>

        <div class="request-status">
          <span class="status-dot" aria-hidden="true" />
          <span v-if="hasExpiry">本次请求将在 {{ formatTime(remainingSeconds) }} 后失效</span>
          <span v-else>受保护的认证连接</span>
        </div>
      </aside>

      <div class="auth-main">
        <div
          class="progress-wrap"
          v-if="showProgress"
          aria-label="认证进度">
          <span>认证进度</span>
          <el-steps
            :active="currentStep"
            finish-status="success"
            align-center>
            <el-step
              :key="step"
              v-for="step in steps"
              :title="step" />
          </el-steps>
        </div>
        <div class="auth-content"><slot /></div>
        <footer class="mobile-security-note">
          <el-icon><lock /></el-icon>
          <span>{{ productTitle }} 不会向应用提供密码或验证码</span>
        </footer>
      </div>
    </section>
  </main>
</template>

<script>
/**
 * 组件名称：AuthCenterShell
 * 功能说明：页面 / 认证center / 认证CenterShell组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Number}  currentStep     - 当前步骤
 * @prop {Array}   steps           - 步骤
 * @prop {Number}  expiresIn       - ExpiresIn
 * @prop {String}  applicationName - 应用名称
 * @prop {String}  applicationId   - 应用标识
 * @prop {Boolean} showProgress    - 显示进度
 *
 * 变量说明：
 * @data {Object}  runtimeState     - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {unknown} productTitle     - Product标题
 * @data {Number}  remainingSeconds - RemainingSeconds
 * @data {Boolean} hasExpiry        - 是否存在过期
 *
 * 事件说明：
 * @event formatTime     - 将剩余秒数显示为分秒倒计时
 * @event resetCountdown - 同步当前认证请求的剩余有效时间
 *
 * 插槽说明：
 * @slot default - 默认内容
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
    currentStep: { type: Number, default: 0 },
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    steps: { type: Array, default: () => ['验证身份', '确认权限'] },
    expiresIn: { type: Number, default: 0 },
    applicationName: { type: String, default: '' },
    applicationId: { type: String, default: '' },
    showProgress: { type: Boolean, default: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.productTitle = import.meta.env.VITE_APP_TITLE
    componentData.remainingSeconds = 0
    componentData.hasExpiry = false
    componentData.runtimeState.countdownTimer = undefined
    return componentData
  },
  computed:
  {
    /**
     * 应用Initial
     * @returns {String} 处理后得到的文本
     */
    applicationInitial()
    {
      const name = String(this.$props.applicationName || this.$props.applicationId || '应用').trim()
      return name.slice(0, 1).toUpperCase()
    },
    /**
     * 提供 $props.expiresIn 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$props.expiresIn
    },
    /**
     * 计算认证-shell的动态类名
     * @returns {Object} 模板绑定结果
     */
    authShellClass()
    {
      return {
        'is-compact': !this.showProgress,
      }
    },
    /**
     * 计算应用-card的显示条件
     * @returns {unknown} 模板绑定结果
     */
    applicationCardVisible()
    {
      return this.applicationName || this.applicationId
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $props.expiresIn 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return this.resetCountdown(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.runtimeState.countdownTimer = window.setInterval(() =>
    {
      if (this.remainingSeconds > 0)
      {
        this.remainingSeconds -= 1
      }
    }, 1000)
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    window.clearInterval(this.runtimeState.countdownTimer)
  },
  methods:
  {
    /**
     * 将剩余秒数显示为分秒倒计时
     * @param {unknown} seconds - Seconds
     * @returns {String} 处理后得到的文本
     */
    formatTime(seconds)
    {
      const value = Math.max(0, Number(seconds) || 0)
      return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
    },
    /**
     * 同步当前认证请求的剩余有效时间
     * @param {unknown} value - 值
     */
    resetCountdown(value)
    {
      this.remainingSeconds = Math.max(0, Math.floor(Number(value) || 0))
      this.hasExpiry = this.remainingSeconds > 0
    },
  },
}
</script>
