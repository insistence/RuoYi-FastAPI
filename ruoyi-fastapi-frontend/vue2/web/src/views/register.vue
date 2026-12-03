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
      ref="registerForm"
      :model="registerForm"
      :validate-on-rule-change="false"
      label-position="top"
      hide-required-asterisk
      class="register-form"
      @submit.native.prevent="handleRegister"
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

<script lang="ts">
import type { ElForm } from 'element-ui/types/form'
import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'

import { getCodeImg, register } from '@/api/login'
import passwordRule from '@/utils/passwordRule'
import AccountEntry from './account/AccountEntry.vue'
import AccountField from './account/AccountField.vue'
import AccountCaptcha from './account/AccountCaptcha.vue'

export default defineComponent({
  components: { AccountEntry, AccountField, AccountCaptcha },
  mixins: [passwordRule],
  data() {
    return {
      codeUrl: '',
      registerForm: {
        username: '',
        password: '',
        confirmPassword: '',
        code: '',
        uuid: '',
      },
      loading: false,
      captchaEnabled: true,
      registerEnabled: null as boolean | null,
    }
  },
  computed: {
    registerRules() {
      return {
        username: [
          { required: true, trigger: 'blur', message: () => t('auth:register.usernameRequired') },
          {
            min: 2,
            max: 20,
            message: () => t('auth:register.usernameLength', { min: 2, max: 20 }),
            trigger: 'blur',
          },
        ],
        confirmPassword: [
          { required: true, message: () => t('auth:register.confirmRequired'), trigger: 'blur' },
          {
            message: () => t('auth:register.passwordMismatch'),
            validator: (rule: unknown, value: string, callback: (error?: Error) => void) => {
              if (this.registerForm.password !== value) {
                callback(new Error(t('auth:register.passwordMismatch')))
              } else {
                callback()
              }
            },
            trigger: 'blur',
          },
        ],
      }
    },
  },
  created() {
    this.getCode()
  },
  methods: {
    validateConfirmation() {
      if (this.registerForm.confirmPassword) {
        ;(this.$refs.registerForm as ElForm).validateField('confirmPassword')
      }
    },
    async getCode() {
      this.registerForm.code = ''
      this.registerForm.uuid = ''
      this.codeUrl = ''
      // 请求层会提示错误，用户可通过刷新按钮重试。
      const res = await getCodeImg().catch(() => undefined)
      if (!res) return
      this.registerEnabled = res.registerEnabled === true
      this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled
      if (this.captchaEnabled) {
        this.codeUrl = res.img ? 'data:image/gif;base64,' + res.img : ''
        this.registerForm.uuid = res.uuid || ''
      }
    },
    handleRegister() {
      if (!this.registerEnabled || this.loading) return
      ;(this.$refs.registerForm as ElForm).validate((valid) => {
        if (valid) {
          this.loading = true
          register(this.registerForm)
            .then(() => {
              const username = this.registerForm.username
              this.$alert(t('auth:register.success', { username }), t('common:notice'), {
                type: 'success',
              })
                .then(() => {
                  this.$router.push('/login')
                })
                .catch(() => {})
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
