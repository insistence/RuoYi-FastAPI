<template>
  <div v-if="!item.hidden">
    <template
      v-if="
        onlyOneChild &&
        (!onlyOneChild.children || onlyOneChild.noShowingChildren) &&
        !item.alwaysShow
      "
    >
      <app-link
        v-if="onlyOneChild && onlyOneChild.meta"
        :to="resolvePath(onlyOneChild.path, onlyOneChild.query)"
      >
        <el-menu-item
          :index="resolvePath(onlyOneChild.path)"
          :class="{ 'submenu-title-noDropdown': !isNest }"
        >
          <item
            :icon="onlyOneChild.meta.icon || (item.meta && item.meta.icon)"
            :title="$routeTitle(onlyOneChild)"
          />
        </el-menu-item>
      </app-link>
    </template>

    <el-submenu
      v-else
      ref="subMenu"
      :index="resolvePath(item.path)"
      :popper-class="
        $store.state.settings.isDark || $store.state.settings.sideTheme === 'theme-dark'
          ? 'shell-sidebar-menu-popup shell-dark-menu-popup'
          : 'shell-sidebar-menu-popup'
      "
      popper-append-to-body
    >
      <template slot="title">
        <item
          v-if="item.meta"
          :icon="item.meta && item.meta.icon"
          :title="$routeTitle(item)"
        />
      </template>
      <sidebar-item
        v-for="(child, index) in item.children"
        :key="child.path + index"
        :is-nest="true"
        :item="child"
        :base-path="resolvedPath(child.path)"
        class="nest-menu"
      />
    </el-submenu>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import type { AppRouteRecord } from '@/types/router/types'
interface SidebarRoute {
  path: string
  name?: string | null
  children?: SidebarRoute[]
  hidden?: boolean
  meta?: AppRouteRecord['meta']
  alwaysShow?: boolean
  noShowingChildren?: boolean
  query?: string
}
import path from 'path'
import { isExternal } from '@/utils/validate'
import Item from './Item.vue'
import AppLink from './Link.vue'
import FixiOSBug from './FixiOSBug'

export default defineComponent({
  name: 'SidebarItem',
  components: { Item, AppLink },
  mixins: [FixiOSBug],
  props: {
    // route object
    item: {
      type: Object as PropType<SidebarRoute>,
      required: true,
    },
    isNest: {
      type: Boolean,
      default: false,
    },
    basePath: {
      type: String,
      default: '',
    },
  },
  computed: {
    onlyOneChild(): SidebarRoute | null {
      const children = this.item.children?.filter((child) => !child.hidden) ?? []
      if (!children.length) return { ...this.item, path: '', noShowingChildren: true }
      return children.length === 1 ? children[0] : null
    },
  },
  methods: {
    resolvedPath(routePath: string): string {
      if (isExternal(routePath)) {
        return routePath
      }
      if (isExternal(this.basePath)) {
        return this.basePath
      }
      return path.resolve('/', this.basePath, routePath)
    },
    resolvePath(routePath: string, routeQuery?: string) {
      const resolved = this.resolvedPath(routePath)
      if (routeQuery && !isExternal(resolved)) {
        let query = JSON.parse(routeQuery)
        return { path: resolved, query }
      }
      return resolved
    },
  },
})
</script>
