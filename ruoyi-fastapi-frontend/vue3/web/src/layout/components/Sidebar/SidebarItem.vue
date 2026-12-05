<template>
  <div v-if="!item.hidden">
    <template
      v-if="onlyOneChild && (!onlyOneChild.children || !showingChildren.length) && !item.alwaysShow"
    >
      <app-link
        v-if="onlyOneChild.meta"
        :to="resolveLink(onlyOneChild.path, onlyOneChild.query)"
      >
        <el-menu-item
          :index="resolvePath(onlyOneChild.path)"
          :class="{ 'submenu-title-noDropdown': !isNest }"
        >
          <svg-icon
            v-if="childIcon && childIcon !== '#'"
            :icon-class="childIcon"
          />
          <template #title
            ><span
              class="menu-title"
              :title="hasTitle(resolveRouteTitle(onlyOneChild))"
              >{{ resolveRouteTitle(onlyOneChild) }}</span
            ></template
          >
        </el-menu-item>
      </app-link>
    </template>

    <el-sub-menu
      v-else
      ref="subMenu"
      :index="resolvePath(item.path)"
      teleported
    >
      <template
        v-if="item.meta"
        #title
      >
        <svg-icon
          v-if="item.meta.icon && item.meta.icon !== '#'"
          :icon-class="item.meta.icon"
        />
        <span
          class="menu-title"
          :title="hasTitle(resolveRouteTitle(item))"
          >{{ resolveRouteTitle(item) }}</span
        >
      </template>

      <sidebar-item
        v-for="(child, index) in item.children"
        :key="child.path + index"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)"
        class="nest-menu"
      />
    </el-sub-menu>
  </div>
</template>

<script lang="ts" setup>
import type { PropType } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { AppRouteRecord } from '@/types/router/types'
import { resolveRouteTitle } from '@/i18n/adapter'
import { isExternal } from '@/utils/validate'
import AppLink from './Link.vue'
import { getNormalPath } from '@/utils/ruoyi'

const props = defineProps({
  // route object
  item: {
    type: Object as PropType<AppRouteRecord>,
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
})

const showingChildren = computed(() => props.item.children?.filter((child) => !child.hidden) ?? [])
const onlyOneChild = computed(() => {
  if (!showingChildren.value.length) return { ...props.item, path: '' }
  if (showingChildren.value.length === 1) return showingChildren.value[0]
})
const childIcon = computed(() => onlyOneChild.value?.meta?.icon || props.item.meta?.icon)

function resolvePath(routePath: string) {
  if (isExternal(routePath)) {
    return routePath
  }
  if (isExternal(props.basePath)) {
    return props.basePath
  }
  return getNormalPath(props.basePath + '/' + routePath)
}

function resolveLink(routePath: string, routeQuery?: string): RouteLocationRaw {
  const path = resolvePath(routePath)
  return routeQuery && !isExternal(path) ? { path, query: JSON.parse(routeQuery) } : path
}

function hasTitle(title: string) {
  if (title.length > 5) {
    return title
  } else {
    return ''
  }
}
</script>
