<template>
  <main class="auth-center">
    <section
      class="auth-shell"
      :class="{ 'is-compact': !showProgress }"
      :aria-label="$t('authCenter:shell.authenticationCenter')"
    >
      <aside class="trust-panel">
        <div>
          <div class="brand-row">
            <span
              class="brand-mark"
              aria-hidden="true"
              ><img
                :src="logo"
                alt=""
            /></span>
            <div>
              <strong>{{ productTitle }}</strong
              ><small>{{ $t('authCenter:shell.authenticationCenter') }}</small>
            </div>
            <LanguageSelect />
          </div>

          <div class="trust-copy">
            <h1>{{ $t('authCenter:shell.verifyYourIdentityAndReturnSecurelyToTheApp') }}</h1>
            <p>
              {{
                $t(
                  'authCenter:shell.authenticationTakesPlaceHereYourPasswordVerificationCodeAndSignInSession'
                )
              }}
            </p>
          </div>

          <div
            v-if="applicationName || applicationId"
            class="application-card"
          >
            <small>{{ $t('authCenter:shell.appRequestingAccess') }}</small>
            <div class="application-identity">
              <span>{{ applicationInitial }}</span>
              <div>
                <strong>{{ applicationName || $t('authCenter:shell.externalApplication') }}</strong
                ><code v-if="applicationId">{{ applicationId }}</code>
              </div>
            </div>
          </div>

          <ul class="trust-points">
            <li>
              <i
                class="el-icon el-icon-circle-check"
                aria-hidden="true"
              /><span>{{
                $t('authCenter:shell.onlyInformationYouExplicitlyApproveWillBeShared')
              }}</span>
            </li>
            <li>
              <i
                class="el-icon el-icon-circle-check"
                aria-hidden="true"
              /><span>{{
                $t('authCenter:shell.youCanCancelAndReturnToTheAppThatRequestedSignIn')
              }}</span>
            </li>
          </ul>
        </div>

        <div class="request-status">
          <span
            class="status-dot"
            aria-hidden="true"
          />
          <span v-if="hasExpiry">{{
            $t('authCenter:shell.expiresIn', { time: formatTime(remainingSeconds) })
          }}</span>
          <span v-else>{{ $t('authCenter:shell.protectedAuthenticationConnection') }}</span>
        </div>
      </aside>

      <div class="auth-main">
        <div
          v-if="showProgress"
          class="progress-wrap"
          :aria-label="$t('authCenter:shell.authenticationProgress')"
        >
          <span>{{ $t('authCenter:shell.authenticationProgress') }}</span>
          <ol
            class="auth-steps"
            :aria-label="$t('authCenter:shell.authenticationProgress')"
          >
            <li
              v-for="(step, index) in displaySteps"
              :key="step"
              :class="{ 'is-complete': index < currentStep }"
              :aria-current="index === currentStep ? 'step' : undefined"
            >
              <span
                class="step-marker"
                aria-hidden="true"
                >{{ index < currentStep ? '✓' : index + 1 }}</span
              >
              <span>{{ step }}</span>
            </li>
          </ol>
        </div>
        <div class="auth-content"><slot /></div>
        <footer class="mobile-security-note">
          <i
            class="el-icon el-icon-lock"
            aria-hidden="true"
          />
          <span
            >{{ productTitle }}
            {{
              $t('authCenter:shell.yourPasswordAndVerificationCodeWillNotBeSharedWithTheApp')
            }}</span
          >
        </footer>
      </div>
    </section>
  </main>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue'
import { t } from '@/i18n/adapter'
import LanguageSelect from '@/components/LanguageSelect/index.vue'
import logo from '@/assets/logo/logo.png'
const props = defineProps({
  currentStep: { type: Number, default: 0 },
  steps: {
    type: Array as PropType<string[]>,
    default: () => [],
  },
  expiresIn: { type: Number, default: 0 },
  applicationName: { type: String, default: '' },
  applicationId: { type: String, default: '' },
  showProgress: { type: Boolean, default: true },
})

