<style lang="scss" scoped>
.auth-flow { min-height: 390px; }
.panel-kicker { margin: 0 0 8px; font-size: 12px; font-weight: 700; color: var(--el-color-primary); letter-spacing: 0.1em; }
h2 { margin: 0; font-size: 25px; font-weight: 650; color: var(--el-text-color-primary); line-height: 1.4; }
.panel-lead { margin: 12px 0 24px; font-size: 13px; color: var(--el-text-color-regular); line-height: 1.7; }
.panel-lead strong { color: var(--el-text-color-primary); }
.el-alert { margin-bottom: 18px; }
.captcha-row { display: grid; width: 100%; grid-template-columns: minmax(0, 1fr) 132px; gap: 10px; }
.captcha-image { overflow: hidden; height: 40px; padding: 0; border: 1px solid var(--el-border-color); background: var(--el-fill-color-light); color: var(--el-text-color-regular); border-radius: var(--el-border-radius-base); }
.captcha-image img { width: 100%; height: 100%; object-fit: cover; }
.preference-row { display: flex; margin-top: 2px; align-items: center; justify-content: space-between; gap: 10px; }
.preference-row small { font-size: 11px; color: var(--el-text-color-secondary); }
.primary-action { width: 100%; height: 44px; margin-top: 22px; }
.cancel-action { display: block; margin: 14px auto 0; color: var(--el-text-color-regular); }
@media (max-width: 440px) {
  .captcha-row { grid-template-columns: minmax(0, 1fr) 112px; }
  .preference-row { display: block; }
  .preference-row small { display: block; margin: 2px 0 0 24px; }
}
</style>

<template>
  <auth-center-shell
    :current-step="0"
    :expires-in="interaction.expiresIn"
    :application-name="interaction.client?.clientName"
    :application-id="interaction.client?.clientId">
    <div class="auth-flow" v-loading="initializing">
      <p class="panel-kicker">验证身份</p>
      <h2>使用你的账户继续</h2>
      <p class="panel-lead">
        登录成功后，你将返回
        <strong>{{ applicationName }}</strong>
        完成访问。本次登录不会改变管理后台的登录状态。
      </p>

      <el-alert
        v-if="errorMessage"
        :title="errorMessage"
        type="error"
        show-icon
        :closable="false" />
      <!-- 表单与查询条件 -->
      <el-form
        ref="loginRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="submitLogin">
        <el-form-item label="账号" prop="userName">
          <el-input
            v-model="form.userName"
            size="large"
            autocomplete="username"
            placeholder="请输入你的账号"
            autofocus>
            <template #prefix><el-icon><user /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            size="large"
            type="password"
            show-password
            autocomplete="current-password"
            placeholder="请输入登录密码"
            @keyup.enter="submitLogin">
            <template #prefix><el-icon><lock /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item
          v-if="captcha.captchaEnabled"
          label="安全验证码"
          prop="code">
          <div class="captcha-row">
            <el-input
              v-model="form.code"
              size="large"
              autocomplete="off"
              placeholder="输入图中字符"
              @keyup.enter="submitLogin" />
            <el-button
              class="captcha-image"
              text
              aria-label="看不清，换一张验证码"
              title="看不清，换一张"
              @click="loadCaptcha">
              <img
                v-if="captcha.img"
                :src="`data:image/gif;base64,${captcha.img}`"
                alt="安全验证码" />
              <span v-else>换一张</span>
            </el-button>
          </div>
        </el-form-item>

        <div class="preference-row">
          <el-checkbox v-model="form.rememberMe">在这台设备上保持登录</el-checkbox>
          <small>仅在你信任的个人设备上勾选</small>
        </div>
        <el-button
          class="primary-action"
          type="primary"
          size="large"
          native-type="submit"
          :loading="submitting">
          登录并继续
        </el-button>
      </el-form>
      <el-button
        class="cancel-action"
        link
        :disabled="submitting"
        @click="cancel">取消并返回应用</el-button>
    </div>
  </auth-center-shell>
</template>

