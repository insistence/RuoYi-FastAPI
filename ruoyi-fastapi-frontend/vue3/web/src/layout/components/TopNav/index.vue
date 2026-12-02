<template>
  <el-menu
    ref="menuRef"
    :default-active="activeMenu"
    mode="horizontal"
    @select="handleSelect"
    :ellipsis="false"
  >
    <template v-for="(item, index) in topMenus">
      <el-menu-item
        :index="item.path"
        :key="index"
        v-if="index < visibleNumber"
      >
        <menu-glyph
          v-if="item.meta && item.meta.icon && item.meta.icon !== '#'"
          :name="item.meta.icon"
        />
        {{ resolveRouteTitle(item) }}
      </el-menu-item>
    </template>

    <!-- 顶部菜单超出数量折叠 -->
    <el-sub-menu
      index="more"
      v-if="topMenus.length > visibleNumber"
    >
      <template #title>{{ $t('layout:menu.more') }}</template>
      <template v-for="(item, index) in topMenus">
        <el-menu-item
          :index="item.path"
          :key="index"
          v-if="index >= visibleNumber"
        >
          <menu-glyph
            v-if="item.meta && item.meta.icon && item.meta.icon !== '#'"
            :name="item.meta.icon"
          />
          {{ resolveRouteTitle(item) }}
        </el-menu-item>
      </template>
    </el-sub-menu>
  </el-menu>
</template>

<script lang="ts" setup>
import MenuGlyph from '../MenuGlyph.vue'
import { useElementSize } from '@vueuse/core'
import type { MenuInstance } from 'element-plus'
import type { AppRouteRecord } from '@/types/router/types'
import { resolveRouteTitle } from '@/i18n/adapter'
import { constantRoutes } from '@/router'
import { isHttp } from '@/utils/validate'
import useAppStore from '@/store/modules/app'
import usePermissionStore from '@/store/modules/permission'

// 顶部栏初始数
const menuRef = ref<MenuInstance>()
const { width } = useElementSize(() => menuRef.value?.$el)
const visibleNumber = computed(() => Math.max(0, Math.floor((width.value - 104) / 126)))
// 隐藏侧边栏路由
const hideList = ['/index', '/user/profile']

const appStore = useAppStore()
const permissionStore = usePermissionStore()
const route = useRoute()
const router = useRouter()

// 所有的路由信息
const routers = computed(() => permissionStore.topbarRouters)

// 顶部显示菜单
const topMenus = computed(() => {
  const topMenus: AppRouteRecord[] = []
  routers.value.forEach((menu) => {
    if (menu.hidden !== true) {
      // 兼容顶部栏一级菜单内部跳转
      if (menu.path === '/' && menu.children?.length) {
        topMenus.push(resolveChildRoute(menu, menu.children[0]))
      } else {
        topMenus.push(menu)
      }
    }
  })
  return topMenus
})

function resolveChildRoute(parent: AppRouteRecord, child: AppRouteRecord) {
  return {
    ...child,
    parentPath: parent.path,
    path:
      isHttp(child.path) || child.path.startsWith('/')
        ? child.path
        : parent.path.replace(/\/$/, '') + '/' + child.path,
  }
}

// 设置子路由
const childrenMenus = computed(() => [
  ...constantRoutes,
  ...routers.value.flatMap((parent) =>
    (parent.children ?? []).map((child) => resolveChildRoute(parent, child))
  ),
])

// 默认激活的菜单
const activeMenu = computed(() => {
  const path = route.path
  let activePath = path
  if (path !== undefined && path.lastIndexOf('/') > 0 && hideList.indexOf(path) === -1) {
    const tmpPath = path.substring(1, path.length)
    if (!route.meta.link) {
      activePath = '/' + tmpPath.substring(0, tmpPath.indexOf('/'))
      appStore.toggleSideBarHide(false)
    }
  } else {
    activePath = path
    appStore.toggleSideBarHide(true)
  }
  activeRoutes(activePath)
  return activePath
})

function handleSelect(key: string) {
  const route = routers.value.find((item) => item.path === key)
  if (isHttp(key)) {
    // http(s):// 路径新窗口打开
    window.open(key, '_blank')
  } else if (!route || !route.children) {
    // 没有子路由路径内部打开
    const routeMenu = childrenMenus.value.find((item) => item.path === key)
    if (routeMenu && routeMenu.query) {
      let query = JSON.parse(routeMenu.query)
      router.push({ path: key, query: query })
    } else {
      router.push({ path: key })
    }
    appStore.toggleSideBarHide(true)
  } else {
    // 显示左侧联动菜单
    activeRoutes(key)
    appStore.toggleSideBarHide(false)
  }
}

function activeRoutes(key: string) {
  const routes = childrenMenus.value.filter(
    (item) =>
      ('parentPath' in item && key === item.parentPath) || (key === 'index' && item.path === '')
  )
  if (routes.length > 0) {
    permissionStore.setSidebarRouters(routes)
  } else {
    appStore.toggleSideBarHide(true)
  }
  return routes
}
</script>

<style lang="scss">
.topmenu-container.el-menu--horizontal {
  --el-menu-horizontal-height: calc(var(--shell-navbar-height) - 1px);
  background: transparent;
  --el-menu-hover-bg-color: var(--el-fill-color-light);
  border-bottom: none;
  overflow-x: auto;
  scrollbar-width: none;

  > .el-menu-item,
  > .el-sub-menu > .el-sub-menu__title {
    padding-inline: 12px;
    color: var(--el-text-color-regular);
  }

  > .el-menu-item.is-active,
  > .el-sub-menu.is-active > .el-sub-menu__title {
    color: var(--el-color-primary);
    font-weight: 600;
    border-bottom: 2px solid var(--el-color-primary);
  }

  .svg-icon {
    margin-right: 6px;
  }

  .el-sub-menu__icon-arrow {
    position: static;
    margin: 0 0 0 6px;
  }
}
</style>
