<template>
  <div
    class="navbar"
    :class="'nav' + settingsStore.navType"
  >
    <hamburger
      id="hamburger-container"
      :is-active="appStore.sidebar.opened"
      class="hamburger-container"
      :aria-label="$t('layout:settings.sidebar')"
      :aria-expanded="appStore.sidebar.opened"
      @toggleClick="toggleSideBar"
    />
    <breadcrumb
      v-if="settingsStore.navType == 1"
      id="breadcrumb-container"
      class="breadcrumb-container"
    />
    <top-nav
      v-if="settingsStore.navType == 2"
      id="topmenu-container"
      class="topmenu-container"
    />
    <template v-if="settingsStore.navType == 3">
      <logo
        v-show="settingsStore.sidebarLogo"
        :collapse="false"
      ></logo>
      <top-bar
        id="topbar-container"
        class="topbar-container"
      />
    </template>

    <div class="right-menu">
      <header-search
        v-if="appStore.device !== 'mobile'"
        id="header-search"
      />
      <button
        v-if="settingsStore.showSettings && appStore.device !== 'mobile'"
        class="right-menu-item hover-effect"
        type="button"
        :title="$t('layout:navbar.settings')"
        :aria-label="$t('layout:navbar.settings')"
        @click="setLayout"
      >
        <el-icon><Setting /></el-icon>
      </button>
      <LanguageSelect />
      <template v-if="appStore.device !== 'mobile'">
        <el-tooltip
          :content="$t('layout:navbar.source')"
          :trigger="['hover', 'focus']"
          :trigger-keys="[]"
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
          :trigger="['hover', 'focus']"
          :trigger-keys="[]"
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

        <el-tooltip
          :content="$t('layout:navbar.theme')"
          effect="dark"
          placement="bottom"
        >
          <button
            type="button"
            :aria-label="$t('layout:navbar.theme')"
            :aria-pressed="settingsStore.isDark"
            class="right-menu-item hover-effect theme-switch-wrapper"
            @click="settingsStore.toggleTheme()"
          >
            <el-icon><Sunny v-if="settingsStore.isDark" /><Moon v-else /></el-icon>
          </button>
        </el-tooltip>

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
        @command="handleCommand"
        class="avatar-container right-menu-item hover-effect"
        trigger="hover"
      >
        <div
          class="avatar-wrapper"
          :aria-label="userStore.nickName || $t('layout:routes.profile')"
          :title="userStore.nickName"
        >
          <img
            :src="userStore.avatar"
            class="user-avatar"
            alt=""
          />
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <router-link to="/user/profile">
              <el-dropdown-item>{{ $t('layout:routes.profile') }}</el-dropdown-item>
            </router-link>
            <el-dropdown-item
              command="setLayout"
              v-if="settingsStore.showSettings"
            >
              <span>{{ $t('layout:navbar.settings') }}</span>
            </el-dropdown-item>
            <el-dropdown-item command="lockScreen">
              <span>{{ $t('layout:routes.lock') }}</span>
            </el-dropdown-item>
            <el-dropdown-item
              divided
              command="logout"
            >
              <span>{{ $t('layout:navbar.signOut') }}</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { t } from '@/i18n/adapter'
import { ElMessageBox } from 'element-plus'
import Breadcrumb from '@/components/Breadcrumb/index.vue'
import TopNav from './TopNav/index.vue'
import TopBar from './TopBar/index.vue'
import Logo from './Sidebar/Logo.vue'
import Hamburger from '@/components/Hamburger/index.vue'
import Screenfull from '@/components/Screenfull/index.vue'
import SizeSelect from '@/components/SizeSelect/index.vue'
import HeaderSearch from '@/components/HeaderSearch/index.vue'
import RuoYiGit from '@/components/RuoYi/Git/index.vue'
import RuoYiDoc from '@/components/RuoYi/Doc/index.vue'
import useAppStore from '@/store/modules/app'
import useUserStore from '@/store/modules/user'
import useLockStore from '@/store/modules/lock'
import useSettingsStore from '@/store/modules/settings'
import HeaderNotice from './HeaderNotice/index.vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const userStore = useUserStore()
const lockStore = useLockStore()
const settingsStore = useSettingsStore()

function toggleSideBar() {
  appStore.toggleSideBar()
}

function handleCommand(command: unknown) {
  switch (command) {
    case 'setLayout':
      setLayout()
      break
    case 'lockScreen':
      lockScreen()
      break
    case 'logout':
      logout()
      break
    default:
      break
  }
}

function logout() {
  ElMessageBox.confirm(t('layout:navbar.signOutConfirm'), t('common:notice'), {
    confirmButtonText: t('common:confirm'),
    cancelButtonText: t('common:cancel'),
    type: 'warning',
  })
    .then(() => {
      userStore.logOut().then(() => {
        location.href = '/index'
      })
    })
    .catch(() => {})
}

const emits = defineEmits<{ setLayout: [] }>()
function setLayout() {
  emits('setLayout')
}

function lockScreen() {
  const currentPath = route.fullPath
  lockStore.lockScreen(currentPath)
  router.push('/lock')
}
</script>

<style lang="scss" scoped>
.navbar {
  display: flex;
  align-items: center;
  height: var(--shell-navbar-height);
  gap: 8px;
  padding: 0 16px;
  background: var(--ui-chrome, var(--el-bg-color));
  color: var(--ui-text, var(--el-text-color-regular));
  border-bottom: 1px solid var(--ui-divider, var(--el-border-color-lighter));
  box-shadow: inset 0 -1px var(--ui-glass-edge, transparent);

  &.nav3 .hamburger-container {
    display: none;
  }

  .hamburger-container {
    flex: 0 0 var(--ui-control-height);
    display: grid;
    place-items: center;
    height: var(--ui-control-height);
    padding: 0;
    border: 0;
    color: inherit;
    background: transparent;
    border-radius: 6px;
    cursor: pointer;

    &:hover {
      background: var(--el-fill-color-light);
    }
  }

  .breadcrumb-container {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    height: var(--shell-navbar-height);
    line-height: var(--shell-navbar-height);
    font-size: 15px;
    :deep(.el-breadcrumb__separator) {
      margin-inline: 10px;
      color: var(--el-text-color-secondary);
      font-weight: 400;
    }
    :deep(.el-breadcrumb__item:last-of-type .el-breadcrumb__separator) {
      display: none;
    }
    :deep(.no-redirect) {
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
  }

  .topmenu-container,
  .topbar-container {
    flex: 1;
    min-width: 0;
  }

  .sidebar-logo-container {
    max-width: 32%;
    :deep(.sidebar-logo-link) {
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
    min-width: calc(var(--ui-control-height) + 4px);
    height: calc(var(--ui-control-height) + 4px);
    padding: 0 6px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--el-text-color-regular);
    font-size: calc(var(--ui-control-font-size) + 4px);

    &.hover-effect {
      cursor: pointer;
      &:hover,
      &:focus-visible {
        color: var(--el-text-color-primary);
        background: var(--el-fill-color-light);
      }
    }

    &:focus-visible {
      outline: 2px solid var(--el-color-primary);
      outline-offset: -2px;
    }

    :deep(.size-icon--style) {
      padding: 0;
      font-size: inherit;
      line-height: var(--ui-control-height);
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
    color: var(--el-text-color-primary);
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
      min-width: max(32px, var(--ui-control-height));
      height: max(32px, var(--ui-control-height));
    }
    .user-avatar {
      width: 30px;
      height: 30px;
    }
    &.nav3 :deep(.sidebar-title) {
      display: none;
    }
  }
}
</style>