<script>
/**
 * 组件名称：login
 * 功能说明：页面 / 认证center / 登录组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown} interactionId        - 认证交互标识
 * @data {unknown} csrfToken            - CSRF凭据凭据
 * @data {unknown} goToAction           - 跳转目标操作
 * @data {unknown} followServerRedirect - 执行服务器重定向
 * @data {Boolean} initializing         - Initializing
 * @data {Boolean} submitting           - 提交中
 * @data {String}  errorMessage         - 错误消息
 * @data {Object}  interaction          - 认证交互
 * @data {Object}  captcha              - 验证码
 * @data {Object}  form                 - 表单
 * @data {Object}  rules                - 规则
 *
 * 事件说明：
 * @event initialize  - 读取认证请求并初始化登录状态
 * @event loadCaptcha - 加载认证中心验证码
 * @event submitLogin - 校验并提交登录凭据
 * @event cancel      - 取消当前认证请求
 * @event showFatal   - 跳转到认证错误页面
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import {
  cancelInteraction,
  getInteraction,
  getInteractionCaptcha,
  submitInteractionLogin,
} from '@/api/authCenter'
import AuthCenterShell from './AuthCenterShell.vue'
import { useInteractionContext } from './useInteraction'
export default
{
  name: 'AuthCenterLogin',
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
    componentData.initializing = true
    componentData.submitting = false
    componentData.errorMessage = ''
    componentData.interaction = {}
    componentData.captcha = {
      captchaEnabled: false,
      uuid: '',
      img: '',
    }
    componentData.form = {
      userName: '',
      password: '',
      code: '',
      uuid: '',
      rememberMe: false,
    }
    componentData.rules = markRaw({
      userName: [
        {
          required: true,
          message: '请输入账号',
          trigger: 'blur',
        },
      ],
      password: [
        {
          required: true,
          message: '请输入密码',
          trigger: 'blur',
        },
      ],
      code: [
        {
          /**
           * 校验器
           * @param {Object} _rule - 规则
           * @param {unknown} value - 值
           * @param {Function} callback - 回调
           * @returns {unknown} 当前处理结果
           */
          validator: (_rule, value, callback) =>
            componentData.captcha.captchaEnabled && !value
              ? callback(new Error('请输入安全验证码'))
              : callback(),
          trigger: 'blur',
        },
      ],
    })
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
     * 读取认证请求并初始化登录状态
     * @returns {Promise<*>} 异步操作完成后的结果
     */
    async initialize()
    {
      if (!this.interactionId || !this.csrfToken())
      {
        return this.showFatal('认证请求不完整，请返回应用重新登录')
      }
      try
      {
        const response = await getInteraction(this.interactionId, this.csrfToken())
        this.interaction = response.data || {}
        if (this.interaction.nextAction && this.interaction.nextAction !== 'login')
        {
          return await this.goToAction(this.interaction.nextAction)
        }
        if (this.interaction.captchaEnabled)
        {
          await this.loadCaptcha()
        }
      }
      catch (error)
      {
        this.showFatal(error?.message || '认证请求已失效，请返回应用重新登录')
      }
      finally
      {
        this.initializing = false
      }
    },
    /**
     * 加载认证中心验证码
     * @returns {Promise<void>} 异步操作完成后的结果
     */
    async loadCaptcha()
    {
      const response = await getInteractionCaptcha(this.interactionId)
      this.captcha = response.data || {
        captchaEnabled: false,
      }
      this.form.uuid = this.captcha.uuid || ''
      this.form.code = ''
    },
    /**
     * 校验并提交登录凭据
     * @returns {Promise<*>} 异步操作完成后的结果
     */
    async submitLogin()
    {
      if (!(await this.$refs.loginRef?.validate().catch(() => false)))
      {
        return
      }
      this.submitting = true
      this.errorMessage = ''
      try
      {
        const response = await submitInteractionLogin(this.interactionId, this.csrfToken(), {
          ...this.form,
        })
        this.form.password = ''
        const result = response.data || {}
        if (result.nextAction === 'redirect')
        {
          return this.followServerRedirect(result.redirectUrl)
        }
        await this.goToAction(result.nextAction)
      }
      catch (error)
      {
        this.form.password = ''
        this.errorMessage = error?.message || '身份验证失败，请检查账号和密码后重试'
        if (this.captcha.captchaEnabled)
        {
          await this.loadCaptcha().catch(() =>
          {
          })
        }
      }
      finally
      {
        this.submitting = false
      }
    },
    /**
     * 取消当前认证请求
     * @returns {Promise<*>} 异步操作完成后的结果
     */
    async cancel()
    {
      try
      {
        const response = await cancelInteraction(this.interactionId, this.csrfToken())
        if (response.data?.redirectUrl)
        {
          return this.followServerRedirect(response.data.redirectUrl)
        }
      }
      catch (error)
      {
        this.errorMessage = error?.message || '暂时无法取消认证请求'
      }
    },
    /**
     * 跳转到认证错误页面
     * @param {String} message - 消息
     */
    showFatal(message)
    {
      this.$router.replace({
        path: '/auth-center/error',
        query: {
          message,
        },
      })
    },
  },
}
</script>
