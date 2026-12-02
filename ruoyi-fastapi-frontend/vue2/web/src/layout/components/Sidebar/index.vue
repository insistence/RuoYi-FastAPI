<template>
  <div :class="['sidebar-theme-wrapper', { 'has-logo': showLogo }, effectiveTheme]">
    <logo
      v-if="showLogo"
      :collapse="isCollapse"
    />
    <el-scrollbar
      :class="effectiveTheme"
      wrap-class="scrollbar-wrapper"
    >
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :unique-opened="true"
        :collapse-transition="false"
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

<script lang="ts">
import { defineComponent } from 'vue'
import store from '@/store'
import Logo from './Logo.vue'
import SidebarItem from './SidebarItem.vue'

export default defineComponent({
  components: { SidebarItem, Logo },
  computed: {
    settings: () => store.state.settings,
    sidebarRouters: () => store.state.permission.sidebarRouters,
    sidebar: () => store.state.app.sidebar,
    activeMenu() {
      const route = this.$route
      const { meta, path } = route
      // if set path, the sidebar will highlight the path you set
      if (meta?.activeMenu) {
        return meta?.activeMenu
      }
      return path
    },
    showLogo() {
      return store.state.settings.sidebarLogo
    },
    effectiveTheme() {
      return this.settings.isDark ? 'theme-dark' : this.settings.sideTheme
    },
    isCollapse() {
      return !this.sidebar.opened
    },
  },
})
</script>
