<template>
  <main class="account-entry">
    <div class="account-wordmark">
      <img
        :src="logo"
        alt=""
      />
      {{ settings.title }}
    </div>
    <div
      class="account-scene"
      aria-hidden="true"
    />
    <section
      class="account-panel"
      aria-labelledby="account-heading"
    >
      <div class="account-language">
        <LanguageSelect>
          <template #icon><GlobalOutlined aria-hidden="true" /></template>
        </LanguageSelect>
        <button
          type="button"
          class="theme-switch"
          :aria-label="themeLabel"
          :title="themeLabel"
          @click="settingsStore.toggleTheme($event)"
        >
          <svg-icon :icon-class="settingsStore.isDark ? 'navbar-sun' : 'navbar-moon'" />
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
import { GlobalOutlined } from '@ant-design/icons-vue'
import LanguageSelect from '@/components/LanguageSelect/index.vue'
import { t } from '@/i18n/adapter'
import settings from '@/settings'
import useSettingsStore from '@/store/modules/settings'
import logo from '@/assets/logo/logo.png'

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
  min-height: 100vh;
  min-height: 100svh;
}
.account-wordmark {
  position: absolute;
  z-index: 1;
  display: flex;
  align-items: center;
  max-width: calc(100% - 128px);
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.account-wordmark img {
  flex: none;
  object-fit: contain;
}
.account-heading p {
  margin: 8px 0 0;
  color: var(--sea-muted);
}
.account-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}
.account-language {
  position: absolute;
  display: flex;
  align-items: center;
}
.account-language :deep(.language-trigger),
.account-language .theme-switch {
  display: inline-grid;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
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
.account-heading h1 {
  margin: 0;
  color: var(--sea-ink);
  letter-spacing: -0.025em;
}
.account-content :deep(.el-alert) {
  margin-bottom: 20px;
}
.account-content :deep(.el-input) {
  --el-input-bg-color: var(--ui-control-bg);
  --el-input-border-color: var(--ui-control-border);
  --el-input-hover-border-color: var(--ui-accent-hover);
  --el-input-focus-border-color: var(--ui-accent);
  --el-input-text-color: var(--ui-input-text);
}
.account-content :deep(.el-input__inner::placeholder) {
  color: var(--ui-placeholder);
}
.account-content :deep(.el-form-item__error) {
  position: static;
  width: 100%;
}
.account-content :deep(.account-options) {
  display: flex;
  align-items: center;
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
  margin-top: auto;
  max-width: 100%;
  overflow-wrap: anywhere;
  line-height: 1.5;
  color: var(--sea-muted);
  text-align: center;
}
.account-entry {
  --login-field-height: calc(var(--ui-control-height) + clamp(10px, 3.65svh - 17px, 20px));
  --login-field-inset: clamp(14px, 1.76svh, 18px);
  --login-control-border: color-mix(in srgb, var(--ui-control-border) 68%, var(--ui-solid));
  --login-sheet-inset: clamp(20px, 2.4vw, 38px);
  --login-sheet-fill: color-mix(in srgb, var(--ui-surface) 55%, transparent);
  --login-sheet-filter: blur(7px) saturate(1.12);
  --login-field-fill: color-mix(in srgb, var(--ui-control-bg) 62%, transparent);
  --login-field-sheen: linear-gradient(
    155deg,
    color-mix(in srgb, var(--ui-glass-edge) 40%, transparent),
    transparent 55%
  );
  --login-field-shadow: inset 0 1px 1px var(--ui-glass-edge);
  --login-submit-sheen: linear-gradient(
    170deg,
    color-mix(in srgb, var(--ui-solid-light) 20%, transparent),
    transparent 52%
  );
  --login-submit-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--ui-solid-light) 55%, transparent),
    0 3px 10px color-mix(in srgb, var(--ui-accent) 20%, transparent);
  font-family: 'Inter', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  --login-font-size: calc(var(--ui-control-font-size) + 2px);
  grid-template-columns: minmax(0, 9fr) minmax(0, 7fr);
  background: linear-gradient(
    100deg,
    color-mix(in srgb, var(--ui-control-border) 10%, var(--ui-solid)) 48%,
    color-mix(in srgb, var(--ui-table-head) 55%, var(--ui-solid)) 70%
  );
  color: var(--ui-text);
}
.account-entry .account-wordmark {
  inset: 22px auto auto clamp(24px, 3.125vw, 48px);
  gap: 8px;
  color: var(--ui-text);
  font-size: clamp(20px, 2.54svh, 26px);
  font-weight: 650;
  letter-spacing: -0.025em;
}
.account-entry .account-wordmark img {
  width: clamp(36px, 4.5svh, 46px);
  height: clamp(36px, 4.5svh, 46px);
}
.account-entry .account-panel {
  isolation: isolate;
  background: radial-gradient(
    ellipse 91% 94% at 106% 29%,
    var(--ui-canvas-shade),
    transparent 100%
  );
  padding: clamp(80px, 19.5svh, 200px) clamp(28px, 3.5vw, 56px)
    max(16px, env(safe-area-inset-bottom));
  padding-inline-start: clamp(42px, 4.4vw, 70px);
}
.account-entry .account-panel::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  content: '';
  pointer-events: none;
  background: url('@/assets/images/login-glass-caustic.webp') right 64% / min(108%, 142svh) auto
    no-repeat;
  mask-image: linear-gradient(to right, transparent, #000 22%);
  opacity: 0.76;
}
html.dark .account-entry .account-panel::before {
  filter: grayscale(1) brightness(1.12);
  opacity: 0.64;
}
@media (prefers-reduced-transparency: reduce), (forced-colors: active) {
  .account-entry .account-panel {
    background: none;
  }
  .account-entry .account-panel::before {
    display: none;
  }
}
.account-entry .account-language {
  inset: 22px clamp(24px, 3.125vw, 48px) auto auto;
  gap: 10px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
}
.account-entry .theme-switch,
.account-entry :deep(.language-trigger) {
  width: 44px;
  height: 44px;
  color: var(--ui-text);
  font-size: 22px;
}
.account-entry .account-content {
  position: relative;
  z-index: 0;
  width: min(100%, clamp(356px, 46svh, 470px));
  margin-bottom: calc(var(--login-sheet-inset) + 20px);
}
/* Draw the glass outside the form so its fields retain their alignment. */
.account-entry .account-content::before {
  position: absolute;
  z-index: -1;
  inset: calc(0px - var(--login-sheet-inset));
  content: '';
  pointer-events: none;
  border: 1px solid var(--ui-glass-edge);
  border-block-start-color: color-mix(in srgb, var(--ui-glass-edge) 72%, var(--ui-solid-light));
  border-radius: clamp(18px, 1.7vw, 26px);
  background: var(--ui-glass-sheen) var(--login-sheet-fill);
  box-shadow:
    inset 1px 1px 1px var(--ui-glass-edge),
    inset -1px -1px 1px color-mix(in srgb, var(--ui-control-border) 38%, transparent),
    var(--ui-overlay-shadow);
  -webkit-backdrop-filter: var(--login-sheet-filter);
  backdrop-filter: var(--login-sheet-filter);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .account-entry .account-content::before {
    background-color: var(--ui-solid);
  }
}
@media (prefers-reduced-transparency: reduce) {
  .account-entry {
    --login-sheet-fill: var(--ui-solid);
    --login-sheet-filter: none;
    --login-field-fill: var(--ui-control-bg);
    --login-field-sheen: none;
    --login-submit-sheen: none;
  }
}
.account-entry .account-heading {
  margin-bottom: clamp(20px, 3.9svh, 40px);
}
.account-entry .account-heading h1 {
  font-size: clamp(36px, 5.08svh, 52px);
  line-height: 1.18;
  font-weight: 700;
}
.account-entry .account-heading p {
  margin-top: 8px;
  font-size: clamp(17px, 2.15svh, 22px);
  line-height: 1.5;
}
.account-entry :deep(.el-form-item) {
  margin-bottom: 0;
}
.account-entry :deep(.el-form-item__content) {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}
.account-entry :deep(.account-help-reserve),
.account-entry :deep(.el-form-item__error) {
  grid-area: 2 / 1;
  padding: 2px 0 0;
  font-size: calc(var(--ui-control-font-size) - 1px);
  line-height: 1.4;
  overflow-wrap: anywhere;
}
.account-entry :deep(.account-help-reserve) {
  /* Measure the localized message before validation so controls stay in place. */
  display: grid;
  min-height: 24px;
  visibility: hidden;
}
.account-entry :deep(.account-help-reserve > span) {
  grid-area: 1 / 1;
}
.account-entry :deep(.el-form-item__label) {
  display: block;
  width: auto;
  height: auto;
  margin: 0;
  padding: 0 0 8px;
  color: var(--ui-text);
  font-size: var(--login-font-size);
  line-height: 24px;
  font-weight: 600;
}
.account-entry :deep(.el-input) {
  --el-input-bg-color: var(--login-field-fill);
  --el-input-border-color: var(--login-control-border);
}
.account-entry :deep(.el-input:not(:focus-within)::after) {
  /* Element Plus draws the state-dependent input border with its own box-shadow. */
  position: absolute;
  inset: 0;
  content: '';
  border-radius: 8px;
  box-shadow: var(--login-field-shadow);
  pointer-events: none;
}
.account-entry :deep(.el-input__wrapper) {
  background-image: var(--login-field-sheen);
  min-height: var(--login-field-height);
  padding-inline: var(--login-field-inset) 8px;
  border-radius: 8px;
}
.account-entry :deep(.el-input__inner) {
  font-size: var(--login-font-size);
}
.account-entry :deep(.el-input__prefix-inner) {
  color: var(--ui-text);
  font-size: 20px;
}
.account-entry :deep(.el-input__prefix-inner > :last-child) {
  margin-inline-end: var(--login-field-inset);
}
.account-entry :deep(.password-visibility) {
  display: inline-grid;
  place-items: center;
  margin: 0;
  padding: 0;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 6px;
  color: var(--ui-text);
  background: transparent;
  font-size: 20px;
  cursor: pointer;
}
.account-entry :deep(.password-visibility:enabled:hover) {
  background: var(--ui-control-hover);
}
.account-entry :deep(.captcha) {
  grid-template-columns: minmax(0, 1fr) minmax(88px, 33%);
  gap: 16px;
}
.account-entry :deep(.captcha-refresh) {
  background-color: var(--login-field-fill);
  background-image: var(--login-field-sheen);
  box-shadow: var(--login-field-shadow);
  height: var(--login-field-height);
  border-radius: 8px;
  border-color: var(--login-control-border);
}
.account-entry :deep(.captcha-refresh:has(img)) {
  /* The verification service renders the challenge on this matte. */
  display: block;
  background: #eaeaea;
}
.account-entry :deep(.captcha-refresh img) {
  display: block;
}
.account-entry :deep(.password-visibility:disabled),
.account-entry :deep(.captcha-refresh:disabled) {
  cursor: not-allowed;
  opacity: 0.55;
}
.account-entry :deep(.captcha-refresh:enabled:hover) {
  border-color: var(--ui-accent-hover);
}
.account-entry :deep(.account-options) {
  margin: 0 0 clamp(16px, 3.65svh - 9px, 28px);
}
.account-entry :deep(.el-checkbox) {
  display: inline-flex;
  align-items: center;
  height: 24px;
}
.account-entry :deep(.el-checkbox__inner) {
  width: var(--login-font-size);
  height: var(--login-font-size);
}
.account-entry :deep(.el-checkbox__label) {
  padding-inline-start: 8px;
  line-height: 24px;
  color: var(--ui-text);
  font-size: var(--login-font-size);
}
.account-entry :deep(.submit-account) {
  height: calc(var(--login-field-height) + 2px);
  border-radius: 8px;
  font-size: calc(var(--login-font-size) + 4px);
  font-weight: 600;
  letter-spacing: normal;
}
.account-entry :deep(.submit-account:not(.is-disabled)) {
  background-image: var(--login-submit-sheen);
  box-shadow: var(--login-submit-shadow);
}
.account-entry :deep(.return-link) {
  margin-top: clamp(16px, 2.34svh, 24px);
  font-size: var(--login-font-size);
}
.account-entry .account-panel footer {
  font-size: 14px;
}
@media (min-width: 1024px) {
  .register-entry .account-panel {
    padding-block-start: clamp(104px, 14svh, 144px);
  }
  .account-scene {
    --login-art: url('@/assets/images/login-glass-light.webp');
    position: relative;
    container-type: size;
    mask-image: linear-gradient(to right, #000 92%, transparent);
  }
  .account-scene::before {
    position: absolute;
    inset: 0;
    content: '';
    background: var(--login-art) center / cover no-repeat;
  }
  html.dark .account-scene {
    --login-art: url('@/assets/images/login-glass-dark.webp');
  }
  @container (min-aspect-ratio: 1152 / 1366) {
    .account-scene::before {
      /* Keep the sculpture at its native ratio and extend only the outer scenery. */
      background: none;
      border-image: var(--login-art) 0 8% fill / 0 calc((100cqw - 84cqh * 1152 / 1366) / 2) stretch;
    }
  }
}
@media (min-width: 1024px) and (max-height: 800px) {
  .register-entry {
    --login-sheet-inset: 24px;
  }
  .account-entry .account-panel {
    padding-block-start: calc(72px + var(--login-sheet-inset));
  }
  .register-entry .account-heading {
    margin-bottom: 16px;
  }
  .register-entry .account-content {
    margin-bottom: calc(var(--login-sheet-inset) + 16px);
  }
  .register-entry :deep(.return-link) {
    margin-top: 14px;
  }
}
@media (max-width: 1023px) {
  .account-entry {
    --login-sheet-inset: clamp(16px, 5.2vw, 24px);
    grid-template-columns: minmax(0, 1fr);
  }
  .account-scene {
    display: none;
  }
  .account-entry .account-panel {
    padding: 100px clamp(30px, 9.2vw, 46px) max(16px, env(safe-area-inset-bottom));
  }
  .account-entry .account-content {
    width: min(100%, 470px);
  }
  .account-entry .account-wordmark {
    inset: 19px auto auto 19px;
    max-width: calc(100% - 140px);
    font-size: 20px;
    gap: 4px;
  }
  .account-entry .account-wordmark img {
    width: 38px;
    height: 38px;
  }
  .account-entry .account-language {
    inset: 16px 14px auto auto;
    gap: 2px;
  }
  .account-entry .account-panel footer {
    font-size: 12px;
  }
}
</style>
