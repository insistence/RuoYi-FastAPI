<style lang="scss" scoped>
.auth-flow { min-height: 410px; }
.panel-kicker { margin: 0 0 8px; font-size: 12px; font-weight: 700; color: var(--el-color-warning-dark-2); letter-spacing: 0.1em; }
h2 { margin: 0; font-size: 25px; font-weight: 650; color: var(--el-text-color-primary); line-height: 1.4; }
.panel-lead { margin: 12px 0 18px; font-size: 13px; color: var(--el-text-color-regular); line-height: 1.7; }
.panel-lead strong { color: var(--el-text-color-primary); }
.security-impact { display: flex; padding: 12px 14px; border: 1px solid var(--el-color-warning-light-7); margin-bottom: 18px; background: var(--el-color-warning-light-9); color: var(--el-color-warning-dark-2); border-radius: 8px; align-items: flex-start; gap: 10px; }
.security-impact > .el-icon { margin-top: 2px; flex: 0 0 auto; }
.security-impact strong, .security-impact small { display: block; }
.security-impact strong { font-size: 12px; color: var(--el-text-color-primary); }
.security-impact small { margin-top: 3px; font-size: 11px; color: var(--el-text-color-regular); line-height: 1.5; }
.el-alert { margin-bottom: 18px; }
.password-meter { width: 100%; margin-top: 8px; }
.meter-heading { display: flex; font-size: 11px; color: var(--el-text-color-secondary); justify-content: space-between; }
.meter-heading strong.is-0 { color: var(--el-text-color-secondary); }
.meter-heading strong.is-1 { color: var(--el-color-danger); }
.meter-heading strong.is-2 { color: var(--el-color-warning-dark-2); }
.meter-heading strong.is-3 { color: var(--el-color-success); }
.meter-bars { display: grid; margin: 6px 0; grid-template-columns: repeat(3, 1fr); gap: 5px; }
.meter-bars i { height: 3px; background: var(--el-fill-color-dark); border-radius: 3px; }
.meter-bars i.active { background: var(--el-color-warning); }
.meter-bars i:nth-child(3).active { background: var(--el-color-success); }
.password-meter > small { font-size: 11px; color: var(--el-text-color-secondary); line-height: 1.5; }
.primary-action { width: 100%; height: 44px; margin-top: 10px; }
</style>

<template>
  <auth-center-shell
    :current-step="0"
    :steps="['保护账户', '确认权限']"
    :expires-in="interaction.expiresIn"
    :application-name="interaction.client?.clientName"
    :application-id="interaction.client?.clientId">
    <div class="auth-flow" v-loading="initializing">
      <p class="panel-kicker">账户保护</p>
      <h2>先设置新的登录密码</h2>
      <p class="panel-lead">
        检测到当前密码已过期或仍是初始密码。更新后才能继续访问
        <strong>{{ applicationName }}</strong>。
      </p>

      <div class="security-impact">
        <el-icon><warning /></el-icon>
        <span><strong>更新后会保护整个账户</strong><small>其他外部应用中的旧登录会话会退出，需要使用新密码重新登录。</small></span>
      </div>
      <el-alert
        v-if="errorMessage"
        :title="errorMessage"
        type="error"
        show-icon
        :closable="false" />

      <!-- 表单与查询条件 -->
      <el-form
        ref="passwordRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="submit">
        <el-form-item label="当前密码" prop="oldPassword">
          <el-input
            v-model="form.oldPassword"
            type="password"
            show-password
            size="large"
            autocomplete="current-password"
            placeholder="用于确认是你本人">
            <template #prefix><el-icon><lock /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="form.newPassword"
            type="password"
            show-password
            size="large"
            autocomplete="new-password"
            placeholder="输入新的登录密码">
            <template #prefix><el-icon><key /></el-icon></template>
          </el-input>
          <div class="password-meter" aria-live="polite">
            <div class="meter-heading">
              <span>安全强度</span><strong :class="`is-${strengthLevel}`">{{ strengthLabel }}</strong>
            </div>
            <div class="meter-bars" aria-hidden="true">
              <i
                :class="getIndexStrengthLevelClass(index)"
                :key="index"
                v-for="index in 3" />
            </div>
            <small>{{ policyDescription }}</small>
          </div>
        </el-form-item>
        <el-form-item label="再次输入新密码" prop="confirmPassword">
          <el-input
            v-model="form.confirmPassword"
            type="password"
            show-password
            size="large"
            autocomplete="new-password"
            placeholder="再次输入，避免输错"
            @keyup.enter="submit">
            <template #prefix><el-icon><circle-check /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-button
          class="primary-action"
          type="primary"
          size="large"
          native-type="submit"
          :loading="submitting">
          更新密码并继续
        </el-button>
      </el-form>
    </div>
  </auth-center-shell>
</template>

