<style lang="scss" scoped>
.register { display: flex; height: 100%; background-image: url("../assets/images/login-background.jpg"); background-size: cover; justify-content: center; align-items: center; }
.title { margin: 0px auto 30px auto; color: #707070; text-align: center; }
.register-form { width: 400px; padding: 25px 25px 5px 25px; background: #ffffff; border-radius: 6px; }
.register-form .el-input { height: 40px; }
.register-form .el-input input { height: 40px; }
.register-form .input-icon { width: 14px; height: 39px; margin-left: 0px; }
.register-tip { font-size: 13px; color: #bfbfbf; text-align: center; }
.register-code { float: right; width: 33%; height: 40px; }
.register-code img { vertical-align: middle; cursor: pointer; }
.el-register-footer { position: fixed; bottom: 0; width: 100%; height: 40px; font-family: Arial; font-size: 12px; color: #fff; letter-spacing: 1px; text-align: center; line-height: 40px; }
.register-code-img { height: 40px; padding-left: 12px; }
</style>

<template>
  <div class="register">
    <el-form
      ref="registerRef"
      class="register-form"
      :model="registerForm"
      :rules="registerRules">
      <h3 class="title">{{ title }}</h3>
      <el-form-item prop="username">
        <el-input
          v-model="registerForm.username"
          type="text"
          size="large"
          auto-complete="off"
          placeholder="账号">
          <template #prefix><svg-icon class="el-input__icon input-icon" icon-class="user" /></template>
        </el-input>
      </el-form-item>
      <el-form-item prop="password" :rules="registerPwdValidator">
        <el-input
          v-model="registerForm.password"
          type="password"
          size="large"
          auto-complete="off"
          placeholder="密码"
          @keyup.enter="handleRegister">
          <template #prefix><svg-icon class="el-input__icon input-icon" icon-class="password" /></template>
        </el-input>
      </el-form-item>
      <el-form-item prop="confirmPassword">
        <el-input
          v-model="registerForm.confirmPassword"
          type="password"
          size="large"
          auto-complete="off"
          placeholder="确认密码"
          @keyup.enter="handleRegister">
          <template #prefix><svg-icon class="el-input__icon input-icon" icon-class="password" /></template>
        </el-input>
      </el-form-item>
      <el-form-item v-if="captchaEnabled" prop="code">
        <el-input
          v-model="registerForm.code"
          style="width: 63%"
          size="large"
          auto-complete="off"
          placeholder="验证码"
          @keyup.enter="handleRegister">
          <template #prefix><svg-icon class="el-input__icon input-icon" icon-class="validCode" /></template>
        </el-input>
        <div class="register-code">
          <img
            class="register-code-img"
            :src="codeUrl"
            @click="getCode" />
        </div>
      </el-form-item>
      <el-form-item style="width: 100%">
        <el-button
          style="width: 100%"
          :loading="loading"
          size="large"
          type="primary"
          @click.prevent="handleRegister">
          <span v-if="!loading">注 册</span>
          <span v-else>注 册 中...</span>
        </el-button>
        <div style="float: right">
          <router-link class="link-type" :to="'/login'">使用已有账户登录</router-link>
        </div>
      </el-form-item>
    </el-form>
    <!--  底部  -->
    <div class="el-register-footer">
      <span>{{ footerContent }}</span>
    </div>
  </div>
</template>

<script>
/**
 * 组件名称：register
 * 功能说明：页面 / 注册组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {unknown} title                - 标题
 * @data {unknown} footerContent        - 页脚内容
 * @data {Array}   registerPwdValidator - 注册密码校验器
 * @data {Object}  registerForm         - 注册表单
 * @data {Object}  registerRules        - 注册规则
 * @data {String}  codeUrl              - 代码地址
 * @data {Boolean} loading              - 加载状态
 * @data {Boolean} captchaEnabled       - 验证码启用
 *
 * 事件说明：
 * @event equalToPassword - 校验两次密码是否一致
 * @event handleRegister  - 提交注册
 * @event getCode         - 获取验证码
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { ElMessageBox } from 'element-plus'
import { getCodeImg, register } from '@/api/login'
import defaultSettings from '@/settings'
import { usePasswordRule } from '@/utils/passwordRule'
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
    const { registerPwdValidator } = usePasswordRule()
    componentData.registerPwdValidator = registerPwdValidator
    componentData.registerForm = {
      username: '',
      password: '',
      confirmPassword: '',
      code: '',
      uuid: '',
    }
    componentData.registerRules = markRaw({
      username: [
        {
          required: true,
          trigger: 'blur',
          message: '请输入您的账号',
        },
        {
          min: 2,
          max: 20,
          message: '用户账号长度必须介于 2 和 20 之间',
          trigger: 'blur',
        },
      ],
      confirmPassword: [
        {
          required: true,
          trigger: 'blur',
          message: '请再次输入您的密码',
        },
        {
          required: true,
          validator: this.equalToPassword,
          trigger: 'blur',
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
    componentData.captchaEnabled = true
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.getCode()
  },
  methods:
  {
    /**
     * 校验两次密码是否一致
     * @param {Object} rule - 规则
     * @param {unknown} value - 值
     * @param {Function} callback - 回调
     */
    equalToPassword(rule, value, callback)
    {
      if (this.registerForm.password !== value)
      {
        callback(new Error('两次输入的密码不一致'))
      }
      else
      {
        callback()
      }
    },
    /**
     * 提交注册
     */
    handleRegister()
    {
      this.$refs.registerRef.validate((valid) =>
      {
        if (valid)
        {
          this.loading = true
          register(this.registerForm)
            .then((res) =>
            {
              const username = this.registerForm.username
              ElMessageBox.alert(
                `<font color='red'>恭喜你，您的账号 ${username} 注册成功！</font>`,
                '系统提示',
                {
                  dangerouslyUseHTMLString: true,
                  type: 'success',
                }
              )
                .then(() =>
                {
                  this.$router.push('/login')
                })
                .catch(() =>
                {
                })
            })
            .catch(() =>
            {
              this.loading = false
              if (toRef(this, 'captchaEnabled'))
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
        if (this.captchaEnabled)
        {
          this.codeUrl = `data:image/gif;base64,${res.img}`
          this.registerForm.uuid = res.uuid
        }
      })
    },
  },
}
</script>
