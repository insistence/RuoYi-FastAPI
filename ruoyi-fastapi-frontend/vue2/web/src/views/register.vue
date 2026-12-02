<template>
  <AccountEntry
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
      :rules="registerRules"
      :validate-on-rule-change="false"
      label-position="top"
      hide-required-asterisk
      class="register-form"
      @submit.native.prevent="handleRegister"
    >
      <el-form-item
        prop="username"
        :label="$t('auth:login.username')"
      >
        <el-input
          v-model="registerForm.username"
          :placeholder="$t('auth:login.username')"
          autocomplete="username"
        />
      </el-form-item>
      <el-form-item
        prop="password"
        :rules="registerPwdValidator"
        :label="$t('auth:login.password')"
      >
        <el-input
          v-model="registerForm.password"
          :placeholder="$t('auth:login.password')"
          type="password"
          show-password
          autocomplete="new-password"
        />
      </el-form-item>
      <el-form-item
        prop="confirmPassword"
        :label="$t('auth:register.confirmPassword')"
      >
        <el-input
          v-model="registerForm.confirmPassword"
          :placeholder="$t('auth:register.confirmPassword')"
          type="password"
          show-password
          autocomplete="new-password"
        />
      </el-form-item>
      <AccountCaptcha
        v-if="captchaEnabled"
        v-model="registerForm.code"
        :image="codeUrl"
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
import AccountCaptcha from './account/AccountCaptcha.vue'

export default defineComponent({
  components: { AccountEntry, AccountCaptcha },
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
            message: () => t('common:usernameMustBeBetween2And20Characters'),
            trigger: 'blur',
          },
        ],
        confirmPassword: [
          { required: true, message: () => t('auth:register.confirmRequired'), trigger: 'blur' },
          {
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
        code: [{ required: true, trigger: 'change', message: () => t('auth:login.codeRequired') }],
      }
    },
  },
  created() {
    this.getCode()
  },
  methods: {
    getCode() {
      getCodeImg().then((res) => {
        this.registerEnabled = res.registerEnabled === true
        this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled
        if (this.captchaEnabled) {
          this.registerForm.code = ''
          this.codeUrl = res.img ? 'data:image/gif;base64,' + res.img : ''
          this.registerForm.uuid = res.uuid || ''
        }
      })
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
