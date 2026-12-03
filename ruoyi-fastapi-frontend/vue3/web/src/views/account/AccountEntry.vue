<template>
  <main class="account-entry">
    <div class="account-wordmark">
      <img
        :src="logo"
        alt=""
      />
      {{ settings.title }}
    </div>
    <aside
      class="account-brand"
      :aria-label="$t('auth:workspace.title')"
    >
      <div class="account-intro">
        <img
          class="account-art"
          :src="artwork"
          alt=""
          width="256"
          height="256"
        />
        <h2>{{ $t('auth:workspace.title') }}</h2>
        <p>{{ $t('auth:workspace.description') }}</p>
      </div>
    </aside>
    <section
      class="account-panel"
      aria-labelledby="account-heading"
    >
      <div class="account-language">
        <LanguageSelect />
        <button
          type="button"
          class="theme-switch"
          :aria-label="themeLabel"
          :title="themeLabel"
          @click="settingsStore.toggleTheme($event)"
        >
          <el-icon><Sunny v-if="settingsStore.isDark" /><Moon v-else /></el-icon>
        </button>
      </div>
      <div class="account-content">
        <header class="account-heading">
          <h1 id="account-heading">{{ heading }}</h1>
          <p>{{ description }}</p>
        </header>
        <slot />
      </div>
      <footer v-if="settings.footerContent">{{ settings.footerContent }}</footer>
    </section>
  </main>
</template>

<script setup lang="ts">
import { Moon, Sunny } from '@element-plus/icons-vue'
import LanguageSelect from '@/components/LanguageSelect/index.vue'
import { t } from '@/i18n/adapter'
import settings from '@/settings'
import useSettingsStore from '@/store/modules/settings'
import logo from '@/assets/logo/logo.png'
import artwork from '@/assets/images/vben-authentication.svg'

defineProps<{ heading: string; description: string }>()
const settingsStore = useSettingsStore()
const themeLabel = computed(() =>
  settingsStore.isDark ? t('auth:theme.switchToLight') : t('auth:theme.switchToDark')
)
</script>

