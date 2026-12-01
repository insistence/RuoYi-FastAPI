<template>
  <AuthCenterShell
    :current-step="0"
    :expires-in="interaction?.expiresIn"
    :application-name="interaction?.client?.clientName"
    :application-id="interaction?.client?.clientId"
  >
    <div
      v-loading="initializing"
      class="auth-flow"
    >
      <p class="panel-kicker">{{ $t('authCenter:shared.verifyIdentity') }}</p>
      <h2>{{ $t('authCenter:login.continueWithYourAccount') }}</h2>
      <p class="panel-lead">
        {{ $t('authCenter:login.afterSigningInYouWillReturnTo')
        }}<strong>{{ applicationName }}</strong>
        {{ $t('authCenter:login.toContinueThisSignInDoesNotChangeYourSession') }}
      </p>

      <el-alert
        v-if="errorMessage"
        :title="errorMessage"
        type="error"
        show-icon
        :closable="false"
      />
      <el-form
        ref="loginRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="submitLogin"
      >
        <el-form-item
          :label="$t('auth:login.username')"
          prop="userName"
        >
          <el-input
            v-model="form.userName"
            size="large"
            autocomplete="username"
            :placeholder="$t('authCenter:login.enterYourUsernameLabel')"
            autofocus
          >
            <template #prefix
              ><el-icon><User /></el-icon
            ></template>
          </el-input>
        </el-form-item>
        <el-form-item
          :label="$t('auth:login.password')"
          prop="password"
        >
          <el-input
            v-model="form.password"
            size="large"
            type="password"
            show-password
            autocomplete="current-password"
            :placeholder="$t('auth:lock.password')"
            @keyup.enter="submitLogin"
          >
            <template #prefix
              ><el-icon><Lock /></el-icon
            ></template>
          </el-input>
        </el-form-item>
        <el-form-item
          v-if="captcha.captchaEnabled"
          :label="$t('authCenter:login.verificationCode')"
          prop="code"
        >
          <div class="captcha-row">
            <el-input
              v-model="form.code"
              size="large"
              autocomplete="off"
              :placeholder="$t('authCenter:login.enterTheCharactersInTheImage')"
              @keyup.enter="submitLogin"
            />
            <el-button
              class="captcha-image"
              text
              :aria-label="$t('authCenter:login.getADifferentVerificationImage')"
              :title="$t('authCenter:login.canTReadItTryAnotherImage')"
              @click="loadCaptcha"
            >
              <img
                v-if="captcha.img"
                :src="`data:image/gif;base64,${captcha.img}`"
                :alt="$t('authCenter:login.verificationCode')"
              />
              <span v-else>{{ $t('authCenter:login.newImage') }}</span>
            </el-button>
          </div>
        </el-form-item>

        <div class="preference-row">
          <el-checkbox
            :model-value="form.rememberMe"
            @update:model-value="form.rememberMe = $event === true"
            >{{ $t('authCenter:login.staySignedInOnThisDevice') }}</el-checkbox
          >
          <small>{{ $t('authCenter:login.useThisOnlyOnAPersonalDeviceYouTrust') }}</small>
        </div>
        <el-button
          class="primary-action"
          type="primary"
          size="large"
          native-type="submit"
          :loading="submitting"
        >
          {{ $t('authCenter:login.signInAndContinue') }}</el-button
        >
      </el-form>
      <el-button
        class="cancel-action"
        link
        :disabled="submitting"
        @click="cancel"
        >{{ $t('authCenter:login.cancelAndReturnToTheApp') }}</el-button
      >
    </div>
  </AuthCenterShell>
</template>

<script lang="ts" setup name="AuthCenterLogin">
import type { FormInstance, FormRules } from 'element-plus'
import { t } from '@/i18n/adapter'
import {
  cancelInteraction,
  getInteraction,
  getInteractionCaptcha,
  submitInteractionLogin,
} from '@/api/authCenter'
import AuthCenterShell from './AuthCenterShell.vue'
import { useInteractionContext } from './useInteraction'

