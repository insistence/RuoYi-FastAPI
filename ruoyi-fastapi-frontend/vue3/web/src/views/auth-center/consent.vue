<style lang="scss" scoped>
.auth-flow { min-height: 410px; }
.panel-kicker { margin: 0 0 8px; font-size: 12px; font-weight: 700; color: var(--el-color-primary); letter-spacing: 0.1em; }
h2 { margin: 0; font-size: 25px; font-weight: 650; color: var(--el-text-color-primary); line-height: 1.4; }
.panel-lead { margin: 12px 0 22px; font-size: 13px; color: var(--el-text-color-regular); line-height: 1.7; }
.panel-lead strong { color: var(--el-text-color-primary); }
.el-alert { margin-bottom: 18px; }
.scope-group + .scope-group { margin-top: 20px; }
.scope-selection { display: block; line-height: 1.5; }
.group-heading { display: flex; margin-bottom: 9px; align-items: flex-end; justify-content: space-between; gap: 12px; }
.group-heading h3 { margin: 0; font-size: 14px; color: var(--el-text-color-primary); }
.group-heading p { margin: 4px 0 0; font-size: 11px; color: var(--el-text-color-secondary); }
.group-heading > span { font-size: 11px; color: var(--el-text-color-secondary); white-space: nowrap; }
.scope-list { overflow: hidden; border: 1px solid var(--el-border-color-light); border-radius: 9px; }
.scope-item { display: grid; min-height: 68px; padding: 13px 15px; background: var(--el-bg-color-overlay); grid-template-columns: 22px minmax(0, 1fr) auto; align-items: center; gap: 11px; cursor: pointer; }
.scope-item:hover { background: var(--el-fill-color-light); }
.scope-item.is-required { background: var(--el-fill-color-lighter); cursor: default; }
.scope-item + .scope-item { border-top: 1px solid var(--el-border-color-lighter); }
.scope-title { display: flex; align-items: center; gap: 5px; }
.scope-copy strong, .scope-copy small { display: block; }
.scope-copy strong { font-size: 13px; color: var(--el-text-color-primary); }
.scope-copy small { margin-top: 4px; font-size: 11px; color: var(--el-text-color-secondary); line-height: 1.5; }
.scope-help { color: var(--el-text-color-secondary); cursor: help; outline: none; }
.scope-help:focus-visible { color: var(--el-color-primary); box-shadow: 0 0 0 2px var(--el-color-primary-light-7); border-radius: 50%; }
.remember-card { display: flex; padding: 13px 15px; margin-top: 18px; background: var(--el-fill-color-lighter); border-radius: 9px; align-items: flex-start; gap: 10px; cursor: pointer; }
.remember-card .el-checkbox { margin-top: 1px; }
.remember-card strong, .remember-card small { display: block; }
.remember-card strong { font-size: 13px; color: var(--el-text-color-primary); }
.remember-card small { margin-top: 4px; font-size: 11px; color: var(--el-text-color-secondary); line-height: 1.5; }
.actions { display: grid; margin-top: 22px; grid-template-columns: 1fr 1.65fr; gap: 10px; }
.actions .el-button { height: 44px; margin: 0; }
.policy-link { margin-top: 13px; text-align: center; }
.policy-link .el-link { font-size: 12px; }
@media (max-width: 460px) {
  .scope-item { grid-template-columns: 22px minmax(0, 1fr); }
  .scope-item > .el-tag { grid-column: 2; justify-self: start; }
  .actions { grid-template-columns: 1fr; }
  .actions .el-button:first-child { order: 2; }
}
</style>

