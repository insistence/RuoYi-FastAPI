<template>
  <div
    class="navbar"
    :class="'nav' + navType"
  >
    <hamburger
      :aria-label="$t('layout:settings.sidebar')"
      :aria-expanded="sidebar.opened ? 'true' : 'false'"
      id="hamburger-container"
      :is-active="sidebar.opened"
      class="hamburger-container"
      @toggleClick="toggleSideBar"
    />

    <breadcrumb
      v-if="navType == 1"
      id="breadcrumb-container"
      class="breadcrumb-container"
    />
    <top-nav
      v-if="navType == 2"
      id="topmenu-container"
      class="topmenu-container"
    />
    <template v-if="navType == 3">
      <logo
        v-show="showLogo"
        :collapse="false"
      ></logo>
      <top-bar
        id="topbar-container"
        class="topbar-container"
      />
    </template>
    <div class="right-menu">
      <search
        v-if="device !== 'mobile'"
        id="header-search"
      />
      <button
        v-if="setting && device !== 'mobile'"
        type="button"
        class="right-menu-item hover-effect"
        :aria-label="$t('layout:navbar.settings')"
        :title="$t('layout:navbar.settings')"
        @click="setLayout"
      >
        <i
          class="el-icon-setting"
          aria-hidden="true"
        />
      </button>
      <LanguageSelect />
      <template v-if="device !== 'mobile'">
        <el-tooltip
          :content="$t('layout:navbar.source')"
          effect="dark"
          placement="bottom"
        >
          <ruo-yi-git
            id="ruoyi-git"
            class="right-menu-item hover-effect"
          />
        </el-tooltip>

        <el-tooltip
          :content="$t('layout:navbar.docs')"
          effect="dark"
          placement="bottom"
        >
          <ruo-yi-doc
            id="ruoyi-doc"
            class="right-menu-item hover-effect"
          />
        </el-tooltip>

        <screenfull
          id="screenfull"
          class="right-menu-item hover-effect"
        />

        <button
          type="button"
          class="right-menu-item hover-effect theme-switch-wrapper"
          :aria-label="$t('layout:navbar.theme')"
          :title="$t('layout:navbar.theme')"
          :aria-pressed="isDark ? 'true' : 'false'"
          @click="toggleTheme"
        >
          <i
            :class="isDark ? 'el-icon-sunny' : 'el-icon-moon'"
            aria-hidden="true"
          />
        </button>
        <el-tooltip
          :content="$t('layout:navbar.size')"
          effect="dark"
          placement="bottom"
        >
          <size-select
            id="size-select"
            class="right-menu-item hover-effect"
          />
        </el-tooltip>

        <el-tooltip
          :content="$t('layout:navbar.notices')"
          effect="dark"
          placement="bottom"
        >
          <header-notice
            id="header-notice"
            class="right-menu-item hover-effect"
          />
        </el-tooltip>
      </template>

      <el-dropdown
        :key="device"
        class="avatar-container right-menu-item hover-effect"
        :trigger="device === 'mobile' ? 'click' : 'hover'"
        @command="handleAccountCommand"
      >
        <button
          type="button"
          class="avatar-wrapper"
          :title="nickName"
          :aria-label="nickName || $t('layout:routes.profile')"
        >
          <img
            alt=""
            :src="avatar"
            class="user-avatar"
          />
        </button>
        <el-dropdown-menu slot="dropdown">
          <router-link to="/user/profile">
            <el-dropdown-item>{{ $t('layout:routes.profile') }}</el-dropdown-item>
          </router-link>
          <el-dropdown-item
            command="settings"
            v-if="setting"
          >
            <span>{{ $t('layout:navbar.settings') }}</span>
          </el-dropdown-item>
          <el-dropdown-item
            v-if="device === 'mobile'"
            command="theme"
          >
            <i :class="isDark ? 'el-icon-sunny' : 'el-icon-moon'" /> {{ $t('layout:navbar.theme') }}
          </el-dropdown-item>
          <el-dropdown-item command="lock">
            <span>{{ $t('layout:routes.lock') }}</span>
          </el-dropdown-item>
          <el-dropdown-item
            divided
            command="logout"
          >
            <span>{{ $t('layout:navbar.signOut') }}</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { MessageBox } from 'element-ui'
import store from '@/store'
import { t } from '@/i18n/adapter'

import Breadcrumb from '@/components/Breadcrumb/index.vue'
import TopNav from './TopNav/index.vue'
import TopBar from './TopBar/index.vue'
import Logo from './Sidebar/Logo.vue'
import Hamburger from '@/components/Hamburger/index.vue'
import Screenfull from '@/components/Screenfull/index.vue'
import SizeSelect from '@/components/SizeSelect/index.vue'
import Search from '@/components/HeaderSearch/index.vue'
import RuoYiGit from '@/components/RuoYi/Git/index.vue'
import RuoYiDoc from '@/components/RuoYi/Doc/index.vue'
import HeaderNotice from './HeaderNotice/index.vue'

