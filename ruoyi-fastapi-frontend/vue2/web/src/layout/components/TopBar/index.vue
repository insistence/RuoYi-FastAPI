<template>
  <el-menu
    class="topbar-menu"
    :default-active="activeMenu"
    :active-text-color="'var(--ui-accent)'"
    mode="horizontal"
  >
    <sidebar-item
      :key="route.path + index"
      v-for="(route, index) in topMenus"
      :item="route"
      :base-path="route.path"
    />

    <el-submenu
      index="more"
      class="el-submenu__hide-arrow"
      v-if="moreRoutes.length > 0"
    >
      <template slot="title">{{ $t('layout:menu.more') }}</template>
      <sidebar-item
        :key="route.path + index"
        v-for="(route, index) in moreRoutes"
        :item="route"
        :base-path="route.path"
      />
    </el-submenu>
  </el-menu>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import store from '@/store'
import SidebarItem from '../Sidebar/SidebarItem.vue'

export default defineComponent({
  components: { SidebarItem },
  data() {
    return {
      // 顶部栏初始数
      visibleNumber: 5,
      observer: null as ResizeObserver | null,
    }
  },
  computed: {
    topMenus() {
      return store.state.permission.sidebarRouters
        .filter((f) => !f.hidden)
        .slice(0, this.visibleNumber)
    },
    moreRoutes() {
      const sidebarRouters = store.state.permission.sidebarRouters
      return sidebarRouters.filter((f) => !f.hidden).slice(this.visibleNumber)
    },
    // 默认激活的菜单
    activeMenu() {
      const { meta, path } = this.$route
      if (meta?.activeMenu) {
        return meta?.activeMenu
      }
      return path
    },
  },
  mounted() {
    this.observer = new ResizeObserver(this.setVisibleNumber)
    this.observer.observe(this.$el)
    this.setVisibleNumber()
  },
  beforeDestroy() {
    this.observer?.disconnect()
  },
  methods: {
    // 根据宽度计算设置显示栏数
    setVisibleNumber() {
      const width = this.$el.getBoundingClientRect().width
      this.visibleNumber = Math.max(0, Math.floor((width - 104) / 126))
    },
  },
})
</script>

<style lang="scss">
.topbar-menu.el-menu--horizontal {
  --el-menu-horizontal-height: calc(var(--shell-navbar-height) - 1px);
  background: transparent;
  --el-menu-item-height: var(--el-menu-horizontal-height);
  --el-menu-hover-bg-color: var(--ui-control-hover);
  border: none;
  display: flex;
  align-items: center;
  overflow-x: auto;
  scrollbar-width: none;

  .el-submenu__title,
  .el-menu-item {
    height: var(--el-menu-horizontal-height);
    line-height: var(--el-menu-horizontal-height);
    min-width: 0;
    padding-inline: 12px;
    color: var(--ui-text);
    gap: 6px;
  }

  .el-submenu.is-active > .el-submenu__title,
  .el-menu-item.is-active {
    color: var(--ui-accent);
    border-bottom: 2px solid currentColor;
    font-weight: 600;
  }

  .el-submenu__icon-arrow {
    position: static;
    margin: 0;
  }
}
</style>
