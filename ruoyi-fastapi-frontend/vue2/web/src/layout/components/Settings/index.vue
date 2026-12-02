<template>
  <el-drawer
    size="min(300px, 100vw)"
    :title="$t('layout:navbar.settings')"
    custom-class="layout-settings-drawer"
    :visible="showSettings"
    :with-header="false"
    :append-to-body="true"
    :before-close="closeSetting"
    :lock-scroll="false"
  >
    <div class="drawer-container">
      <div>
        <div class="setting-drawer-content">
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
              placement="bottom"
            >
              <button
                type="button"
                :aria-label="$t('layout:settings.sidebar')"
                :aria-pressed="navType === 1 ? 'true' : 'false'"
                class="layout-nav-option left"
                @click="handleNavType(1)"
              >
                <b></b><b></b>
              </button>
            </el-tooltip>

            <el-tooltip
              :content="$t('layout:settings.mixed')"
              placement="bottom"
            >
              <button
                type="button"
                :aria-label="$t('layout:settings.mixed')"
                :aria-pressed="navType === 2 ? 'true' : 'false'"
                class="layout-nav-option mix"
                @click="handleNavType(2)"
              >
                <b></b><b></b>
              </button>
            </el-tooltip>
            <el-tooltip
              :content="$t('layout:settings.top')"
              placement="bottom"
            >
              <button
                type="button"
                :aria-label="$t('layout:settings.top')"
                :aria-pressed="navType === 3 ? 'true' : 'false'"
                class="layout-nav-option top"
                @click="handleNavType(3)"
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
            :aria-describedby="isDark || navType === 3 ? 'sidebar-style-hint' : undefined"
          >
            <button
              type="button"
              class="sidebar-style-option"
              :aria-pressed="sideTheme === 'theme-dark' ? 'true' : 'false'"
              @click="handleTheme('theme-dark')"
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
              :aria-pressed="sideTheme === 'theme-light' ? 'true' : 'false'"
              @click="handleTheme('theme-light')"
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
          <div class="drawer-item">
            <span>{{ $t('layout:settings.color') }}</span>
            <theme-picker
              :value="theme"
              :aria-label="$t('layout:settings.color')"
              @change="themeChange"
            />
          </div>
        </div>

        <el-divider />

        <h3 class="drawer-title">{{ $t('layout:settings.layout') }}</h3>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.tabs') }}</span>
          <el-switch
            :aria-label="$t('layout:settings.tabs')"
            v-model="tagsView"
            class="drawer-switch"
          />
        </div>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.persistTabs') }}</span>
          <el-switch
            :aria-label="$t('layout:settings.persistTabs')"
            v-model="tagsViewPersist"
            :disabled="!tagsView"
            class="drawer-switch"
          />
        </div>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.tabIcons') }}</span>
          <el-switch
            :aria-label="$t('layout:settings.tabIcons')"
            v-model="tagsIcon"
            :disabled="!tagsView"
            class="drawer-switch"
          />
        </div>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.tabStyle') }}</span>
          <el-radio-group
            v-model="tagsViewStyle"
            :disabled="!tagsView"
            size="mini"
            class="drawer-switch"
          >
            <el-radio-button label="card">{{ $t('layout:settings.card') }}</el-radio-button>
            <el-radio-button label="chrome">{{ $t('layout:settings.chrome') }}</el-radio-button>
          </el-radio-group>
        </div>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.fixedHeader') }}</span>
          <el-switch
            :aria-label="$t('layout:settings.fixedHeader')"
            v-model="fixedHeader"
            class="drawer-switch"
          />
        </div>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.logo') }}</span>
          <el-switch
            :aria-label="$t('layout:settings.logo')"
            v-model="sidebarLogo"
            class="drawer-switch"
          />
        </div>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.dynamicTitle') }}</span>
          <el-switch
            :aria-label="$t('layout:settings.dynamicTitle')"
            v-model="dynamicTitle"
            class="drawer-switch"
          />
        </div>

        <div class="drawer-item">
          <span>{{ $t('layout:settings.footer') }}</span>
          <el-switch
            :aria-label="$t('layout:settings.footer')"
            v-model="footerVisible"
            class="drawer-switch"
          />
        </div>

        <el-divider />

        <el-button
          size="small"
          type="primary"
          plain
          icon="el-icon-document-add"
          @click="saveSetting"
          >{{ $t('layout:settings.save') }}</el-button
        >
        <el-button
          size="small"
          plain
          icon="el-icon-refresh"
          @click="resetSetting"
          >{{ $t('layout:settings.reset') }}</el-button
        >
      </div>
    </div>
  </el-drawer>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import store from '@/store'
import ThemePicker from '@/components/ThemePicker/index.vue'

export default defineComponent({
  components: { ThemePicker },
  data() {
    return {
      theme: store.state.settings.theme,
      sideTheme: store.state.settings.sideTheme,
      navType: store.state.settings.navType,
      showSettings: false,
    }
  },
  computed: {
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
      deep: true,
    },
  },
  methods: {
    themeChange(color: string | null) {
      const val = color || '#2563eb'
      store.dispatch('settings/changeSetting', {
        key: 'theme',
        value: val,
      })
      this.theme = val
    },
    handleTheme(val: string) {
      store.dispatch('settings/changeSetting', {
        key: 'sideTheme',
        value: val,
      })
      this.sideTheme = val
    },
    handleNavType(val: number) {
      store.dispatch('settings/changeSetting', {
        key: 'navType',
        value: val,
      })
      this.navType = val
    },
    openSetting() {
      this.showSettings = true
    },
    closeSetting() {
      this.showSettings = false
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

<style lang="scss" scoped>
.setting-drawer-title {
  margin-bottom: 12px;
  color: var(--ui-text, rgba(0, 0, 0, 0.85));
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
  color: var(--ui-text, rgba(0, 0, 0, 0.65));
  min-height: 42px;
  padding: 12px 8px 12px 0;
  font-size: 14px;

  .comp-style {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  ::v-deep .el-switch {
    height: 20px;
  }
}

.drawer-container {
  padding: 20px;
  color: var(--ui-text);
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.drawer-title {
  color: var(--ui-text);
  font-size: 14px;
  line-height: 22px;
  margin: 0 0 12px;
}
.drawer-container .el-divider {
  margin: 24px 0;
}
.drawer-container .drawer-item {
  min-height: 44px;
  padding: 6px 8px 6px 0;
}
.drawer-item:has(.el-color-picker) {
  min-height: 56px;
}
.drawer-item:has(.el-radio-group) {
  min-height: 48px;
}
</style>

<style>
.layout-settings-drawer.el-drawer {
  border: 0;
  background: var(--ui-solid);
  color: var(--ui-text);
}
.layout-settings-drawer .el-drawer__body {
  overflow: auto;
}
</style>
