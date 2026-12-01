<template>
  <el-menu
    :default-active="activeMenu"
    mode="horizontal"
    @select="handleSelect"
  >
    <template v-for="(item, index) in topMenus">
      <el-menu-item
        :style="{ '--theme': theme }"
        :index="item.path"
        :key="index"
        v-if="index < visibleNumber"
      >
        <svg-icon
          v-if="item.meta && item.meta.icon && item.meta.icon !== '#'"
          :icon-class="item.meta.icon"
        />
        {{ $routeTitle(item) }}
      </el-menu-item>
    </template>

    <!-- 顶部菜单超出数量折叠 -->
    <el-submenu
      :style="{ '--theme': theme }"
      index="more"
      :key="visibleNumber"
      v-if="topMenus.length > visibleNumber"
    >
      <template slot="title">{{ $t('layout:menu.more') }}</template>
      <template v-for="(item, index) in topMenus">
        <el-menu-item
          :index="item.path"
          :key="index"
          v-if="index >= visibleNumber"
        >
          <svg-icon
            v-if="item.meta && item.meta.icon && item.meta.icon !== '#'"
            :icon-class="item.meta.icon"
          />
          {{ $routeTitle(item) }}
        </el-menu-item>
      </template>
    </el-submenu>
  </el-menu>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import type { AppRouteRecord } from '@/types/router/types'
type MenuItem = Omit<AppRouteRecord, 'children'> & { parentPath?: string; children?: MenuItem[] }
import store from '@/store'
import { constantRoutes } from '@/router'
import { isHttp } from '@/utils/validate'

// 隐藏侧边栏路由
const hideList = ['/index', '/user/profile']

export default defineComponent({
  data() {
    return {
      // 顶部栏初始数
      visibleNumber: 5,
      // 当前激活菜单的 index
      currentIndex: undefined as string | undefined,
    }
  },
  computed: {
    theme() {
      return store.state.settings.theme
    },
    // 顶部显示菜单
    topMenus() {
      let topMenus: AppRouteRecord[] = []
      this.routers.map((menu) => {
        if (menu.hidden !== true) {
          // 兼容顶部栏一级菜单内部跳转
          if (menu.path === '/' && menu.children) {
            topMenus.push(menu.children[0])
          } else {
            topMenus.push(menu)
          }
        }
      })
      return topMenus
    },
    // 所有的路由信息
    routers(): MenuItem[] {
      return store.state.permission.topbarRouters
    },
    // 设置子路由
    childrenMenus() {
      const childrenMenus: MenuItem[] = []
      this.routers.map((router) => {
        for (const child of router.children ?? []) {
          if (child.parentPath === undefined) {
            if (router.path === '/') {
              child.path = '/' + child.path
            } else {
              if (!isHttp(child.path)) {
                child.path = router.path + '/' + child.path
              }
            }
            child.parentPath = router.path
          }
          childrenMenus.push(child)
        }
      })
      return [...constantRoutes, ...childrenMenus] as MenuItem[]
    },
    // 默认激活的菜单
    activeMenu() {
      const path = this.$route.path
      let activePath = path
      if (path !== undefined && path.lastIndexOf('/') > 0 && hideList.indexOf(path) === -1) {
        const tmpPath = path.substring(1, path.length)
        if (!this.$route.meta?.link) {
          activePath = '/' + tmpPath.substring(0, tmpPath.indexOf('/'))
        }
      } else {
        activePath = path
        store.dispatch('app/toggleSideBarHide', true)
      }
      this.activeRoutes(activePath)
      return activePath
    },
  },
  beforeMount() {
    window.addEventListener('resize', this.setVisibleNumber)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.setVisibleNumber)
  },
  mounted() {
    this.setVisibleNumber()
  },
  methods: {
    // 根据宽度计算设置显示栏数
    setVisibleNumber() {
      const width = document.body.getBoundingClientRect().width / 3
      this.visibleNumber = Math.trunc(width / 85)
    },
    // 菜单选择事件
    handleSelect(key: string) {
      this.currentIndex = key
      const route = this.routers.find((item) => item.path === key)
      if (isHttp(key)) {
        // http(s):// 路径新窗口打开
        window.open(key, '_blank')
      } else if (!route || !route.children) {
        // 没有子路由路径内部打开
        const routeMenu = this.childrenMenus.find((item) => item.path === key)
        if (routeMenu && routeMenu.query) {
          let query = JSON.parse(routeMenu.query)
          this.$router.push({ path: key, query: query })
        } else {
          this.$router.push({ path: key })
        }
        store.dispatch('app/toggleSideBarHide', true)
      } else {
        // 显示左侧联动菜单
        this.activeRoutes(key)
        store.dispatch('app/toggleSideBarHide', false)
      }
    },
    // 当前激活的路由
    activeRoutes(key: string) {
      const routes: MenuItem[] = []
      if (this.childrenMenus && this.childrenMenus.length > 0) {
        this.childrenMenus.map((item) => {
          if (key == item.parentPath || (key == 'index' && '' == item.path)) {
            routes.push(item)
          }
        })
      }
      if (routes.length > 0) {
        store.commit('SET_SIDEBAR_ROUTERS', routes)
      } else {
        store.dispatch('app/toggleSideBarHide', true)
      }
    },
  },
})
</script>

<style lang="scss">
.topmenu-container.el-menu--horizontal > .el-menu-item {
  float: left;
  height: 50px !important;
  line-height: 50px !important;
  color: #303133 !important;
  padding: 0 5px !important;
  margin: 0 10px !important;
}

.topmenu-container.el-menu--horizontal > .el-menu-item.is-active,
.el-menu--horizontal > .el-submenu.is-active .el-submenu__title {
  border-bottom: 2px solid #{'var(--theme)'} !important;
  color: #303133;
}

/* submenu item */
.topmenu-container.el-menu--horizontal > .el-submenu .el-submenu__title {
  float: left;
  height: 50px !important;
  line-height: 50px !important;
  color: #303133 !important;
  padding: 0 5px !important;
  margin: 0 10px !important;
}
</style>
