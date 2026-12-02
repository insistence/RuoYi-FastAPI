<template>
  <el-drawer
    v-model="showSettings"
    :withHeader="false"
    :aria-label="$t('layout:navbar.settings')"
    :lock-scroll="false"
    direction="rtl"
    size="min(300px, 100vw)"
  >
    <div class="setting-drawer-title">
      <h3 class="drawer-title">{{ $t('layout:settings.navigation') }}</h3>
    </div>
    <div
      class="layout-nav-options"
      role="group"
      :aria-label="$t('layout:settings.navigation')"
    >
      <el-tooltip
        :content="$t('layout:settings.sidebar')"
        :trigger="['hover', 'focus']"
        :trigger-keys="[]"
        placement="bottom"
      >
        <button
          type="button"
          :aria-label="$t('layout:settings.sidebar')"
          :aria-pressed="settingsStore.navType === 1"
          class="layout-nav-option left"
          @click="settingsStore.navType = 1"
        >
          <b></b><b></b>
        </button>
      </el-tooltip>

      <el-tooltip
        :content="$t('layout:settings.mixed')"
        :trigger="['hover', 'focus']"
        :trigger-keys="[]"
        placement="bottom"
      >
        <button
          type="button"
          :aria-label="$t('layout:settings.mixed')"
          :aria-pressed="settingsStore.navType === 2"
          class="layout-nav-option mix"
          @click="settingsStore.navType = 2"
        >
          <b></b><b></b>
        </button>
      </el-tooltip>
      <el-tooltip
        :content="$t('layout:settings.top')"
        :trigger="['hover', 'focus']"
        :trigger-keys="[]"
        placement="bottom"
      >
        <button
          type="button"
          :aria-label="$t('layout:settings.top')"
          :aria-pressed="settingsStore.navType === 3"
          class="layout-nav-option top"
          @click="settingsStore.navType = 3"
        >
          <b></b><b></b>
        </button>
      </el-tooltip>
    </div>
    <div class="setting-drawer-title">
      <h3
        id="sidebar-style-heading"
        class="drawer-title"
      >
        {{ $t('layout:settings.theme') }}
      </h3>
    </div>
    <div
      class="sidebar-style-options"
      role="group"
      aria-labelledby="sidebar-style-heading"
      :aria-describedby="
        settingsStore.isDark || settingsStore.navType === 3 ? 'sidebar-style-hint' : undefined
      "
    >
      <button
        type="button"
        class="sidebar-style-option"
        :aria-pressed="settingsStore.sideTheme === 'theme-dark'"
        @click="settingsStore.sideTheme = 'theme-dark'"
      >
        <span
          aria-hidden="true"
          class="sidebar-style-sample"
          v-bind="{ 'data-sidebar': 'dark' }"
        ></span>
        <span>{{ $t('layout:settings.dark') }}</span>
      </button>
      <button
        type="button"
        class="sidebar-style-option"
        :aria-pressed="settingsStore.sideTheme === 'theme-light'"
        @click="settingsStore.sideTheme = 'theme-light'"
      >
        <span
          aria-hidden="true"
          class="sidebar-style-sample"
          v-bind="{ 'data-sidebar': 'light' }"
        ></span>
        <span>{{ $t('layout:settings.light') }}</span>
      </button>
    </div>
    <p
      v-if="settingsStore.isDark || settingsStore.navType === 3"
      id="sidebar-style-hint"
      class="sidebar-style-note"
    >
      {{
        settingsStore.isDark
          ? $t('layout:settings.sidebarStyleDarkNote')
          : $t('layout:settings.sidebarStyleTopNote')
      }}
    </p>
    <div class="drawer-item">
      <span>{{ $t('layout:settings.color') }}</span>
      <span class="comp-style">
        <el-color-picker
          :model-value="settingsStore.theme"
          color-format="hex"
          :aria-label="$t('layout:settings.color')"
          :predefine="predefineColors"
          @change="themeChange"
        />
      </span>
    </div>
    <el-divider />

    <h3 class="drawer-title">{{ $t('layout:settings.layout') }}</h3>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.tabs') }}</span>
      <span class="comp-style">
        <el-switch
          :aria-label="$t('layout:settings.tabs')"
          :model-value="settingsStore.tagsView"
          @update:model-value="settingsStore.tagsView = $event === true"
          class="drawer-switch"
        />
      </span>
    </div>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.persistTabs') }}</span>
      <span class="comp-style">
        <el-switch
          :aria-label="$t('layout:settings.persistTabs')"
          :model-value="settingsStore.tagsViewPersist"
          @update:model-value="settingsStore.tagsViewPersist = $event === true"
          :disabled="!settingsStore.tagsView"
          @change="tagsViewPersistChange"
          class="drawer-switch"
        />
      </span>
    </div>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.tabIcons') }}</span>
      <span class="comp-style">
        <el-switch
          :aria-label="$t('layout:settings.tabIcons')"
          :model-value="settingsStore.tagsIcon"
          @update:model-value="settingsStore.tagsIcon = $event === true"
          :disabled="!settingsStore.tagsView"
          class="drawer-switch"
        />
      </span>
    </div>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.tabStyle') }}</span>
      <span class="comp-style">
        <el-radio-group
          :aria-label="$t('layout:settings.tabStyle')"
          :model-value="settingsStore.tagsViewStyle"
          @update:model-value="handleTagsStyle"
          :disabled="!settingsStore.tagsView"
          size="small"
        >
          <el-radio-button value="card">{{ $t('layout:settings.card') }}</el-radio-button>
          <el-radio-button value="chrome">{{ $t('layout:settings.chrome') }}</el-radio-button>
        </el-radio-group>
      </span>
    </div>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.fixedHeader') }}</span>
      <span class="comp-style">
        <el-switch
          :aria-label="$t('layout:settings.fixedHeader')"
          :model-value="settingsStore.fixedHeader"
          @update:model-value="settingsStore.fixedHeader = $event === true"
          class="drawer-switch"
        />
      </span>
    </div>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.logo') }}</span>
      <span class="comp-style">
        <el-switch
          :aria-label="$t('layout:settings.logo')"
          :model-value="settingsStore.sidebarLogo"
          @update:model-value="settingsStore.sidebarLogo = $event === true"
          class="drawer-switch"
        />
      </span>
    </div>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.dynamicTitle') }}</span>
      <span class="comp-style">
        <el-switch
          :aria-label="$t('layout:settings.dynamicTitle')"
          :model-value="settingsStore.dynamicTitle"
          @update:model-value="settingsStore.dynamicTitle = $event === true"
          class="drawer-switch"
        />
      </span>
    </div>

    <div class="drawer-item">
      <span>{{ $t('layout:settings.footer') }}</span>
      <span class="comp-style">
        <el-switch
          :aria-label="$t('layout:settings.footer')"
          :model-value="settingsStore.footerVisible"
          @update:model-value="settingsStore.footerVisible = $event === true"
          class="drawer-switch"
        />
      </span>
    </div>

    <el-divider />

    <el-button
      type="primary"
      plain
      icon="DocumentAdd"
      @click="saveSetting"
      >{{ $t('layout:settings.save') }}</el-button
    >
    <el-button
      plain
      icon="Refresh"
      @click="resetSetting"
      >{{ $t('layout:settings.reset') }}</el-button
    >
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
const tagsViewPersist = ref(settingsStore.tagsViewPersist)
const storeSettings = computed(() => settingsStore)
const predefineColors = ref([
  defaultSettings.theme,
  '#409EFF',
  '#ff4500',
  '#ff8c00',
  '#ffd700',
  '#90ee90',
  '#00ced1',
  '#1e90ff',
  '#c71585',
])