<style scoped>
.account-entry {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  min-height: 100vh;
  min-height: 100svh;
  color: var(--sea-ink);
  background: var(--sea-canvas);
}
.account-wordmark {
  position: absolute;
  z-index: 1;
  inset-block-start: 16px;
  inset-inline-start: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 128px);
  color: var(--sea-ink);
  font-size: 20px;
  line-height: 1.25;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.account-wordmark img {
  flex: none;
  width: 42px;
  height: 42px;
  object-fit: contain;
}
.account-brand {
  position: relative;
  isolation: isolate;
  display: grid;
  place-items: center;
  margin: 0;
  padding: 64px 0;
}
.account-brand::before {
  position: absolute;
  z-index: -1;
  inset-inline-end: -46%;
  inset-block-start: 57%;
  width: min(100%, 810px);
  aspect-ratio: 2172 / 523;
  content: '';
  pointer-events: none;
  background: url('@/assets/images/sea-glass-wave.webp') center bottom / contain no-repeat;
  mask-image: linear-gradient(to bottom, black 45%, transparent 100%);
  filter: var(--ui-glass-wave-filter, grayscale(1));
  opacity: calc(var(--ui-glass-wave-opacity) * 0.45);
}
.account-intro {
  width: calc(100% - 80px);
  margin-inline-end: 80px;
  text-align: center;
}
.account-art {
  display: block;
  width: 40%;
  height: 256px;
  margin: 0 auto;
  object-fit: contain;
}
.account-intro h2 {
  margin: 24px 0 0;
  color: var(--sea-ink);
  font-size: 24px;
  font-weight: 500;
  line-height: 1.4;
}
.account-intro p,
.account-heading p {
  margin: 8px 0 0;
  color: var(--sea-muted);
  font-size: 14px;
  line-height: 1.6;
}
.account-panel {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 88px clamp(12px, calc(9vw - 80px), 24px) 64px;
}
.account-language {
  position: absolute;
  inset-block-start: 26px;
  inset-inline-end: 26px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--sea-edge);
  border-radius: 24px;
  box-shadow: var(--sea-shadow);
  background-color: var(--ui-chrome);
  background-image: var(--ui-glass-sheen, none);
  backdrop-filter: var(--ui-glass-filter);
}
.account-language :deep(.language-trigger),
.account-language .theme-switch {
  display: inline-grid;
  place-items: center;
  width: var(--ui-control-height);
  height: var(--ui-control-height);
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: var(--sea-muted);
  background: transparent;
  font-size: calc(var(--ui-control-font-size) + 1px);
  cursor: pointer;
}
.account-language :deep(.language-trigger:hover),
.account-language .theme-switch:hover {
  background: var(--ui-control-hover);
  color: var(--ui-accent);
}
.account-entry :deep(:is(button, a):focus-visible) {
  outline: 2px solid var(--ui-focus-ring);
  outline-offset: 2px;
}
.account-content {
  width: min(100%, 514px);
  box-sizing: border-box;
  padding: 36px clamp(18px, calc(4vw - 24px), 32px);
  border: 1px solid var(--ui-glass-edge);
  border-radius: 24px;
  background-color: var(--ui-surface-raised);
  background-image: var(--ui-glass-sheen, none);
  box-shadow: var(--ui-glass-shadow);
  backdrop-filter: var(--ui-glass-filter);
}
.account-heading {
  margin-bottom: 28px;
}
.account-heading h1 {
  margin: 0;
  color: var(--sea-ink);
  font-size: clamp(28px, 2.5vw, 36px);
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.025em;
}
.account-content :deep(.el-form-item),
.account-content :deep(.el-alert) {
  margin-bottom: 20px;
}
.account-content :deep(.el-form-item__label) {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.account-content :deep(.el-input) {
  --el-input-bg-color: var(--ui-control-bg);
  --el-input-border-color: var(--ui-control-border);
  --el-input-hover-border-color: var(--ui-accent-hover);
  --el-input-focus-border-color: var(--ui-accent);
  --el-input-text-color: var(--ui-input-text);
}
.account-content :deep(.el-input__wrapper.is-focus) {
  outline: 2px solid var(--ui-focus-ring);
}
.account-content :deep(.el-input__wrapper) {
  min-height: calc(var(--ui-control-height) + 8px);
  padding-inline: 12px;
  font-size: var(--ui-control-font-size);
}
.account-content :deep(.el-input__inner::placeholder) {
  color: var(--ui-placeholder);
}
.account-content :deep(.el-form-item__error) {
  position: static;
  width: 100%;
  font-size: calc(var(--ui-control-font-size) - 1px);
  line-height: 1.4;
}
.account-content :deep(.account-options) {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}
.account-content :deep(.el-checkbox) {
  --el-checkbox-bg-color: var(--ui-control-bg);
  --el-checkbox-input-border: 1px solid var(--ui-control-border);
  --el-checkbox-input-border-color-hover: var(--ui-accent-hover);
  --el-checkbox-checked-input-border-color: var(--ui-accent);
  --el-checkbox-checked-bg-color: var(--ui-accent);
  --el-checkbox-checked-icon-color: var(--ui-on-accent);
  --el-checkbox-checked-text-color: var(--sea-ink);
  height: calc(var(--ui-control-height) / 2 + 8px);
  font-weight: 400;
}
.account-content :deep(.account-link) {
  color: var(--ui-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.account-content :deep(.account-link:hover) {
  color: var(--ui-accent-hover);
}
.account-content :deep(.el-alert--info) {
  --el-alert-bg-color: var(--ui-accent-soft);
  --el-alert-text-color: var(--sea-ink);
}
.account-content :deep(.submit-account) {
  --el-button-bg-color: var(--ui-accent);
  --el-button-border-color: var(--ui-accent);
  --el-button-text-color: var(--ui-on-accent);
  --el-button-hover-bg-color: var(--ui-accent-hover);
  --el-button-hover-border-color: var(--ui-accent-hover);
  --el-button-hover-text-color: var(--ui-on-accent);
  --el-button-active-bg-color: var(--ui-accent);
  --el-button-active-border-color: var(--ui-accent);
  --el-button-active-text-color: var(--ui-on-accent);
  width: 100%;
  min-height: calc(var(--ui-control-height) + 8px);
  font-size: var(--ui-control-font-size);
}
.account-content :deep(.return-link) {
  margin: 20px 0 0;
  color: var(--sea-muted);
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
}
.account-panel footer {
  position: absolute;
  inset-inline: 16px;
  inset-block-end: max(26px, env(safe-area-inset-bottom));
  color: var(--sea-muted);
  font-size: 12px;
  text-align: center;
}
@media (max-width: 1023px) {
  .account-entry {
    grid-template-columns: minmax(0, 1fr);
  }
  .account-brand {
    display: none;
  }
  .account-panel {
    padding: 88px 16px 64px;
  }
  .account-language {
    inset-block-start: 16px;
    inset-inline-end: 16px;
  }
  .account-panel footer {
    inset-block-end: max(12px, env(safe-area-inset-bottom));
  }
}
@media (max-width: 440px) {
  .account-panel {
    padding-inline: 12px;
  }
  .account-content {
    padding: 26px 15px;
    border-radius: 20px;
  }
  .account-wordmark {
    font-size: 17px;
  }
  .account-wordmark img {
    width: 32px;
    height: 32px;
  }
}
</style>
