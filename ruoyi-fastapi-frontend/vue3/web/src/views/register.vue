<template>
  <AccountEntry
    class="register-entry"
    :heading="$t('auth:register.heading')"
    :description="$t('auth:register.description')"
  >
    <el-alert
      v-if="registerEnabled === false"
      :title="$t('auth:register.unavailable')"
      type="info"
      :closable="false"
    />
    <el-form
      :disabled="!registerEnabled"
      ref="registerRef"
      :model="registerForm"
      :validate-on-rule-change="false"
      label-position="top"
      hide-required-asterisk
      class="register-form"
      @submit.prevent="handleRegister"
    >
      <AccountField
        id="register-username"
        name="username"
        v-model="registerForm.username"
        :label="$t('auth:login.username')"
        :placeholder="$t('auth:login.usernamePlaceholder')"
        autocomplete="username"
        :rules="registerRules.username"
        :disabled="!registerEnabled"
      />
      <AccountField
        id="register-password"
        name="password"
        v-model="registerForm.password"
        :label="$t('auth:login.password')"
        :placeholder="$t('auth:login.passwordPlaceholder')"
        autocomplete="new-password"
        :rules="registerPwdValidator"
        :disabled="!registerEnabled"
        @blur="validateConfirmation"
      />
      <AccountField
        id="register-confirmPassword"
        name="confirmPassword"
        v-model="registerForm.confirmPassword"
        :label="$t('auth:register.confirmPassword')"
        :placeholder="$t('auth:register.confirmRequired')"
        autocomplete="new-password"
        :rules="registerRules.confirmPassword"
        :disabled="!registerEnabled"
      />
      <AccountCaptcha
        v-if="captchaEnabled"
        v-model="registerForm.code"
        :image="codeUrl"
        :disabled="registerEnabled === false"
        @refresh="getCode"
      />
      <el-button
        :loading="loading"
        type="primary"
        native-type="submit"
        class="submit-account"
      >
        {{ loading ? $t('auth:register.submitting') : $t('auth:register.submit') }}
      </el-button>
      <p class="return-link">
        <router-link
          class="account-link"
          to="/login"
          >{{ $t('auth:register.signIn') }}</router-link
        >
      </p>
    </el-form>
  </AccountEntry>
</template>

<script lang="ts" setup>
import { t } from '@/i18n/adapter'
import { useLocaleForm } from '@/composables/useLocaleForm'
import { ElMessageBox, type FormInstance, type FormItemRule } from 'element-plus'
import { getCodeImg, register } from '@/api/login'
import AccountEntry from './account/AccountEntry.vue'
import AccountField from './account/AccountField.vue'
import AccountCaptcha from './account/AccountCaptcha.vue'
import { usePasswordRule } from '@/utils/passwordRule'

const router = useRouter()
const registerRef = ref<FormInstance | null>(null)
useLocaleForm(registerRef)
const { registerPwdValidator } = usePasswordRule()

const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
  code: '',
  uuid: '',
})

const equalToPassword: FormItemRule['validator'] = (_rule, value, callback) => {
  if (registerForm.value.password !== value) {
    callback(new Error(t('auth:register.passwordMismatch')))
  } else {
    callback()
  }
}

const registerRules = computed(() => ({
  username: [
    { required: true, trigger: 'blur', message: t('auth:login.usernameRequired') },
    {
      min: 2,
      max: 20,
      message: t('auth:register.usernameLength', { min: 2, max: 20 }),
      trigger: 'blur',
    },
  ],
  confirmPassword: [
    { required: true, trigger: 'blur', message: t('auth:register.confirmRequired') },
    { validator: equalToPassword, trigger: 'blur', message: t('auth:register.passwordMismatch') },
  ],
}))

const codeUrl = ref('')
const loading = ref(false)
const captchaEnabled = ref(true)
const registerEnabled = ref<boolean | null>(null)

function validateConfirmation() {
  if (registerForm.value.confirmPassword) {
    registerRef.value?.validateField('confirmPassword').catch(() => {})
  }
}

function handleRegister() {
  if (!registerEnabled.value || loading.value) return
  registerRef.value?.validate((valid) => {
    if (valid) {
      loading.value = true
      register(registerForm.value)
        .then(() => {
          const username = registerForm.value.username
          ElMessageBox.alert(t('auth:register.success', { username }), t('common:notice'), {
            confirmButtonText: t('common:confirm'),
            type: 'success',
          })
            .then(() => {
              router.push('/login')
            })
            .catch(() => {})
        })
        .catch(() => {
          loading.value = false
          if (captchaEnabled.value) {
            getCode()
          }
        })
    }
  })
}

async function getCode() {
  codeUrl.value = ''
  registerForm.value.code = ''
  registerForm.value.uuid = ''
  // 获取失败时，请求层会提示错误，刷新按钮可以重试。
  const res = await getCodeImg().catch(() => undefined)
  if (!res) return
  registerEnabled.value = res.registerEnabled === true
  captchaEnabled.value = res.captchaEnabled === undefined ? true : res.captchaEnabled
  if (captchaEnabled.value) {
    codeUrl.value = res.img ? 'data:image/gif;base64,' + res.img : ''
    registerForm.value.uuid = res.uuid ?? ''
  }
}

getCode()
</script>
