<template>
  <el-drawer
    size="min(400px, 100vw)"
    :title="$t('layout:navbar.settings')"
    custom-class="layout-settings-drawer"
    :visible.sync="showSettings"
    :append-to-body="true"
    :lock-scroll="false"
  >
    <div class="preferences-content">
      <section
        class="preferences-section"
        aria-labelledby="accent-heading"
      >
        <h3
          id="accent-heading"
          class="preferences-title"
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
            :aria-pressed="theme.toLowerCase() === preset.value.toLowerCase() ? 'true' : 'false'"
            @click="themeChange(preset.value)"
          >
            <span class="accent-swatch-name">{{ $t(preset.label) }}</span>
          </button>
        </div>
        <div class="accent-custom">
          <span>{{ $t('layout:settings.customColor') }}</span>
          <span class="accent-custom-control">
            <code>{{ theme.toUpperCase() }}</code>
            <theme-picker
              :value="theme"
              :aria-label="$t('layout:settings.customColor')"
              @change="themeChange"
            />
          </span>
        </div>
      </section>
      <section
        class="preferences-section"
        aria-labelledby="navigation-heading"
      >
        <h3
          id="navigation-heading"
          class="preferences-title"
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
            :aria-pressed="navType === mode.value ? 'true' : 'false'"
            @click="handleNavType(mode.value)"
          >
            <span
              :class="['layout-nav-option', mode.style]"
              aria-hidden="true"
              ><b></b><b></b
            ></span>
            <span>{{ mode.label }}</span>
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
          :aria-describedby="isDark || navType === 3 ? 'sidebar-style-hint' : undefined"
        >
          <button
            v-for="option in sidebarStyles"
            :key="option.value"
            type="button"
            class="sidebar-style-option"
            :aria-pressed="sideTheme === option.value ? 'true' : 'false'"
            @click="handleTheme(option.value)"
          >
            <span
              aria-hidden="true"
              class="sidebar-style-sample"
              :data-sidebar="option.style"
            ></span>
            <span>{{ option.label }}</span>
          </button>
        </div>
        <p
          v-if="isDark || navType === 3"
          id="sidebar-style-hint"
          class="sidebar-style-note"
        >
          {{
            isDark
              ? $t('layout:settings.sidebarStyleDarkNote')
              : $t('layout:settings.sidebarStyleTopNote')
          }}
        </p>
      </section>
      <section
        class="preferences-section"
        aria-labelledby="layout-heading"
      >
        <h3
          id="layout-heading"
          class="preferences-title"
        >
          {{ $t('layout:settings.layout') }}
        </h3>
        <div class="preferences-rows">
          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.tabs') }}</span>
            <el-switch
              :aria-label="$t('layout:settings.tabs')"
              v-model="tagsView"
            />
          </div>

          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.persistTabs') }}</span>
            <el-switch
              :aria-label="$t('layout:settings.persistTabs')"
              v-model="tagsViewPersist"
              :disabled="!tagsView"
            />
          </div>

          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.tabIcons') }}</span>
            <el-switch
              :aria-label="$t('layout:settings.tabIcons')"
              v-model="tagsIcon"
              :disabled="!tagsView"
            />
          </div>

          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.tabStyle') }}</span>
            <el-radio-group
              :aria-label="$t('layout:settings.tabStyle')"
              v-model="tagsViewStyle"
              :disabled="!tagsView"
            >
              <el-radio-button label="card">{{ $t('layout:settings.card') }}</el-radio-button>
              <el-radio-button label="chrome">{{ $t('layout:settings.chrome') }}</el-radio-button>
            </el-radio-group>
          </div>

          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.fixedHeader') }}</span>
            <el-switch
              :aria-label="$t('layout:settings.fixedHeader')"
              v-model="fixedHeader"
            />
          </div>

          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.logo') }}</span>
            <el-switch
              :aria-label="$t('layout:settings.logo')"
              v-model="sidebarLogo"
            />
          </div>

          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.dynamicTitle') }}</span>
            <el-switch
              :aria-label="$t('layout:settings.dynamicTitle')"
              v-model="dynamicTitle"
            />
          </div>

          <div class="layout-setting-row">
            <span>{{ $t('layout:settings.footer') }}</span>
            <el-switch
              :aria-label="$t('layout:settings.footer')"
              v-model="footerVisible"
            />
          </div>
        </div>
      </section>
    </div>
    <footer class="preferences-actions">
      <el-button
        icon="el-icon-refresh"
        @click="resetSetting"
        >{{ $t('layout:settings.reset') }}</el-button
      >
      <el-button
        type="primary"
        icon="el-icon-document-add"
        @click="saveSetting"
        >{{ $t('layout:settings.save') }}</el-button
      >
    </footer>
  </el-drawer>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import store from '@/store'
import defaultSettings from '@/settings'
import ThemePicker from '@/components/ThemePicker/index.vue'