<template>
  <auth-center-shell
    :current-step="1"
    :expires-in="interaction.expiresIn"
    :application-name="interaction.client?.clientName"
    :application-id="interaction.client?.clientId">
    <div class="auth-flow" v-loading="initializing">
      <p class="panel-kicker">确认权限</p>
      <h2>确认要分享的信息</h2>
      <p class="panel-lead">
        <strong>{{ applicationName }}</strong>
        正在请求以下信息。必需信息用于完成本次访问，可选信息由你决定。
      </p>
      <el-alert
        v-if="errorMessage"
        :title="errorMessage"
        type="error"
        show-icon
        :closable="false" />

      <!-- 申请权限选择 -->
      <el-checkbox-group class="scope-selection" v-model="selectedScopes">
        <!-- 权限分组 -->
        <section
          class="scope-group"
          v-if="requiredScopes.length"
          aria-labelledby="required-scope-title">
          <div class="group-heading">
            <div>
              <h3 id="required-scope-title">完成访问所需</h3>
              <p>拒绝这些权限将无法继续进入应用</p>
            </div>
            <span>{{ requiredScopes.length }} 项</span>
          </div>
          <div class="scope-list">
            <label
              class="scope-item is-required"
              :key="scope.scope"
              v-for="scope in requiredScopes">
              <el-checkbox :value="scope.scope" disabled />
              <span class="scope-copy">
                <span class="scope-title">
                  <strong>{{ scope.name || scope.scope }}</strong>
                  <el-tooltip
                    v-if="getScopeVisible(scope)"
                    :content="`系统权限代码：${scope.scope}`"
                    placement="top">
                    <el-icon
                      class="scope-help"
                      tabindex="0"
                      aria-label="查看系统权限代码"><question-filled /></el-icon>
                  </el-tooltip>
                </span>
                <small>{{ scope.description || '用于完成登录或提供应用的核心功能' }}</small>
              </span>
              <el-tag
                size="small"
                type="info"
                effect="plain">必需</el-tag>
            </label>
          </div>
        </section>

        <!-- 权限分组 -->
        <section
          class="scope-group"
          v-if="optionalScopes.length"
          aria-labelledby="optional-scope-title">
          <div class="group-heading">
            <div>
              <h3 id="optional-scope-title">由你选择</h3>
              <p>不勾选也可以继续使用应用</p>
            </div>
            <span>已选 {{ selectedOptionalCount }}/{{ optionalScopes.length }}</span>
          </div>
          <div class="scope-list">
            <label
              class="scope-item"
              :key="scope.scope"
              v-for="scope in optionalScopes">
              <el-checkbox :value="scope.scope" />
              <span class="scope-copy">
                <span class="scope-title">
                  <strong>{{ scope.name || scope.scope }}</strong>
                  <el-tooltip
                    v-if="getScopeVisible2(scope)"
                    :content="`系统权限代码：${scope.scope}`"
                    placement="top">
                    <el-icon
                      class="scope-help"
                      tabindex="0"
                      aria-label="查看系统权限代码"><question-filled /></el-icon>
                  </el-tooltip>
                </span>
                <small>{{ scope.description || '允许应用使用这项信息或能力' }}</small>
              </span>
              <el-tag
                v-if="scope.sensitive"
                size="small"
                type="warning"
                effect="plain">敏感信息</el-tag>
            </label>
          </div>
        </section>
      </el-checkbox-group>

      <!-- 记住授权选择 -->
      <label class="remember-card">
        <el-checkbox v-model="rememberConsent" />
        <span>
          <strong>记住本次选择</strong>
          <small>记住后可在已同意的范围内免于重复确认；不勾选也会保存可撤销的授权记录。</small>
          <small v-if="selectedScopes.includes('offline_access')">持续访问允许应用在你不在线时续期，与是否记住本次选择无关。</small>
        </span>
      </label>

      <!-- 页面操作按钮 -->
      <div class="actions">
        <el-button
          size="large"
          :disabled="submitting"
          @click="submit(false)">不允许并返回</el-button>
        <el-button
          type="primary"
          size="large"
          :loading="submitting"
          @click="submit(true)">允许 {{ selectedScopes.length }} 项并继续</el-button>
      </div>
      <div class="policy-link" v-if="policyUri">
        <el-link
          :href="policyUri"
          target="_blank"
          rel="noopener noreferrer"
          type="primary">查看该应用的隐私说明</el-link>
      </div>
    </div>
  </auth-center-shell>
</template>