const displaySteps = computed(() =>
  props.steps.length
    ? props.steps
    : [t('authCenter:shared.verifyIdentity'), t('authCenter:shared.confirmPermissions')]
)

const productTitle = process.env.VUE_APP_TITLE
const remainingSeconds = ref(0)
const hasExpiry = ref(false)
let countdownTimer: number | undefined

const applicationInitial = computed(() => {
  const name = String(props.applicationName || props.applicationId || t('common:apply')).trim()
  return name.slice(0, 1).toUpperCase()
})

/** 将剩余秒数显示为分秒倒计时 */
function formatTime(seconds: number) {
  const value = Math.max(0, Number(seconds) || 0)
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`
}

/** 同步当前认证请求的剩余有效时间 */
function resetCountdown(value: number) {
  remainingSeconds.value = Math.max(0, Math.floor(Number(value) || 0))
  hasExpiry.value = remainingSeconds.value > 0
}

watch(() => props.expiresIn, resetCountdown, { immediate: true })

onMounted(() => {
  countdownTimer = window.setInterval(() => {
    if (remainingSeconds.value > 0) {
      remainingSeconds.value -= 1
    }
  }, 1000)
})

onBeforeUnmount(() => window.clearInterval(countdownTimer))
</script>

<style scoped>
.auth-center {
  display: grid;
  min-height: 100vh;
  min-height: 100dvh;
  color: var(--ui-text);
  padding: 32px;
  background: var(--ui-canvas);
  place-items: center;
}

.auth-shell {
  display: grid;
  grid-template-columns: minmax(300px, 36%) minmax(0, 1fr);
  width: min(1040px, 100%);
  min-height: 620px;
  overflow: hidden;
  border: 1px solid var(--ui-glass-edge);
  border-radius: calc(var(--ui-radius-panel) + 4px);
  box-shadow: var(--ui-glass-shadow);
}

.auth-shell.is-compact {
  min-height: 530px;
}

.trust-panel {
  margin: 0;
  border-radius: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 34px 30px 28px;
  color: var(--ui-text);
  gap: 40px;
  min-width: 0;
  line-height: 1.5;
  background-color: var(--ui-surface);
  border-inline-end: 1px solid var(--ui-divider);
}

.trust-panel,
.auth-main {
  background-image: var(--ui-glass-sheen);
  -webkit-backdrop-filter: var(--ui-glass-filter);
  backdrop-filter: var(--ui-glass-filter);
}

.brand-row,
.application-identity,
.trust-points li,
.request-status,
.mobile-security-note {
  display: flex;
  align-items: center;
}

.brand-row {
  gap: 11px;
}

.brand-mark {
  display: grid;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  padding: 5px;
  background: var(--ui-surface-raised);
  border-radius: 10px;
  place-items: center;
}

.brand-mark img {
  width: 100%;
  height: 100%;
}

.brand-row > div {
  min-width: 0;
  overflow-wrap: anywhere;
}

.brand-row :deep(.language-select) {
  margin-left: auto;
}

.brand-row strong,
.brand-row small {
  display: block;
}

.brand-row strong {
  color: var(--ui-text);
  font-size: 15px;
}

.brand-row small {
  margin-top: 3px;
  color: var(--ui-text-muted);
  font-size: 11px;
  letter-spacing: 0.08em;
}

.trust-copy {
  margin-top: clamp(36px, 5vw, 68px);
}

.trust-copy h1 {
  text-wrap: balance;
  margin: 0;
  color: var(--ui-text);
  font-size: clamp(24px, 2.2vw, 31px);
  letter-spacing: -0.025em;
  font-weight: 650;
  line-height: 1.35;
}

.trust-copy > p:last-child {
  margin: 16px 0 0;
  color: var(--ui-text);
  font-size: 13px;
  line-height: 1.75;
}

.application-card {
  margin-top: 30px;
  padding: 16px;
  background: var(--ui-surface-raised);
  border: 1px solid var(--ui-divider);
  border-radius: var(--ui-radius-panel);
}

.application-card > small {
  color: var(--ui-text-muted);
  font-size: 11px;
}

.application-identity {
  gap: 10px;
  margin-top: 10px;
}

.application-identity > span {
  display: grid;
  flex: 0 0 34px;
  width: 34px;
  height: 34px;
  color: var(--ui-accent);
  background: var(--ui-accent-soft);
  border-radius: 9px;
  font-weight: 700;
  place-items: center;
}

.application-identity > div {
  min-width: 0;
}

.application-identity strong,
.application-identity code {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.application-identity strong {
  color: var(--ui-text);
  font-size: 14px;
}

.application-identity code {
  margin-top: 3px;
  color: var(--ui-text-muted);
  font-size: 11px;
}

.trust-points {
  margin: 24px 0 0;
  padding: 0;
  list-style: none;
}

.trust-points li {
  gap: 8px;
  color: var(--ui-text);
  font-size: 12px;
  line-height: 1.5;
}

.trust-points li + li {
  margin-top: 10px;
}

.trust-points .el-icon {
  flex: 0 0 auto;
  color: var(--ui-accent);
}

.request-status {
  gap: 8px;
  color: var(--ui-text-muted);
  font-size: 11px;
}

.status-dot {
  width: 7px;
  height: 7px;
  background: var(--ui-success);
  border-radius: 50%;
}

.auth-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 32px 44px 24px;
  background-color: var(--ui-surface-raised);
}

.progress-wrap {
  padding-bottom: 24px;
  border-bottom: 1px solid var(--ui-divider);
}

.progress-wrap > span {
  display: block;
  margin-bottom: 17px;
  color: var(--ui-text-muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.auth-steps {
  display: flex;
  padding: 0;
  margin: 0;
  list-style: none;
}
.auth-steps li {
  position: relative;
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: var(--ui-text-muted);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
}
.auth-steps li:not(:last-child)::after {
  content: '';
  position: absolute;
  inset-inline-start: calc(50% + 16px);
  inset-block-start: 13px;
  width: calc(100% - 32px);
  height: 1px;
  background: var(--ui-control-border);
}
.auth-steps .step-marker {
  display: grid;
  width: 26px;
  height: 26px;
  place-items: center;
  border: 1px solid var(--ui-control-border);
  border-radius: 50%;
  background: var(--ui-surface-raised);
  font-size: 12px;
  font-weight: 600;
}
.auth-steps li[aria-current='step'] {
  color: var(--ui-text);
  font-weight: 600;
}
.auth-steps li[aria-current='step'] .step-marker {
  color: var(--ui-on-accent);
  background: var(--ui-accent);
  border-color: var(--ui-accent);
}
.auth-steps .is-complete .step-marker {
  color: var(--ui-accent);
  background: var(--ui-accent-soft);
  border-color: var(--ui-accent-border);
}
.auth-steps li.is-complete:not(:last-child)::after {
  background: var(--ui-accent);
}

.auth-content {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  padding: 28px 8px 16px;
}

.mobile-security-note {
  display: none;
  gap: 7px;
  padding-top: 16px;
  color: var(--ui-text-muted);
  font-size: 11px;
  border-top: 1px solid var(--ui-divider);
}

@media (max-width: 800px) {
  .auth-center {
    padding: 16px;
    place-items: start center;
  }

  .auth-shell,
  .auth-shell.is-compact {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }

  .trust-panel {
    display: block;
    padding: 20px 22px;
    border-inline-end: 0;
    border-bottom: 1px solid var(--ui-divider);
  }

  .trust-copy,
  .trust-points {
    display: none;
  }

  .application-card {
    margin-top: 18px;
    padding: 12px;
  }

  .request-status {
    margin-top: 14px;
  }

  .auth-main {
    padding: 24px 24px 18px;
  }

  .auth-content {
    padding: 24px 0 12px;
  }

  .mobile-security-note {
    display: flex;
  }
}

@media (max-width: 460px) {
  .auth-center {
    padding: 10px;
  }

  .auth-main {
    padding: 22px 18px 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .auth-center *,
  .auth-center *::before,
  .auth-center *::after {
    transition-duration: 0.01ms !important;
  }
}
</style>