<script>
/**
 * 组件名称：changePassword
 * 功能说明：页面 / 认证center / 变更密码组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown} interactionId        - 认证交互标识
 * @data {unknown} csrfToken            - CSRF凭据凭据
 * @data {unknown} goToAction           - 跳转目标操作
 * @data {unknown} followServerRedirect - 执行服务器重定向
 * @data {unknown} pwdChrType           - 密码Chr类型
 * @data {Array}   infoPwdValidator     - 信息密码校验器
 * @data {Object}  interaction          - 认证交互
 * @data {Boolean} initializing         - Initializing
 * @data {Boolean} submitting           - 提交中
 * @data {String}  errorMessage         - 错误消息
 * @data {Object}  form                 - 表单
 *
 * 事件说明：
 * @event validateNewPassword        - 校验新密码
 * @event validateConfirmation       - 校验Confirmation
 * @event initialize                 - 读取认证交互状态并检查是否需要修改密码
 * @event submit                     - 校验并提交密码修改
 * @event fatal                      - 跳转到认证错误页面
 * @event getIndexStrengthLevelClass - 计算i的动态类名
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getInteraction, submitInteractionPasswordChange } from '@/api/authCenter'
import { usePasswordRule } from '@/utils/passwordRule'
import AuthCenterShell from './AuthCenterShell.vue'
import { useInteractionContext } from './useInteraction'
export default
{
  name: 'AuthCenterChangePassword',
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
    const { pwdChrType, infoPwdValidator } = usePasswordRule()
    componentData.pwdChrType = pwdChrType
    componentData.infoPwdValidator = infoPwdValidator
    componentData.interaction = {}
    componentData.initializing = true
    componentData.submitting = false
    componentData.errorMessage = ''
    componentData.form = {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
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
     * 策略说明
     * @returns {unknown} 当前处理结果
     */
    policyDescription()
    {
      return (
        {
          0: "需要 6–20 个字符，不能包含 < > “ ” ' \\ |",
          1: '需要 6–20 位数字',
          2: '需要 6–20 个英文字母',
          3: '需要 6–20 个字符，并同时包含字母和数字',
          4: '需要 6–20 个字符，并同时包含字母、数字和特殊字符',
        }[this.pwdChrType] || '需要 6–20 个字符'
      )
    },
    /**
     * Strength级别
     * @returns {Number} 计算后得到的数值
     */
    strengthLevel()
    {
      const value = this.form.newPassword || ''
      if (value.length < 6)
      {
        return 0
      }
      let level = 1
      if (value.length >= 10)
      {
        level += 1
      }
      const types = [/[A-Za-z]/.test(value), /\d/.test(value), /[^A-Za-z\d]/.test(value)].filter(
        Boolean
      ).length
      if (types >= 2)
      {
        level += 1
      }
      return Math.min(3, level)
    },
    /**
     * Strength标签
     * @returns {unknown} 当前处理结果
     */
    strengthLabel()
    {
      return ['尚未达到要求', '基础', '良好', '较强'][this.strengthLevel]
    },
    /**
     * 规则
     * @returns {Object} 处理后得到的对象
     */
    rules()
    {
      return {
        oldPassword: [
          {
            required: true,
            message: '请输入当前密码',
            trigger: 'blur',
          },
        ],
        newPassword: [
          ...this.infoPwdValidator,
          {
            validator: this.validateNewPassword,
            trigger: 'blur',
          },
        ],
        confirmPassword: [
          {
            validator: this.validateConfirmation,
            trigger: 'blur',
          },
        ],
      }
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
     * 校验新密码
     * @param {Object} _rule - 规则
     * @param {unknown} value - 值
     * @param {Function} callback - 回调
     * @returns {unknown} 当前处理结果
     */
    validateNewPassword(_rule, value, callback)
    {
      if (value && value === this.form.oldPassword)
      {
        return callback(new Error('新密码不能与当前密码相同'))
      }
      callback()
    },
    /**
     * 校验Confirmation
     * @param {Object} _rule - 规则
     * @param {unknown} value - 值
     * @param {Function} callback - 回调
     * @returns {unknown} 当前处理结果
     */
    validateConfirmation(_rule, value, callback)
    {
      if (!value)
      {
        return callback(new Error('请再次输入新密码'))
      }
      if (value !== this.form.newPassword)
      {
        return callback(new Error('两次输入的新密码不一致'))
      }
      callback()
    },
    /**
     * 读取认证交互状态并检查是否需要修改密码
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
        if (this.interaction.nextAction !== 'changePassword')
        {
          await this.goToAction(this.interaction.nextAction)
        }
      }
      catch (error)
      {
        this.fatal(error?.message || '认证请求已失效，请返回应用重新登录')
      }
      finally
      {
        this.initializing = false
      }
    },
    /**
     * 校验并提交密码修改
     * @returns {Promise<*>} 异步操作完成后的结果
     */
    async submit()
    {
      if (!this.interactionId || !this.csrfToken())
      {
        return this.fatal('认证请求不完整，请返回应用重新登录')
      }
      if (!(await this.$refs.passwordRef?.validate().catch(() => false)))
      {
        return
      }
      this.submitting = true
      this.errorMessage = ''
      try
      {
        const response = await submitInteractionPasswordChange(
          this.interactionId,
          this.csrfToken(),
          {
            ...this.form,
          }
        )
        Object.assign(this.form, {
          oldPassword: '',
          newPassword: '',
          confirmPassword: '',
        })
        if (response.data?.nextAction === 'redirect')
        {
          return this.followServerRedirect(response.data.redirectUrl)
        }
        await this.goToAction(response.data?.nextAction)
      }
      catch (error)
      {
        this.form.oldPassword = ''
        this.errorMessage = error?.message || '密码更新失败，请根据页面提示检查后重试'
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
     * 计算i的动态类名
     * @param {Number} index - 模板作用域中的索引
     * @returns {Object} 模板绑定结果
     */
    getIndexStrengthLevelClass(index)
    {
      return {
        active: index <= this.strengthLevel,
      }
    },
  },
}
</script>
