<style lang="scss" scoped>
.login { display: flex; height: 100%; background-image: url("../assets/images/login-background.jpg"); background-size: cover; justify-content: center; align-items: center; }
.title { margin: 0px auto 30px auto; color: #707070; text-align: center; }
.login-form { z-index: 1; width: 400px; padding: 25px 25px 5px 25px; background: #ffffff; border-radius: 6px; }
.login-form .el-input { height: 40px; }
.login-form .el-input input { height: 40px; }
.login-form .input-icon { width: 14px; height: 39px; margin-left: 0px; }
.login-tip { font-size: 13px; color: #bfbfbf; text-align: center; }
.login-code { float: right; width: 33%; height: 40px; }
.login-code img { vertical-align: middle; cursor: pointer; }
.el-login-footer { position: fixed; bottom: 0; width: 100%; height: 40px; font-family: Arial; font-size: 12px; color: #fff; letter-spacing: 1px; text-align: center; line-height: 40px; }
.login-code-img { height: 40px; padding-left: 12px; }
html.dark .login { background-image: linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.55)), url("../assets/images/login-background.jpg"); }
html.dark .login .login-form { background: var(--el-bg-color-overlay) !important; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5); }
html.dark .title { color: var(--el-text-color-primary); }
</style>

<template>
  <div class="login">
    <el-form
      ref="loginRef"
      class="login-form"
      :model="loginForm"
      :rules="loginRules">
      <h3 class="title">{{ title }}</h3>
      <el-form-item prop="username">
        <el-input
          v-model="loginForm.username"
          type="text"
          size="large"
          auto-complete="off"
          placeholder="账号">
          <template #prefix><svg-icon class="el-input__icon input-icon" icon-class="user" /></template>
        </el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          size="large"
          auto-complete="off"
          placeholder="密码"
          @keyup.enter="handleLogin">
          <template #prefix><svg-icon class="el-input__icon input-icon" icon-class="password" /></template>
        </el-input>
      </el-form-item>
      <el-form-item v-if="captchaEnabled" prop="code">
        <el-input
          v-model="loginForm.code"
          style="width: 63%"
          size="large"
          auto-complete="off"
          placeholder="验证码"
          @keyup.enter="handleLogin">
          <template #prefix><svg-icon class="el-input__icon input-icon" icon-class="validCode" /></template>
        </el-input>
        <div class="login-code">
          <img
            class="login-code-img"
            :src="codeUrl"
            @click="getCode" />
        </div>
      </el-form-item>
      <el-checkbox v-model="loginForm.rememberMe" style="margin: 0px 0px 25px 0px">记住密码</el-checkbox>
      <el-form-item style="width: 100%">
        <el-button
          style="width: 100%"
          :loading="loading"
          size="large"
          type="primary"
          @click.prevent="handleLogin">
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
        <div v-if="register" style="float: right">
          <router-link class="link-type" :to="'/register'">立即注册</router-link>
        </div>
      </el-form-item>
    </el-form>
    <!--  底部  -->
    <div class="el-login-footer">
      <span>{{ footerContent }}</span>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：login
 * 功能说明：页面 / 登录组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown} title          - 标题
 * @data {unknown} footerContent  - 页脚内容
 * @data {Object}  userStore      - 用户状态仓库
 * @data {Object}  loginForm      - 登录表单
 * @data {Object}  loginRules     - 登录规则
 * @data {String}  codeUrl        - 代码地址
 * @data {Boolean} loading        - 加载状态
 * @data {Boolean} captchaEnabled - 验证码开关
 * @data {Boolean} register       - 注册开关
 * @data {unknown} redirect       - 重定向
 *
 * 事件说明：
 * @event handleLogin - 提交登录
 * @event getCode     - 获取验证码
 * @event getCookie   - 获取Cookie
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { getCodeImg } from '@/api/login'
import Cookies from 'js-cookie'
import { encrypt, decrypt } from '@/utils/jsencrypt'
import useUserStore from '@/store/modules/user'
import defaultSettings from '@/settings'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.title = import.meta.env.VITE_APP_TITLE
    componentData.footerContent = defaultSettings.footerContent
    componentData.userStore = useUserStore()
    componentData.loginForm = {
      username: '',
      password: '',
      rememberMe: false,
      code: '',
      uuid: '',
    }
    componentData.loginRules = markRaw({
      username: [
        {
          required: true,
          trigger: 'blur',
          message: '请输入您的账号',
        },
      ],
      password: [
        {
          required: true,
          trigger: 'blur',
          message: '请输入您的密码',
        },
      ],
      code: [
        {
          required: true,
          trigger: 'change',
          message: '请输入验证码',
        },
      ],
    })
    componentData.codeUrl = ''
    componentData.loading = false
    // 验证码开关

    componentData.captchaEnabled = true
    // 注册开关

    componentData.register = false
    componentData.redirect = undefined
    return componentData
  },
  computed:
  {
    /**
     * 提供 $route 的监听值
     * @returns {unknown} 当前处理结果
     */
    watchSource1()
    {
      return this.$route
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 $route 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((newRoute) =>
        {
          this.redirect = newRoute.query && newRoute.query.redirect
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getCode()
    this.getCookie()
  },
  methods:
  {
    /**
     * 提交登录
     */
    handleLogin()
    {
      this.$refs.loginRef.validate((valid) =>
      {
        if (valid)
        {
          this.loading = true
          // 勾选了需要记住密码设置在 cookie 中设置记住用户名和密码

          if (this.loginForm.rememberMe)
          {
            Cookies.set('username', this.loginForm.username, {
              expires: 30,
            })
            Cookies.set('password', encrypt(this.loginForm.password), {
              expires: 30,
            })
            Cookies.set('rememberMe', this.loginForm.rememberMe, {
              expires: 30,
            })
          }
          else
          {
            // 否则移除
            Cookies.remove('username')
            Cookies.remove('password')
            Cookies.remove('rememberMe')
          }
          // 调用action的登录方法

          this.userStore
            .login(this.loginForm)
            .then(() =>
            {
              const query = this.$route.query
              const otherQueryParams = Object.keys(query).reduce((acc, cur) =>
              {
                if (cur !== 'redirect')
                {
                  acc[cur] = query[cur]
                }
                return acc
              }, {})
              this.$router.push({
                path: this.redirect || '/',
                query: otherQueryParams,
              })
            })
            .catch(() =>
            {
              this.loading = false
              // 重新获取验证码

              if (this.captchaEnabled)
              {
                this.getCode()
              }
            })
        }
      })
    },
    /**
     * 获取验证码
     */
    getCode()
    {
      getCodeImg().then((res) =>
      {
        this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled
        this.register = res.registerEnabled === undefined ? false : res.registerEnabled
        if (this.captchaEnabled)
        {
          this.codeUrl = `data:image/gif;base64,${res.img}`
          this.loginForm.uuid = res.uuid
        }
      })
    },
    /**
     * 获取Cookie
     */
    getCookie()
    {
      const username = Cookies.get('username')
      const password = Cookies.get('password')
      const rememberMe = Cookies.get('rememberMe')
      this.loginForm = {
        username: username === undefined ? this.loginForm.username : username,
        password: password === undefined ? this.loginForm.password : decrypt(password),
        rememberMe: rememberMe === undefined ? false : Boolean(rememberMe),
      }
    },
  },
}
</script>
