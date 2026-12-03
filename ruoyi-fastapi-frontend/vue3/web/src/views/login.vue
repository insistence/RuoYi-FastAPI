<template>
  <AccountEntry
    login
    :heading="$t('auth:login.heading')"
    :description="$t('auth:login.description')"
  >
    <el-form
      ref="loginRef"
      :model="loginForm"
      :rules="loginRules"
      :validate-on-rule-change="false"
      label-position="top"
      hide-required-asterisk
      class="login-form"
      @submit.prevent="handleLogin"
    >
      <el-form-item
        prop="username"
        for="login-username"
        :label="$t('auth:login.username')"
      >
        <el-input
          id="login-username"
          aria-describedby="login-username-error"
          v-model="loginForm.username"
          :placeholder="$t('auth:login.usernamePlaceholder')"
          autocomplete="username"
        >
          <template #prefix><UserOutlined aria-hidden="true" /></template>
        </el-input>
        <span
          class="login-help-reserve"
          aria-hidden="true"
          >{{ $t('auth:login.usernameRequired') }}</span
        >
        <template #error="{ error }">
          <span
            id="login-username-error"
            class="el-form-item__error"
            role="alert"
            >{{ error }}</span
          >
        </template>
      </el-form-item>
      <el-form-item
        prop="password"
        for="login-password"
        :label="$t('auth:login.password')"
      >
        <el-input
          id="login-password"
          aria-describedby="login-password-error"
          v-model="loginForm.password"
          :placeholder="$t('auth:login.passwordPlaceholder')"
          :type="passwordVisible ? 'text' : 'password'"
          autocomplete="current-password"
        >
          <template #prefix><LockOutlined aria-hidden="true" /></template>
          <template #suffix>
            <button
              type="button"
              class="password-visibility"
              :aria-label="
                $t(passwordVisible ? 'auth:login.hidePassword' : 'auth:login.showPassword')
              "
              :aria-pressed="passwordVisible ? 'true' : 'false'"
              @mousedown.prevent
              @click="passwordVisible = !passwordVisible"
            >
              <EyeInvisibleOutlined
                v-if="passwordVisible"
                aria-hidden="true"
              /><EyeOutlined
                v-else
                aria-hidden="true"
              />
            </button>
          </template>
        </el-input>
        <span
          class="login-help-reserve"
          aria-hidden="true"
          >{{ $t('auth:login.passwordRequired') }}</span
        >
        <template #error="{ error }">
          <span
            id="login-password-error"
            class="el-form-item__error"
            role="alert"
            >{{ error }}</span
          >
        </template>
      </el-form-item>
      <AccountCaptcha
        login
        v-if="captchaEnabled"
        v-model="loginForm.code"
        :image="codeUrl"
        @refresh="getCode"
      />
      <div class="account-options">
        <el-checkbox
          :model-value="loginForm.rememberMe"
          @update:model-value="loginForm.rememberMe = $event === true"
          >{{ $t('auth:login.remember') }}</el-checkbox
        >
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

<script lang="ts" setup>
import {
  EyeInvisibleOutlined,
  EyeOutlined,
  LockOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'
import { useLocaleForm } from '@/composables/useLocaleForm'
import type { FormInstance } from 'element-plus'
import { t } from '@/i18n/adapter'
import { getCodeImg } from '@/api/login'
import Cookies from 'js-cookie'
import { encrypt, decrypt } from '@/utils/jsencrypt'
import useUserStore from '@/store/modules/user'
import AccountEntry from './account/AccountEntry.vue'
import AccountCaptcha from './account/AccountCaptcha.vue'

const userStore = useUserStore()
const route = useRoute()
const router = useRouter()
const passwordVisible = ref(false)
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
      const encryptedPassword = loginForm.value.rememberMe && encrypt(loginForm.value.password)
      if (encryptedPassword) {
        Cookies.set('username', loginForm.value.username, { expires: 30 })
        Cookies.set('password', encryptedPassword, { expires: 30 })
        Cookies.set('rememberMe', 'true', { expires: 30 })
      } else {
        loginForm.value.rememberMe = false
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

async function getCode() {
  codeUrl.value = ''
  loginForm.value.code = ''
  loginForm.value.uuid = ''
  // 获取失败时，请求层会提示错误，刷新按钮可以重试。
  const res = await getCodeImg().catch(() => undefined)
  if (!res) return
  captchaEnabled.value = res.captchaEnabled === undefined ? true : res.captchaEnabled
  register.value = res.registerEnabled === undefined ? false : res.registerEnabled
  if (captchaEnabled.value) {
    codeUrl.value = res.img ? 'data:image/gif;base64,' + res.img : ''
    loginForm.value.uuid = res.uuid ?? ''
  }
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
