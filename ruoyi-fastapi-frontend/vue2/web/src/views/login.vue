<template>
  <AccountEntry
    :heading="$t('auth:login.heading')"
    :description="$t('auth:login.description')"
  >
    <el-form
      ref="loginForm"
      :model="loginForm"
      :rules="loginRules"
      :validate-on-rule-change="false"
      label-position="top"
      hide-required-asterisk
      class="login-form"
      @submit.native.prevent="handleLogin"
    >
      <el-form-item
        prop="username"
        :label="$t('auth:login.username')"
      >
        <el-input
          v-model="loginForm.username"
          :placeholder="$t('auth:login.username')"
          autocomplete="username"
        />
      </el-form-item>
      <el-form-item
        prop="password"
        :label="$t('auth:login.password')"
      >
        <el-input
          v-model="loginForm.password"
          :placeholder="$t('auth:login.password')"
          type="password"
          show-password
          autocomplete="current-password"
        />
      </el-form-item>
      <AccountCaptcha
        v-if="captchaEnabled"
        v-model="loginForm.code"
        :image="codeUrl"
        @refresh="getCode"
      />
      <div class="account-options">
        <el-checkbox v-model="loginForm.rememberMe">{{ $t('auth:login.remember') }}</el-checkbox>
      </div>
      <el-button
        :loading="loading"
        type="primary"
        native-type="submit"
        class="submit-account"
      >
        {{ loading ? $t('auth:login.signingIn') : $t('auth:login.submit') }}
      </el-button>
      <p
        v-if="register"
        class="return-link"
      >
        <span>{{ $t('auth:login.registrationPrompt') }}</span
        >{{ ' ' }}
        <router-link
          class="account-link"
          to="/register"
          >{{ $t('auth:register.link') }}</router-link
        >
      </p>
    </el-form>
  </AccountEntry>
</template>

<script lang="ts">
import type { ElForm } from 'element-ui/types/form'
import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'
import { getCodeImg } from '@/api/login'
import Cookies from 'js-cookie'
import { encrypt, decrypt } from '@/utils/jsencrypt'
import AccountEntry from './account/AccountEntry.vue'
import AccountCaptcha from './account/AccountCaptcha.vue'

export default defineComponent({
  components: { AccountEntry, AccountCaptcha },
  name: 'Login',
  data() {
    return {
      codeUrl: '',
      loginForm: {
        username: '',
        password: '',
        rememberMe: false,
        code: '',
        uuid: '',
      },
      loginRules: {
        username: [
          {
            required: true,
            trigger: 'blur',
            get message() {
              return t('auth:login.usernameRequired')
            },
          },
        ],
        password: [
          {
            required: true,
            trigger: 'blur',
            get message() {
              return t('auth:login.passwordRequired')
            },
          },
        ],
        code: [
          {
            required: true,
            trigger: 'change',
            get message() {
              return t('auth:login.codeRequired')
            },
          },
        ],
      },
      loading: false,
      // 验证码开关
      captchaEnabled: true,
      // 注册开关
      register: false,
      redirect: undefined,
    }
  },
  watch: {
    $route: {
      handler: function (route) {
        this.redirect = route.query && route.query.redirect
      },
      immediate: true,
    },
  },
  created() {
    this.getCode()
    this.getCookie()
  },
  methods: {
    getCode() {
      getCodeImg().then((res) => {
        this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled
        this.register = res.registerEnabled === undefined ? false : res.registerEnabled
        if (this.captchaEnabled) {
          this.loginForm.code = ''
          this.codeUrl = res.img ? 'data:image/gif;base64,' + res.img : ''
          this.loginForm.uuid = res.uuid || ''
        }
      })
    },
    getCookie() {
      const username = Cookies.get('username')
      const password = Cookies.get('password')
      const rememberMe = Cookies.get('rememberMe')
      this.loginForm = {
        username: username === undefined ? this.loginForm.username : username,
        code: this.loginForm.code,
        uuid: this.loginForm.uuid,
        password: password === undefined ? this.loginForm.password : decrypt(password) || '',
        rememberMe: rememberMe === undefined ? false : Boolean(rememberMe),
      }
    },
    handleLogin() {
      if (this.loading) return
      ;(this.$refs.loginForm as ElForm).validate((valid) => {
        if (valid) {
          this.loading = true
          if (this.loginForm.rememberMe) {
            Cookies.set('username', this.loginForm.username, { expires: 30 })
            const encrypted = encrypt(this.loginForm.password)
            if (encrypted) {
              Cookies.set('password', encrypted, { expires: 30 })
            } else {
              Cookies.remove('password')
            }
            Cookies.set('rememberMe', String(this.loginForm.rememberMe), { expires: 30 })
          } else {
            Cookies.remove('username')
            Cookies.remove('password')
            Cookies.remove('rememberMe')
          }
          this.$store
            .dispatch('Login', this.loginForm)
            .then(() => {
              this.$router.push({ path: this.redirect || '/' }).catch(() => {})
            })
            .catch(() => {
              this.loading = false
              if (this.captchaEnabled) {
                this.getCode()
              }
            })
        }
      })
    },
  },
})
</script>