const { interactionId, csrfToken, goToAction, followServerRedirect } = useInteractionContext()
const router = useRouter()
const loginRef = ref<FormInstance>()
const initializing = ref(true)
const submitting = ref(false)
const errorMessage = ref('')
const interaction = ref<Awaited<ReturnType<typeof getInteraction>>['data']>()
const captcha = ref<Awaited<ReturnType<typeof getInteractionCaptcha>>['data']>({
  captchaEnabled: false,
  uuid: '',
  img: '',
})
const form = reactive({
  userName: '',
  password: '',
  code: '',
  uuid: '',
  rememberMe: false,
})
const applicationName = computed(
  () => interaction.value?.client?.clientName || t('authCenter:shared.appRequestingSignIn')
)
const rules: FormRules<typeof form> = {
  userName: [
    {
      required: true,
      get message() {
        return t('authCenter:login.enterYourUsername')
      },
      trigger: 'blur',
    },
  ],
  password: [
    {
      required: true,
      get message() {
        return t('authCenter:login.enterYourPassword')
      },
      trigger: 'blur',
    },
  ],
  code: [
    {
      validator: (_rule, value, callback) =>
        captcha.value.captchaEnabled && !value
          ? callback(new Error(t('authCenter:login.enterTheVerificationCode')))
          : callback(),
      trigger: 'blur',
    },
  ],
}

/** 读取认证请求并初始化登录状态 */
async function initialize() {
  if (!interactionId.value || !csrfToken()) {
    return showFatal(t('authCenter:shared.theAuthenticationRequestIsIncompleteReturnToTheAppAnd'))
  }
  try {
    const response = await getInteraction(interactionId.value, csrfToken())
    interaction.value = response.data
    if (interaction.value?.nextAction && interaction.value?.nextAction !== 'login') {
      return await goToAction(interaction.value?.nextAction)
    }
    if (interaction.value?.captchaEnabled) {
      await loadCaptcha()
    }
  } catch (error) {
    showFatal(
      (error instanceof Error && error.message) ||
        t('authCenter:shared.theAuthenticationRequestHasExpiredReturnToTheAppAnd')
    )
  } finally {
    initializing.value = false
  }
}

/** 加载认证中心验证码 */
async function loadCaptcha() {
  const response = await getInteractionCaptcha(interactionId.value)
  captcha.value = response.data || { captchaEnabled: false }
  form.uuid = captcha.value.uuid || ''
  form.code = ''
}

/** 校验并提交登录凭据 */
async function submitLogin() {
  if (!(await loginRef.value?.validate().catch(() => false))) {
    return
  }
  submitting.value = true
  errorMessage.value = ''
  try {
    const response = await submitInteractionLogin(interactionId.value, csrfToken(), { ...form })
    form.password = ''
    const result = response.data
    if (result?.nextAction === 'redirect') {
      return followServerRedirect(result.redirectUrl)
    }
    await goToAction(result?.nextAction)
  } catch (error) {
    form.password = ''
    errorMessage.value =
      (error instanceof Error && error.message) ||
      t('authCenter:login.authenticationFailedCheckYourAccountAndPasswordThenTryAgain')
    if (captcha.value.captchaEnabled) {
      await loadCaptcha().catch(() => {})
    }
  } finally {
    submitting.value = false
  }
}

/** 取消当前认证请求 */
async function cancel() {
  try {
    const response = await cancelInteraction(interactionId.value, csrfToken())
    if (response.data?.redirectUrl) {
      return followServerRedirect(response.data.redirectUrl)
    }
  } catch (error) {
    errorMessage.value =
      (error instanceof Error && error.message) ||
      t('authCenter:login.theAuthenticationRequestCouldNotBeCancelled')
  }
}

/** 跳转到认证错误页面 */
function showFatal(message: string) {
  router.replace({ path: '/auth-center/error', query: { message } })
}
initialize()
</script>

<style scoped>
.auth-flow {
  min-height: 390px;
}

.panel-kicker {
  margin: 0 0 8px;
  color: var(--el-color-primary);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

h2 {
  margin: 0;
  color: var(--el-text-color-primary);
  font-size: 25px;
  font-weight: 650;
  line-height: 1.4;
}

.panel-lead {
  margin: 12px 0 24px;
  color: var(--el-text-color-regular);
  font-size: 13px;
  line-height: 1.7;
}

.panel-lead strong {
  color: var(--el-text-color-primary);
}

.el-alert {
  margin-bottom: 18px;
}

.captcha-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 132px;
  gap: 10px;
  width: 100%;
}

.captcha-image {
  height: 40px;
  padding: 0;
  overflow: hidden;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color);
  border-radius: var(--el-border-radius-base);
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preference-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 2px;
}

.preference-row small {
  color: var(--el-text-color-secondary);
  font-size: 11px;
}

.primary-action {
  width: 100%;
  height: 44px;
  margin-top: 22px;
}

.cancel-action {
  display: block;
  margin: 14px auto 0;
  color: var(--el-text-color-regular);
}

@media (max-width: 440px) {
  .captcha-row {
    grid-template-columns: minmax(0, 1fr) 112px;
  }

  .preference-row {
    display: block;
  }

  .preference-row small {
    display: block;
    margin: 2px 0 0 24px;
  }
}
</style>