export default defineComponent({
  components: { ThemePicker },
  data() {
    return {
      accentColors: [
        { value: defaultSettings.theme, label: 'layout:settings.palette.clearSky' },
        { value: '#087F8C', label: 'layout:settings.palette.peacockTeal' },
        { value: '#23804C', label: 'layout:settings.palette.pineGreen' },
        { value: '#8652C7', label: 'layout:settings.palette.irisViolet' },
        { value: '#BB4D76', label: 'layout:settings.palette.begoniaRose' },
        { value: '#B56618', label: 'layout:settings.palette.goldenAmber' },
      ],
      showSettings: false,
    }
  },
  computed: {
    theme: () => store.state.settings.theme,
    navType: () => store.state.settings.navType,
    sideTheme: () => store.state.settings.sideTheme,
    navigationModes() {
      return [
        { value: 1, style: 'left', label: this.$t('layout:settings.sidebar') },
        { value: 2, style: 'mix', label: this.$t('layout:settings.mixed') },
        { value: 3, style: 'top', label: this.$t('layout:settings.top') },
      ]
    },
    sidebarStyles() {
      return [
        { value: 'theme-dark', style: 'dark', label: this.$t('layout:settings.dark') },
        { value: 'theme-light', style: 'light', label: this.$t('layout:settings.light') },
      ]
    },
    isDark: () => store.state.settings.isDark,
    fixedHeader: {
      get(): boolean {
        return store.state.settings.fixedHeader
      },
      set(val: boolean) {
        store.dispatch('settings/changeSetting', {
          key: 'fixedHeader',
          value: val,
        })
      },
    },
    tagsViewPersist: {
      get(): boolean {
        return store.state.settings.tagsViewPersist
      },
      set(val: boolean) {
        store.dispatch('settings/changeSetting', {
          key: 'tagsViewPersist',
          value: val,
        })
      },
    },
    tagsView: {
      get(): boolean {
        return store.state.settings.tagsView
      },
      set(val: boolean) {
        store.dispatch('settings/changeSetting', {
          key: 'tagsView',
          value: val,
        })
      },
    },
    tagsIcon: {
      get(): boolean {
        return store.state.settings.tagsIcon
      },
      set(val: boolean) {
        store.dispatch('settings/changeSetting', {
          key: 'tagsIcon',
          value: val,
        })
      },
    },
    tagsViewStyle: {
      get(): string {
        return store.state.settings.tagsViewStyle
      },
      set(val: string) {
        store.dispatch('settings/changeSetting', {
          key: 'tagsViewStyle',
          value: val,
        })
      },
    },
    sidebarLogo: {
      get(): boolean {
        return store.state.settings.sidebarLogo
      },
      set(val: boolean) {
        store.dispatch('settings/changeSetting', {
          key: 'sidebarLogo',
          value: val,
        })
      },
    },
    dynamicTitle: {
      get(): boolean {
        return store.state.settings.dynamicTitle
      },
      set(val: boolean) {
        store.dispatch('settings/changeSetting', {
          key: 'dynamicTitle',
          value: val,
        })
        store.dispatch('settings/setTitle', store.state.settings.title)
      },
    },
    footerVisible: {
      get(): boolean {
        return store.state.settings.footerVisible
      },
      set(val: boolean) {
        store.dispatch('settings/changeSetting', {
          key: 'footerVisible',
          value: val,
        })
      },
    },
  },
  watch: {
    navType: {
      handler(val: number) {
        if (val == 1) {
          store.dispatch('app/toggleSideBarHide', false)
        }
        if (val == 3) {
          store.dispatch('app/toggleSideBarHide', true)
        }
        if ([1, 3].includes(val)) {
          store.commit('SET_SIDEBAR_ROUTERS', store.state.permission.defaultRoutes)
        }
      },
      immediate: true,
    },
  },
  methods: {
    themeChange(color: string | null) {
      const val = color || defaultSettings.theme
      store.dispatch('settings/changeSetting', {
        key: 'theme',
        value: val,
      })
    },
    handleTheme(val: string) {
      store.dispatch('settings/changeSetting', {
        key: 'sideTheme',
        value: val,
      })
    },
    handleNavType(val: number) {
      store.dispatch('settings/changeSetting', {
        key: 'navType',
        value: val,
      })
    },
    openSetting() {
      this.showSettings = true
    },
    saveSetting() {
      this.$modal.loading(this.$t('layout:settings.savingLocally'))
      if (!this.tagsViewPersist) {
        this.$cache.local.remove('tags-view-visited')
      }
      const {
        theme,
        sideTheme,
        navType,
        tagsView,
        tagsViewPersist,
        tagsIcon,
        tagsViewStyle,
        fixedHeader,
        sidebarLogo,
        dynamicTitle,
        footerVisible,
      } = this
      this.$cache.local.set(
        'layout-setting',
        JSON.stringify({
          theme,
          sideTheme,
          navType,
          tagsView,
          tagsViewPersist,
          tagsIcon,
          tagsViewStyle,
          fixedHeader,
          sidebarLogo,
          dynamicTitle,
          footerVisible,
        })
      )
      setTimeout(() => this.$modal.closeLoading(), 1000)
    },
    resetSetting() {
      this.$modal.loading(this.$t('layout:settings.clearingCache'))
      this.$cache.local.remove('tags-view-visited')
      this.$cache.local.remove('layout-setting')
      setTimeout(() => window.location.reload(), 1000)
    },
  },
})
</script>

<style>
.layout-settings-drawer.el-drawer {
  border: 0;
  border-inline-start: 1px solid var(--ui-glass-edge);
  border-radius: 0;
  background: var(--ui-glass-sheen) var(--ui-overlay);
  color: var(--ui-text);
}
.layout-settings-drawer .el-drawer__header {
  flex: none;
  min-height: 64px;
  margin: 0;
  padding: 14px 24px;
  border-bottom: 1px solid var(--ui-divider);
  color: var(--ui-text);
  font-size: 18px;
  font-weight: 650;
}
.layout-settings-drawer .el-drawer__body {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
.layout-settings-drawer .preferences-content {
  flex: 1 1 auto;
  align-content: start;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.layout-settings-drawer .accent-custom-control {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--ui-text-muted);
}
.layout-settings-drawer .preferences-actions {
  flex: none;
  border-top: 1px solid var(--ui-divider);
  padding: 14px 24px max(14px, env(safe-area-inset-bottom));
}
</style>
