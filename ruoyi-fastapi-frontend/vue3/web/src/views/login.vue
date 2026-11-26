<template>
  <div class="login">
    <el-form
      ref="loginRef"
      :model="loginForm"
      :rules="loginRules"
      :validate-on-rule-change="false"
      class="login-form"
    >
      <div class="auth-heading">
        <h3 class="title">{{ title }}</h3>
        <LanguageSelect />
      </div>
      <el-form-item prop="username">
        <el-input
          v-model="loginForm.username"
          type="text"
          size="large"
          autocomplete="off"
          :placeholder="$t('auth:login.username')"
        >
          <template #prefix
            ><svg-icon
              icon-class="user"
              class="el-input__icon input-icon"
          /></template>
        </el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          size="large"
          autocomplete="off"
          :placeholder="$t('auth:login.password')"
          @keyup.enter="handleLogin"
        >
          <template #prefix
            ><svg-icon
              icon-class="password"
              class="el-input__icon input-icon"
          /></template>
        </el-input>
      </el-form-item>
      <el-form-item
        prop="code"
        v-if="captchaEnabled"
      >
        <el-input
          v-model="loginForm.code"
          size="large"
          autocomplete="off"
          :placeholder="$t('auth:login.code')"
          style="width: 63%"
          @keyup.enter="handleLogin"
        >
          <template #prefix
            ><svg-icon
              icon-class="validCode"
              class="el-input__icon input-icon"
          /></template>
        </el-input>
        <div class="login-code">
          <img
            :src="codeUrl"
            :alt="$t('auth:captcha.refresh')"
            @click="getCode"
            class="login-code-img"
          />
        </div>
      </el-form-item>
      <el-checkbox
        :model-value="loginForm.rememberMe"
        @update:model-value="loginForm.rememberMe = $event === true"
        style="margin: 0px 0px 25px 0px"
        >{{ $t('auth:login.remember') }}</el-checkbox
      >
      <el-form-item style="width: 100%">
        <el-button
          :loading="loading"
          size="large"
          type="primary"
          style="width: 100%"
          @click.prevent="handleLogin"
        >
          <span v-if="!loading">{{ $t('auth:login.submit') }}</span>
          <span v-else>{{ $t('auth:login.signingIn') }}</span>
        </el-button>
        <div
          style="float: right"
          v-if="register"
        >
          <router-link
            class="link-type"
            :to="'/register'"
            >{{ $t('auth:register.link') }}</router-link
          >
        </div>
      </el-form-item>
    </el-form>
    <!--  底部  -->
    <div class="el-login-footer">
      <span>{{ footerContent }}</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useLocaleForm } from '@/composables/useLocaleForm'
import type { FormInstance } from 'element-plus'
import { t } from '@/i18n/adapter'
import { getCodeImg } from '@/api/login'
import Cookies from 'js-cookie'
import { encrypt, decrypt } from '@/utils/jsencrypt'
import useUserStore from '@/store/modules/user'
import defaultSettings from '@/settings'

const title = import.meta.env.VITE_APP_TITLE
const footerContent = defaultSettings.footerContent
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()
const loginRef = ref<FormInstance | null>(null)
useLocaleForm(loginRef)

const loginForm = ref({
  username: '',
  password: '',
  rememberMe: false,
  code: '',
  uuid: '',
})

const loginRules = {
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
}

const codeUrl = ref('')
const loading = ref(false)
// 验证码开关
const captchaEnabled = ref(true)
// 注册开关
const register = ref(false)
const redirect = computed(() =>
  typeof route.query.redirect === 'string' ? route.query.redirect : ''
)

function handleLogin() {
  loginRef.value?.validate((valid) => {
    if (valid) {
      loading.value = true
      // 勾选了需要记住密码设置在 cookie 中设置记住用户名和密码
      if (loginForm.value.rememberMe) {
        Cookies.set('username', loginForm.value.username, { expires: 30 })
        const encryptedPassword = encrypt(loginForm.value.password)
        if (encryptedPassword) Cookies.set('password', encryptedPassword, { expires: 30 })
        Cookies.set('rememberMe', String(loginForm.value.rememberMe), { expires: 30 })
      } else {
        // 否则移除
        Cookies.remove('username')
        Cookies.remove('password')
        Cookies.remove('rememberMe')
      }
      // 调用action的登录方法
      userStore
        .login(loginForm.value)
        .then(() => {
          const { redirect: _redirect, ...otherQueryParams } = route.query
          router.push({ path: redirect.value || '/', query: otherQueryParams })
        })
        .catch(() => {
          loading.value = false
          // 重新获取验证码
          if (captchaEnabled.value) {
            getCode()
          }
        })
    }
  })
}

function getCode() {
  getCodeImg().then((res) => {
    captchaEnabled.value = res.captchaEnabled === undefined ? true : res.captchaEnabled
    register.value = res.registerEnabled === undefined ? false : res.registerEnabled
    if (captchaEnabled.value) {
      codeUrl.value = 'data:image/gif;base64,' + res.img
      loginForm.value.uuid = res.uuid ?? ''
    }
  })
}

function getCookie() {
  const username = Cookies.get('username')
  const password = Cookies.get('password')
  const rememberMe = Cookies.get('rememberMe')
  loginForm.value = {
    ...loginForm.value,
    username: username === undefined ? loginForm.value.username : username,
    password: password === undefined ? loginForm.value.password : decrypt(password) || '',
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe),
  }
}

getCode()
getCookie()
</script>

<style lang="scss" scoped>
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background-image: url('../assets/images/login-background.jpg');
  background-size: cover;
}
.auth-heading {
  display: grid;
  grid-template-columns: 32px minmax(0, 1fr) 32px;
  align-items: start;
  column-gap: 8px;
  margin-bottom: 24px;
  color: #707070;
}
.title {
  grid-column: 2;
  align-self: center;
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
  text-align: center;
}

.login-form {
  border-radius: 6px;
  background: #ffffff;
  width: 400px;
  max-width: calc(100% - 32px);
  padding: 25px 25px 5px 25px;
  z-index: 1;
  .el-input {
    height: 40px;
    input {
      height: 40px;
    }
  }
  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 0px;
  }
}
.login-tip {
  font-size: 13px;
  text-align: center;
  color: #bfbfbf;
}
.login-code {
  width: 33%;
  height: 40px;
  float: right;
  img {
    cursor: pointer;
    vertical-align: middle;
  }
}
.el-login-footer {
  height: 40px;
  line-height: 40px;
  position: fixed;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: #fff;
  font-family: Arial;
  font-size: 12px;
  letter-spacing: 1px;
}
.login-code-img {
  height: 40px;
  padding-left: 12px;
}

html.dark .login {
  background-image:
    linear-gradient(rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.55)),
    url('../assets/images/login-background.jpg');
  .login-form {
    background: var(--el-bg-color-overlay) !important;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
  }
}
html.dark .auth-heading {
  color: var(--el-text-color-primary);
}
</style>
