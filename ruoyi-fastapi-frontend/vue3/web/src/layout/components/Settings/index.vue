<template>
  <el-drawer
    v-model="showSettings"
    class="layout-settings-drawer"
    :title="$t('layout:navbar.settings')"
    :lock-scroll="false"
    direction="rtl"
    size="min(400px, 100vw)"
  >
    <div class="preferences-content">
      <section
        class="preferences-section"
        aria-labelledby="accent-heading"
      >
        <h3
          class="preferences-title"
          id="accent-heading"
        >
          {{ $t('layout:settings.color') }}
        </h3>
        <div
          class="accent-options"
          role="group"
          aria-labelledby="accent-heading"
        >
          <button
            v-for="preset in accentColors"
            :key="preset.value"
            type="button"
            class="accent-swatch"
            :style="{ '--swatch': preset.value }"
            :title="preset.value.toUpperCase()"
            :aria-pressed="settingsStore.theme.toLowerCase() === preset.value.toLowerCase()"
            @click="themeChange(preset.value)"
          >
            <span class="accent-swatch-name">{{ $t(preset.label) }}</span>
          </button>
        </div>
        <div class="accent-custom">
          <span>{{ $t('layout:settings.customColor') }}</span>
          <div class="accent-custom-control">
            <code>{{ settingsStore.theme.toUpperCase() }}</code>
            <el-color-picker
              :model-value="settingsStore.theme"
              color-format="hex"
              :aria-label="$t('layout:settings.customColor')"
              @change="themeChange"
            />
          </div>
        </div>
      </section>

      <section
        class="preferences-section"
        aria-labelledby="navigation-heading"
      >
        <h3
          class="preferences-title"
          id="navigation-heading"
        >
          {{ $t('layout:settings.navigation') }}
        </h3>
        <h4
          id="menu-layout-heading"
          class="preferences-subtitle"
        >
          {{ $t('layout:settings.menuLayout') }}
        </h4>
        <div
          class="layout-nav-options"
          role="group"
          aria-labelledby="menu-layout-heading"
        >
          <button
            v-for="mode in navigationModes"
            :key="mode.value"
            type="button"
            class="layout-choice"
            :aria-pressed="settingsStore.navType === mode.value"
            @click="settingsStore.navType = mode.value"
          >
            <span
              class="layout-nav-option"
              :class="mode.style"
              aria-hidden="true"
              ><b></b><b></b
            ></span>
            <span>{{ $t(mode.label) }}</span>
          </button>
        </div>
        <h4
          id="sidebar-style-heading"
          class="preferences-subtitle"
        >
          {{ $t('layout:settings.theme') }}
        </h4>
        <div
          class="sidebar-style-options"
          role="group"
          aria-labelledby="sidebar-style-heading"
          :aria-describedby="sidebarStyleHint ? 'sidebar-style-hint' : undefined"
        >
          <button
            v-for="style in sidebarStyles"
            :key="style.value"
            type="button"
            class="sidebar-style-option"
            :aria-pressed="settingsStore.sideTheme === style.value"
            @click="settingsStore.sideTheme = style.value"
          >
            <span
              aria-hidden="true"
              class="sidebar-style-sample"
              v-bind="{ 'data-sidebar': style.sample }"
            ></span>
            <span>{{ $t(style.label) }}</span>
          </button>
        </div>
        <p
          v-if="sidebarStyleHint"
          id="sidebar-style-hint"
          class="sidebar-style-note"
        >
          {{ $t(sidebarStyleHint) }}
        </p>
      </section>

      <section
        class="preferences-section"
        aria-labelledby="layout-heading"
      >
        <h3
          class="preferences-title"
          id="layout-heading"
        >
          {{ $t('layout:settings.layout') }}
        </h3>
        <div class="preferences-rows">
          <div
            v-for="setting in layoutRows"
            :key="setting.key"
            class="layout-setting-row"
          >
            <span>{{ $t(setting.label) }}</span>
            <el-radio-group
              v-if="setting.key === 'tagsViewStyle'"
              :model-value="settingsStore.tagsViewStyle"
              @update:model-value="setTagStyle"
              :aria-label="$t(setting.label)"
              :disabled="!settingsStore.tagsView"
            >
              <el-radio-button value="card">{{ $t('layout:settings.card') }}</el-radio-button>
              <el-radio-button value="chrome">{{ $t('layout:settings.chrome') }}</el-radio-button>
            </el-radio-group>
            <el-switch
              v-else
              :model-value="settingsStore[setting.key]"
              @update:model-value="settingsStore[setting.key] = $event === true"
              :aria-label="$t(setting.label)"
              :disabled="
                (setting.key === 'tagsViewPersist' || setting.key === 'tagsIcon') &&
                !settingsStore.tagsView
              "
            />
          </div>
        </div>
      </section>
    </div>

    <template #footer>
      <div class="preferences-actions">
        <el-button
          icon="Refresh"
          @click="resetSetting"
          >{{ $t('layout:settings.reset') }}</el-button
        >
        <el-button
          type="primary"
          icon="DocumentAdd"
          @click="saveSetting"
          >{{ $t('layout:settings.save') }}</el-button
        >
      </div>
    </template>
  </el-drawer>
