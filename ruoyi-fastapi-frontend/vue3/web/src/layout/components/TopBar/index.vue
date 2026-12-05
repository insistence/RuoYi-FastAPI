<template>
  <el-menu
    ref="menuRef"
    class="topbar-menu"
    :ellipsis="false"
    :default-active="activeMenu"
    active-text-color="var(--el-color-primary)"
    mode="horizontal"
  >
    <sidebar-item
      :key="route.path + index"
      v-for="(route, index) in topMenus"
      :item="route"
      :base-path="route.path"
    />

    <el-sub-menu
      index="more"
      class="el-sub-menu__hide-arrow"
      v-if="moreRoutes.length > 0"
    >
      <template #title>
        <span>{{ $t('layout:menu.more') }}</span>
      </template>
      <sidebar-item
        :key="route.path + index"
        v-for="(route, index) in moreRoutes"
        :item="route"
        :base-path="route.path"
      />
    </el-sub-menu>
  </el-menu>
</template>

<script lang="ts" setup>
import { useElementSize } from '@vueuse/core'
import type { MenuInstance } from 'element-plus'
import SidebarItem from '../Sidebar/SidebarItem.vue'
import usePermissionStore from '@/store/modules/permission'

const route = useRoute()
const permissionStore = usePermissionStore()

const activeMenu = computed(() => {
  const { meta, path } = route
  if (meta.activeMenu) {
    return meta.activeMenu
  }
  return path
})

const menuRef = ref<MenuInstance>()
const { width } = useElementSize(() => menuRef.value?.$el)
const visibleNumber = computed(() => Math.max(0, Math.floor((width.value - 104) / 126)))
const topMenus = computed(() => {
  return permissionStore.sidebarRouters.filter((f) => !f.hidden).slice(0, visibleNumber.value)
})
const moreRoutes = computed(() => {
  return permissionStore.sidebarRouters.filter((f) => !f.hidden).slice(visibleNumber.value)
})
</script>

<style lang="scss">
.topbar-menu.el-menu--horizontal {
  --el-menu-horizontal-height: calc(var(--shell-navbar-height) - 1px);
  background: transparent;
  --el-menu-item-height: var(--el-menu-horizontal-height);
  --el-menu-hover-bg-color: var(--el-fill-color-light);
  border: none;
  overflow-x: auto;
  scrollbar-width: none;

  .el-sub-menu__title,
  .el-menu-item {
    height: var(--el-menu-horizontal-height);
    line-height: var(--el-menu-horizontal-height);
    min-width: 0;
    padding-inline: 12px;
    color: var(--el-text-color-regular);
    gap: 6px;
  }

  .el-sub-menu.is-active > .el-sub-menu__title,
  .el-menu-item.is-active {
    color: var(--el-color-primary);
    border-bottom: 2px solid currentColor;
    font-weight: 600;
  }

  .el-sub-menu__icon-arrow {
    position: static;
    margin: 0;
  }
}
</style>
