<template>
  <div class="lock-container">
    <!-- 时钟 -->
    <div class="lock-time">{{ currentTime }}</div>
    <div class="lock-date">{{ currentDate }}</div>

    <!-- 锁屏卡片 -->
    <div class="lock-card">
      <div class="avatar-wrap">
        <img
          :src="avatar || defaultAvatar"
          :alt="$t('auth:lock.avatar')"
          class="lock-avatar"
          @error="onAvatarError"
        />
        <div
          class="lock-icon"
          aria-hidden="true"
        >
          <svg-icon icon-class="lock" />
        </div>
      </div>
      <div class="lock-username">
        {{ nickName || name }}
        <LanguageSelect />
      </div>
      <div class="lock-hint">{{ $t('auth:lock.hint') }}</div>

      <div
        class="input-wrap"
        :class="{ shake: isShaking }"
      >
        <input
          ref="passwordInput"
          v-model="password"
          type="password"
          :aria-label="$t('auth:lock.password')"
          :aria-invalid="!!errorMsg || passwordRequired"
          :placeholder="$t('auth:lock.password')"
          class="lock-input"
          @keydown.enter.prevent="handleUnlock"
          autocomplete="current-password"
        />
        <button
          class="unlock-btn"
          :aria-label="$t('auth:lock.unlock')"
          @click="handleUnlock"
          :disabled="loading"
        >
          <span v-if="!loading">→</span>
          <span
            v-else
            class="loading-dot"
            >···</span
          >
        </button>
      </div>

      <div
        v-if="errorMsg || passwordRequired"
        class="error-msg"
      >
        {{ passwordRequired ? $t('auth:login.passwordRequired') : errorMsg }}
      </div>

      <div class="lock-footer">
        <a
          href="/login"
          @click.prevent="goLogin"
          >{{ $t('auth:lock.signIn') }}</a
        >
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import type { ElInput } from 'element-ui/types/input'
import { defineComponent } from 'vue'

import { formatBusinessTime, getBusinessTimezone } from '@/utils/time'
import { mapGetters } from 'vuex'
import { unlockScreen } from '@/api/login'
import defAva from '@/assets/images/profile.jpg'

export default defineComponent({
  name: 'LockScreen',
  data() {
    return {
      password: '',
      loading: false,
      errorMsg: '',
      isShaking: false,
      currentTime: '',
      currentDate: '',
      timer: undefined as number | undefined,
      defaultAvatar: defAva,
      passwordRequired: false,
    }
  },
  computed: {
    ...mapGetters(['avatar', 'nickName', 'name']),
  },
  mounted() {
    this.startClock()
    this.$nextTick(() => {
      this.$refs.passwordInput && (this.$refs.passwordInput as ElInput).focus()
    })
  },
  beforeDestroy() {
    clearInterval(this.timer)
  },
  methods: {
    onAvatarError(e: Event) {
      if (!(e.target instanceof HTMLImageElement)) return
      if (!e.target.src.endsWith(defAva)) e.target.src = defAva
    },
    startClock() {
      const update = () => {
        const now = new Date()
        this.currentTime = formatBusinessTime(now, 'HH:mm:ss') || ''
        this.currentDate = new Intl.DateTimeFormat(this.$locale.locale, {
          timeZone: getBusinessTimezone(),
          dateStyle: 'full',
        }).format(now)
      }
      update()
      this.timer = window.setInterval(update, 1000)
    },
    async handleUnlock() {
      if (this.loading) return
      this.passwordRequired = !this.password
      if (this.passwordRequired) {
        this.showError('')
        return
      }
      this.loading = true
      this.errorMsg = ''
      try {
        await unlockScreen(this.password)
        const lockPath = this.$store.getters.lockPath // 取锁屏前的路径
        await this.$store.dispatch('lock/unlockScreen')
        this.$router.replace(lockPath)
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        this.showError(msg)
        this.password = ''
        this.$refs.passwordInput && (this.$refs.passwordInput as ElInput).focus()
      } finally {
        this.loading = false
      }
    },
    showError(msg: string) {
      this.errorMsg = msg
      this.isShaking = true
      setTimeout(() => {
        this.isShaking = false
      }, 600)
    },
    goLogin() {
      this.$store.dispatch('lock/unlockScreen')
      this.$store.dispatch('LogOut').then(() => {
        this.$router.push('/login')
      })
    },
  },
})
</script>

<style scoped>
.lock-container {
  position: fixed;
  inset: 0;
  background: var(--sea-canvas);
  color: var(--sea-ink);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: auto;
  padding: 24px 16px;
}

.lock-time {
  position: relative;
  z-index: 1;
  font-size: clamp(42px, 6vw, 64px);
  font-weight: 550;
  color: var(--sea-ink);
  letter-spacing: 4px;
  margin-bottom: 8px;
  font-variant-numeric: tabular-nums;
}

.lock-date {
  position: relative;
  z-index: 1;
  font-size: 15px;
  color: var(--sea-muted);
  margin-bottom: 48px;
  letter-spacing: 2px;
}

.lock-card {
  position: relative;
  z-index: 1;
  background-color: var(--ui-surface-raised);
  background-image: var(--ui-glass-sheen, none);
  backdrop-filter: var(--ui-glass-filter);
  border: 1px solid var(--sea-edge);
  border-radius: 24px;
  padding: 32px;
  width: min(100%, 370px);
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: var(--sea-shadow);
}

.avatar-wrap {
  position: relative;
  margin-bottom: 16px;
}

.lock-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid var(--sea-edge);
  object-fit: cover;
  display: block;
}

.lock-icon {
  position: absolute;
  bottom: -4px;
  right: -4px;
  background: var(--ui-accent-soft);
  color: var(--ui-accent);
  border-radius: 50%;
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.lock-username {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--sea-ink);
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 6px;
  letter-spacing: 1px;
}

.lock-username :deep(.language-trigger) {
  font-size: 24px;
}

.lock-hint {
  color: var(--sea-muted);
  font-size: 13px;
  margin-bottom: 28px;
}

.input-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  background: var(--ui-control-bg);
  border: 1px solid var(--ui-control-border);
  border-radius: 50px;
  padding: 4px 4px 4px 20px;
  transition: border-color 0.3s;
}

.input-wrap:focus-within {
  border-color: var(--ui-accent);
  outline: 2px solid var(--ui-focus-ring);
}

.input-wrap.shake {
  animation: shake 0.5s ease;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-8px);
  }
  40% {
    transform: translateX(8px);
  }
  60% {
    transform: translateX(-6px);
  }
  80% {
    transform: translateX(6px);
  }
}

.lock-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: var(--ui-input-text);
  font-size: 15px;
  padding: 10px 0;
}

.lock-input::placeholder {
  color: var(--ui-placeholder);
}

.unlock-btn {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--ui-accent);
  border: none;
  color: var(--ui-on-accent);
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  transition:
    transform 0.2s,
    opacity 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.unlock-btn:hover:not(:disabled) {
  background: var(--ui-accent-hover);
}

.unlock-btn:focus-visible {
  outline: 2px solid var(--ui-focus-ring);
  outline-offset: 2px;
}
.unlock-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-dot {
  font-size: 13px;
  letter-spacing: 1px;
}

.error-msg {
  margin-top: 14px;
  color: var(--ui-danger);
  font-size: 13px;
  text-align: center;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.lock-footer {
  margin-top: 24px;
}

.lock-footer a {
  color: var(--sea-muted);
  font-size: 13px;
  text-decoration: none;
  transition: color 0.2s;
}

.lock-footer a:hover {
  color: var(--sea-ink);
}
</style>