<script>
/**
 * 组件名称：consent
 * 功能说明：页面 / 认证center / Consent组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown} interactionId        - 认证交互标识
 * @data {unknown} csrfToken            - CSRF凭据凭据
 * @data {unknown} goToAction           - 跳转目标操作
 * @data {unknown} followServerRedirect - 执行服务器重定向
 * @data {Object}  interaction          - 认证交互
 * @data {Array}   selectedScopes       - 选中Scopes
 * @data {Boolean} rememberConsent      - RememberConsent
 * @data {Boolean} initializing         - Initializing
 * @data {Boolean} submitting           - 提交中
 * @data {String}  errorMessage         - 错误消息
 *
 * 事件说明：
 * @event safeExternalUrl  - 校验可展示的客户端外部链接
 * @event initialize       - 读取授权请求并初始化必选权限
 * @event submit           - 提交授权决定和记忆选择
 * @event fatal            - 跳转到认证错误页面
 * @event getScopeVisible  - 计算组件-tooltip的显示条件
 * @event getScopeVisible2 - 计算组件-tooltip的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getInteraction, submitInteractionConsent } from '@/api/authCenter'
import AuthCenterShell from './AuthCenterShell.vue'
import { useInteractionContext } from './useInteraction'
export default
{
  name: 'AuthCenterConsent',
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
    const { interactionId, csrfToken, goToAction, followServerRedirect } = useInteractionContext()
    componentData.interactionId = interactionId
    componentData.csrfToken = csrfToken
    componentData.goToAction = goToAction
    componentData.followServerRedirect = followServerRedirect
    componentData.interaction = {}
    componentData.selectedScopes = []
    componentData.rememberConsent = false
    componentData.initializing = true
    componentData.submitting = false
    componentData.errorMessage = ''
    return componentData
  },
  computed:
  {
    /**
     * 应用名称
     * @returns {unknown} 当前处理结果
     */
    applicationName()
    {
      return this.interaction.client?.clientName || '发起登录的应用'
    },
    /**
     * 必填Scopes
     * @returns {Array} 处理后得到的列表
     */
    requiredScopes()
    {
      return (this.interaction.requestedScopes || []).filter((item) => item.required)
    },
    /**
     * 可选Scopes
     * @returns {Array} 处理后得到的列表
     */
    optionalScopes()
    {
      return (this.interaction.requestedScopes || []).filter((item) => !item.required)
    },
    /**
     * 选中可选数量
     * @returns {Number} 计算后得到的数值
     */
    selectedOptionalCount()
    {
      return this.optionalScopes.filter((item) => this.selectedScopes.includes(item.scope)).length
    },
    /**
     * 策略地址
     * @returns {unknown} 当前处理结果
     */
    policyUri()
    {
      return this.safeExternalUrl(this.interaction.client?.policyUri)
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.initialize()
  },
  methods:
  {
    /**
     * 校验可展示的客户端外部链接
     * @param {unknown} value - 值
     * @returns {unknown} 当前处理结果
     */
    safeExternalUrl(value)
    {
      if (!value)
      {
        return ''
      }
      try
      {
        const url = new URL(value)
        return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
      }
      catch
      {
        return ''
      }
    },
    /**
     * 读取授权请求并初始化必选权限
     * @returns {Promise<*>} 异步操作完成后的结果
     */
    async initialize()
    {
      if (!this.interactionId || !this.csrfToken())
      {
        return this.fatal('认证请求不完整，请返回应用重新登录')
      }
      try
      {
        const response = await getInteraction(this.interactionId, this.csrfToken())
        this.interaction = response.data || {}
        if (this.interaction.nextAction !== 'consent')
        {
          return await this.goToAction(this.interaction.nextAction)
        }
        this.selectedScopes = this.requiredScopes.map((item) => item.scope)
      }
      catch (error)
      {
        this.fatal(error?.message || '授权请求已失效')
      }
      finally
      {
        this.initializing = false
      }
    },
    /**
     * 提交授权决定和记忆选择
     * @param {unknown} approved - Approved
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async submit(approved)
    {
      this.submitting = true
      this.errorMessage = ''
      try
      {
        const required = this.requiredScopes.map((item) => item.scope)
        const approvedScopes = [...new Set([...required, ...this.selectedScopes])]
        const response = await submitInteractionConsent(this.interactionId, this.csrfToken(), {
          approved,
          scopes: approved ? approvedScopes : [],
          rememberConsent: approved && this.rememberConsent,
        })
        await this.followServerRedirect(response.data?.redirectUrl)
      }
      catch (error)
      {
        this.errorMessage = error?.message || '未能保存本次权限选择，请重试'
      }
      finally
      {
        this.submitting = false
      }
    },
    /**
     * 跳转到认证错误页面
     * @param {String} message - 消息
     */
    fatal(message)
    {
      this.$router.replace({
        path: '/auth-center/error',
        query: {
          message,
        },
      })
    },
    /**
     * 计算组件-tooltip的显示条件
     * @param {unknown} scope - 模板作用域中的范围
     * @returns {unknown} 模板绑定结果
     */
    getScopeVisible(scope)
    {
      return scope.name && scope.name !== scope.scope
    },
    /**
     * 计算组件-tooltip的显示条件
     * @param {unknown} scope - 模板作用域中的范围
     * @returns {unknown} 模板绑定结果
     */
    getScopeVisible2(scope)
    {
      return scope.name && scope.name !== scope.scope
    },
  },
}
</script>
