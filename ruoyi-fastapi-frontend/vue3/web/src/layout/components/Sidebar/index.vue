<template>
  <div
    :class="[
      'sidebar-theme-wrapper',
      { 'has-logo': showLogo },
      darkSidebar ? 'theme-dark' : 'theme-light',
    ]"
    class="sidebar-container"
  >
    <logo
      v-if="showLogo"
      :collapse="isCollapse"
    />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :popper-class="['shell-sidebar-menu-popup', { 'shell-dark-menu-popup': darkSidebar }]"
        :unique-opened="true"
        :collapse-transition="false"
        @select="closeMobileSidebar"
        mode="vertical"
      >
        <sidebar-item
          v-for="(route, index) in sidebarRouters"
          :key="route.path + index"
          :item="route"
          :base-path="route.path"
        />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script lang="ts" setup>
import { ID_INJECTION_KEY } from 'element-plus'
import Logo from './Logo.vue'
import SidebarItem from './SidebarItem.vue'
import useAppStore from '@/store/modules/app'
import useSettingsStore from '@/store/modules/settings'
import usePermissionStore from '@/store/modules/permission'

// A negative prefix gives the sidebar its own Element Plus popper container.
provide(ID_INJECTION_KEY, { prefix: -1, current: 0 })

const route = useRoute()
const appStore = useAppStore()
const settingsStore = useSettingsStore()
const permissionStore = usePermissionStore()

const sidebarRouters = computed(() => permissionStore.sidebarRouters)
const showLogo = computed(() => settingsStore.sidebarLogo)
const darkSidebar = computed(() => settingsStore.isDark || settingsStore.sideTheme === 'theme-dark')
const isCollapse = computed(() => !appStore.sidebar.opened)

function closeMobileSidebar() {
  if (appStore.device === 'mobile') appStore.closeSideBar({ withoutAnimation: false })
}

const activeMenu = computed(() => {
  const { meta, path } = route
  if (meta.activeMenu) {
    return meta.activeMenu
  }
  return path
})
</script>