export default defineComponent({
  components: {
    Breadcrumb,
    Logo,
    TopNav,
    TopBar,
    Hamburger,
    Screenfull,
    SizeSelect,
    Search,
    RuoYiGit,
    RuoYiDoc,
    HeaderNotice,
  },
  computed: {
    isDark: () => store.state.settings.isDark,
    sidebar: () => store.state.app.sidebar,
    avatar: () => store.state.user.avatar,
    device: () => store.state.app.device,
    nickName: () => store.state.user.nickName,
    setting: () => store.state.settings.showSettings,
    navType: () => store.state.settings.navType,
    showLogo: () => store.state.settings.sidebarLogo,
  },
  methods: {
    handleAccountCommand(command: string) {
      switch (command) {
        case 'settings':
          this.setLayout()
          break
        case 'theme':
          this.toggleTheme()
          break
        case 'lock':
          this.lockScreen()
          break
        case 'logout':
          this.logout()
          break
      }
    },
    toggleTheme() {
      store.dispatch('settings/toggleTheme')
    },
    toggleSideBar() {
      store.dispatch('app/toggleSideBar')
    },
    setLayout() {
      this.$emit('setLayout')
    },
    lockScreen() {
      const currentPath = this.$route.fullPath
      store.dispatch('lock/lockScreen', currentPath).then(() => {
        this.$router.push('/lock')
      })
    },
    logout() {
      MessageBox.confirm(t('layout:navbar.signOutConfirm'), t('common:tip'), {
        confirmButtonText: t('common:confirm'),
        cancelButtonText: t('common:cancel'),
        type: 'warning',
      })
        .then(() => {
          store.dispatch('LogOut').then(() => {
            location.href = '/index'
          })
        })
        .catch(() => {})
    },
  },
})
</script>

<style lang="scss" scoped>
.navbar {
  display: flex;
  align-items: center;
  height: var(--shell-navbar-height);
  gap: 8px;
  padding: 0 16px;
  background: var(--ui-chrome, var(--ui-solid));
  color: var(--ui-text, var(--ui-text));
  border-bottom: 1px solid var(--ui-divider, var(--ui-divider));
  box-shadow: inset 0 -1px var(--ui-glass-edge, transparent);

  &.nav3 .hamburger-container {
    display: none;
  }

  .hamburger-container {
    flex: 0 0 var(--ui-action-height);
    display: grid;
    place-items: center;
    height: var(--ui-action-height);
    padding: 0;
    border: 0;
    color: inherit;
    background: transparent;
    border-radius: 6px;
    cursor: pointer;

    &:hover {
      background: var(--ui-control-hover);
    }
  }

  .breadcrumb-container {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    height: var(--shell-navbar-height);
    line-height: var(--shell-navbar-height);
    font-size: 15px;
    ::v-deep .el-breadcrumb__separator {
      margin-inline: 10px;
      color: var(--ui-text-muted);
      font-weight: 400;
    }
    ::v-deep .el-breadcrumb__item:last-of-type .el-breadcrumb__separator {
      display: none;
    }
    ::v-deep .no-redirect {
      font-weight: 500;
      color: var(--ui-text);
    }
  }

  .topmenu-container,
  .topbar-container {
    flex: 1;
    min-width: 0;
  }

  .sidebar-logo-container {
    max-width: 32%;
    ::v-deep .sidebar-logo-link {
      height: var(--shell-navbar-height);
      padding: 0;
    }
  }

  .right-menu {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 3px;
    margin-left: auto;
  }

  .right-menu-item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: calc(var(--ui-action-height) + 4px);
    height: calc(var(--ui-action-height) + 4px);
    padding: 0 6px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--ui-text);
    font-size: calc(var(--ui-component-font-size) + 4px);

    &.hover-effect {
      cursor: pointer;
      &:hover,
      &:focus-visible {
        color: var(--ui-text);
        background: var(--ui-control-hover);
      }
    }

    &:focus-visible {
      outline: 2px solid var(--ui-accent);
      outline-offset: -2px;
    }

    ::v-deep .size-icon--style {
      padding: 0;
      font-size: inherit;
      line-height: var(--ui-action-height);
    }
  }

  .avatar-container {
    margin-left: 4px;
    padding: 0;
    border-radius: 50%;
  }

  .avatar-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 100%;
    color: var(--ui-text);
  }

  .user-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    object-fit: cover;
  }
}

@media (max-width: 640px) {
  .navbar {
    padding: 0 8px;
    gap: 3px;
    .right-menu-item {
      min-width: max(32px, var(--ui-action-height));
      height: max(32px, var(--ui-action-height));
    }
    .user-avatar {
      width: 30px;
      height: 30px;
    }
    &.nav3 ::v-deep .sidebar-title {
      display: none;
    }
  }
}
.avatar-wrapper {
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
}
</style>