</template>

<script lang="ts" setup>
import cache from '@/plugins/cache'
import modal from '@/plugins/modal'
import defaultSettings from '@/settings'
import '@/assets/styles/layout-previews.css'
import { t } from '@/i18n/adapter'
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'

const appStore = useAppStore()
const settingsStore = useSettingsStore()
const permissionStore = usePermissionStore()
const showSettings = ref(false)
const accentColors = [
  { value: defaultSettings.theme, label: 'layout:settings.palette.clearSky' },
  { value: '#087F8C', label: 'layout:settings.palette.peacockTeal' },
  { value: '#23804C', label: 'layout:settings.palette.pineGreen' },
  { value: '#8652C7', label: 'layout:settings.palette.irisViolet' },
  { value: '#BB4D76', label: 'layout:settings.palette.begoniaRose' },
  { value: '#B56618', label: 'layout:settings.palette.goldenAmber' },
]
const navigationModes = [
  { value: 1, style: 'left', label: 'layout:settings.sidebar' },
  { value: 2, style: 'mix', label: 'layout:settings.mixed' },
  { value: 3, style: 'top', label: 'layout:settings.top' },
] as const
const sidebarStyles = [
  { value: 'theme-dark', sample: 'dark', label: 'layout:settings.dark' },
  { value: 'theme-light', sample: 'light', label: 'layout:settings.light' },
] as const
const sidebarStyleHint = computed(() => {
  if (settingsStore.isDark) return 'layout:settings.sidebarStyleDarkNote'
  if (settingsStore.navType === 3) return 'layout:settings.sidebarStyleTopNote'
  return ''
})
const layoutRows = [
  { key: 'tagsView', label: 'layout:settings.tabs' },
  { key: 'tagsViewPersist', label: 'layout:settings.persistTabs' },
  { key: 'tagsIcon', label: 'layout:settings.tabIcons' },
  { key: 'tagsViewStyle', label: 'layout:settings.tabStyle' },
  { key: 'fixedHeader', label: 'layout:settings.fixedHeader' },
  { key: 'sidebarLogo', label: 'layout:settings.logo' },
  { key: 'dynamicTitle', label: 'layout:settings.dynamicTitle' },
  { key: 'footerVisible', label: 'layout:settings.footer' },
] as const

function themeChange(color: string | null) {
  settingsStore.theme = color || defaultSettings.theme
}

function setTagStyle(value: unknown) {
  if (value === 'card' || value === 'chrome') settingsStore.tagsViewStyle = value
}

/** 菜单导航设置 */
watch(
  () => settingsStore.navType,
  (val) => {
    if (val === 1) {
      appStore.sidebar.opened = appStore.device !== 'mobile'
      appStore.toggleSideBarHide(false)
    }
    if (val === 2) {
      appStore.sidebar.opened = appStore.device !== 'mobile'
    }
    if (val === 3) {
      appStore.sidebar.opened = false
      appStore.toggleSideBarHide(true)
    }
    if ([1, 3].includes(val)) {
      permissionStore.setSidebarRouters(permissionStore.defaultRoutes)
    }
  },
  { immediate: true }
)

function saveSetting() {
  modal.loading(t('layout:settings.saving'))
  if (!settingsStore.tagsViewPersist) {
    cache.local.remove('tags-view-visited')
  }
  const layoutSetting = {
    navType: settingsStore.navType,
    tagsView: settingsStore.tagsView,
    tagsIcon: settingsStore.tagsIcon,
    tagsViewStyle: settingsStore.tagsViewStyle,
    tagsViewPersist: settingsStore.tagsViewPersist,
    fixedHeader: settingsStore.fixedHeader,
    sidebarLogo: settingsStore.sidebarLogo,
    dynamicTitle: settingsStore.dynamicTitle,
    footerVisible: settingsStore.footerVisible,
    sideTheme: settingsStore.sideTheme,
    theme: settingsStore.theme,
  }
  localStorage.setItem('layout-setting', JSON.stringify(layoutSetting))
  setTimeout(() => modal.closeLoading(), 1000)
}

function resetSetting() {
  cache.local.remove('tags-view-visited')
  modal.loading(t('layout:settings.resetting'))
  localStorage.removeItem('layout-setting')
  setTimeout(() => window.location.reload(), 1000)
}

function openSetting() {
  showSettings.value = true
}

defineExpose({
  openSetting,
})
</script>

<style>
.layout-settings-drawer .el-drawer__header {
  flex: none;
  min-height: 64px;
  margin: 0;
  padding: 14px 24px;
  border-bottom: 1px solid var(--ui-divider);
}
.layout-settings-drawer .el-drawer__title {
  color: var(--ui-text);
  font-size: 18px;
  font-weight: 650;
}
.layout-settings-drawer .el-drawer__body {
  min-height: 0;
  padding: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.layout-settings-drawer .el-drawer__footer {
  flex: none;
  border-top: 1px solid var(--ui-divider);
  padding: 14px 24px max(14px, env(safe-area-inset-bottom));
}
.layout-settings-drawer .accent-custom-control {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--ui-text-muted);
}
</style>