function tagsViewPersistChange(val: string | number | boolean) {
  if (typeof val !== 'boolean') return
  settingsStore.tagsViewPersist = val
  tagsViewPersist.value = val
}

function themeChange(val: string | null) {
  settingsStore.theme = val || defaultSettings.theme
}

function handleTagsStyle(value: unknown) {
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
  if (!tagsViewPersist.value) {
    cache.local.remove('tags-view-visited')
  }
  let layoutSetting = {
    navType: storeSettings.value.navType,
    tagsView: storeSettings.value.tagsView,
    tagsIcon: storeSettings.value.tagsIcon,
    tagsViewStyle: storeSettings.value.tagsViewStyle,
    tagsViewPersist: storeSettings.value.tagsViewPersist,
    fixedHeader: storeSettings.value.fixedHeader,
    sidebarLogo: storeSettings.value.sidebarLogo,
    dynamicTitle: storeSettings.value.dynamicTitle,
    footerVisible: storeSettings.value.footerVisible,
    sideTheme: storeSettings.value.sideTheme,
    theme: storeSettings.value.theme,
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

<style lang="scss" scoped>
.setting-drawer-title {
  margin-bottom: 12px;
  color: var(--el-text-color-primary, rgba(0, 0, 0, 0.85));
  line-height: 22px;
  font-weight: bold;

  .drawer-title {
    font-size: 14px;
  }
}

.drawer-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--el-text-color-regular, rgba(0, 0, 0, 0.65));
  min-height: 42px;
  padding: 12px 8px 12px 0;
  font-size: 14px;

  .comp-style {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  :deep(.el-switch) {
    height: 20px;
  }
}
</style>
