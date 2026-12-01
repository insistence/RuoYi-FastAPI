<template>
  <el-breadcrumb
    class="app-breadcrumb"
    separator="/"
  >
    <transition-group name="breadcrumb">
      <el-breadcrumb-item
        v-for="(item, index) in levelList"
        :key="item.path"
      >
        <span
          v-if="item.redirect === 'noRedirect' || index == levelList.length - 1"
          class="no-redirect"
          >{{ resolveRouteTitle(item) }}</span
        >
        <a
          v-else
          @click.prevent="handleLink(item)"
          >{{ resolveRouteTitle(item) }}</a
        >
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script lang="ts" setup>
import type { RouteLocationRaw, RouteMeta, RouteRecordRedirectOption } from 'vue-router'
import type { AppRouteRecord } from '@/types/router/types'
import { t } from '@/i18n/adapter'
import { resolveRouteTitle } from '@/i18n/adapter'
import usePermissionStore from '@/store/modules/permission'

const route = useRoute()
const router = useRouter()
const permissionStore = usePermissionStore()
interface BreadcrumbItem {
  name?: string | symbol | null
  path: string
  meta?: RouteMeta
  redirect?: RouteRecordRedirectOption
}
const levelList = ref<BreadcrumbItem[]>([])

function getBreadcrumb() {
  // only show routes with meta.title
  let matched: BreadcrumbItem[] = []
  const pathNum = findPathNum(route.path)
  // multi-level menu
  if (pathNum > 2) {
    const reg = /\/\w+/gi
    const pathList = (route.path.match(reg) ?? []).map((item, index) => {
      if (index !== 0) item = item.slice(1)
      return item
    })
    getMatched(pathList, permissionStore.defaultRoutes, matched)
  } else {
    matched = route.matched.filter((item) => item.meta && (item.meta.title || item.meta.titleKey))
  }
  // 判断是否为首页
  if (!isDashboard(matched[0])) {
    matched = [
      {
        path: '/index',
        meta: {
          get title() {
            return t('layout:routes.home')
          },
          titleKey: 'layout:routes.home',
        },
      },
      ...matched,
    ]
  }
  levelList.value = matched.filter(
    (item) => item.meta && (item.meta.title || item.meta.titleKey) && item.meta.breadcrumb !== false
  )
}
function findPathNum(str: string, char = '/') {
  let index = str.indexOf(char)
  let num = 0
  while (index !== -1) {
    num++
    index = str.indexOf(char, index + 1)
  }
  return num
}
function getMatched(pathList: string[], routeList: AppRouteRecord[], matched: BreadcrumbItem[]) {
  let data = routeList.find(
    (item) => item.path == pathList[0] || String(item.name || '').toLowerCase() == pathList[0]
  )
  if (data) {
    matched.push(data)
    if (data.children && pathList.length) {
      pathList.shift()
      getMatched(pathList, data.children, matched)
    }
  }
}
function isDashboard(route: BreadcrumbItem | undefined) {
  const name = route && route.name
  if (typeof name !== 'string') {
    return false
  }
  return name.trim() === 'Index'
}
function handleLink(item: BreadcrumbItem) {
  const { redirect, path } = item
  if (redirect) {
    const target: RouteLocationRaw =
      typeof redirect === 'function' ? redirect(route, route) : redirect
    router.push(target)
    return
  }
  router.push(path)
}

watchEffect(() => {
  // if you go to the redirect page, do not update the breadcrumbs
  if (route.path.startsWith('/redirect/')) {
    return
  }
  getBreadcrumb()
})
getBreadcrumb()
</script>

<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb {
  display: inline-block;
  font-size: 14px;
  line-height: 50px;

  .no-redirect {
    color: #97a8be;
    cursor: text;
  }
}
</style>
