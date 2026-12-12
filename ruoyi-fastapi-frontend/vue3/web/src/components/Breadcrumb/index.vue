<style lang="scss" scoped>
.app-breadcrumb.el-breadcrumb { display: inline-block; font-size: 14px; line-height: 50px; }
.app-breadcrumb.el-breadcrumb .no-redirect { color: #97a8be; cursor: text; }
</style>

<template>
  <el-breadcrumb class="app-breadcrumb" separator="/">
    <transition-group name="breadcrumb">
      <el-breadcrumb-item :key="item.path" v-for="(item, index) in levelList">
        <span class="no-redirect" v-if="getNoRedirectVisible(item, index)">{{ item.meta.title }}</span>
        <a v-else @click.prevent="handleLink(item)">{{ item.meta.title }}</a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：根据当前路由展示面包屑导航
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Object} permissionStore - 权限状态仓库
 * @data {Array}  levelList       - 级别列表
 *
 * 事件说明：
 * @event getBreadcrumb        - 获取Breadcrumb
 * @event findPathNum          - Find路径数量
 * @event getMatched           - 获取Matched
 * @event isDashboard          - 判断仪表盘
 * @event handleLink           - 处理链接
 * @event getNoRedirectVisible - 计算no-重定向的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import usePermissionStore from '@/store/modules/permission'
export default
{
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.permissionStore = usePermissionStore()
    componentData.levelList = []
    return componentData
  },
  /**
   * 初始化组件业务
   */
  created()
  {
    this.$watch(
      () =>
      {
        // if you go to the redirect page, do not update the breadcrumbs
        if (this.$route.path.startsWith('/redirect/'))
        {
          return
        }
        this.getBreadcrumb()
      },
      () =>
      {
      }
    )
    this.getBreadcrumb()
  },
  methods:
  {
    /**
     * 获取Breadcrumb
     */
    getBreadcrumb()
    {
      // only show routes with meta.title
      let matched = []
      const pathNum = this.findPathNum(this.$route.path)
      // multi-level menu

      if (pathNum > 2)
      {
        const reg = /\/\w+/gi
        const pathList = this.$route.path.match(reg).map((item, index) =>
        {
          if (index !== 0) item = item.slice(1)
          return item
        })
        this.getMatched(pathList, this.permissionStore.defaultRoutes, matched)
      }
      else
      {
        matched = this.$route.matched.filter((item) => item.meta && item.meta.title)
      }
      // 判断是否为首页

      if (!this.isDashboard(matched[0]))
      {
        matched = [
          {
            path: '/index',
            meta: {
              title: '首页',
            },
          },
        ].concat(matched)
      }
      this.levelList = matched.filter(
        (item) => item.meta && item.meta.title && item.meta.breadcrumb !== false
      )
    },
    /**
     * Find路径数量
     * @param {unknown} str - 字符串
     * @param {String} char - Char
     * @returns {Number} 计算后得到的数值
     */
    findPathNum(str, char = '/')
    {
      let index = str.indexOf(char)
      let num = 0
      while (index !== -1)
      {
        num++
        index = str.indexOf(char, index + 1)
      }
      return num
    },
    /**
     * 获取Matched
     * @param {Array} pathList - 路径列表
     * @param {Array} routeList - 路由列表
     * @param {unknown} matched - Matched
     */
    getMatched(pathList, routeList, matched)
    {
      const data = routeList.find(
        (item) => item.path == pathList[0] || (item.name += '').toLowerCase() == pathList[0]
      )
      if (data)
      {
        matched.push(data)
        if (data.children && pathList.length)
        {
          pathList.shift()
          this.getMatched(pathList, data.children, matched)
        }
      }
    },
    /**
     * 判断仪表盘
     * @param {unknown} route - 路由
     * @returns {Boolean} 是否满足对应条件
     */
    isDashboard(route)
    {
      const name = route && route.name
      if (!name)
      {
        return false
      }
      return name.trim() === 'Index'
    },
    /**
     * 处理链接
     * @param {unknown} item - 项
     */
    handleLink(item)
    {
      const { redirect, path } = item
      if (redirect)
      {
        this.$router.push(redirect)
        return
      }
      this.$router.push(path)
    },
    /**
     * 计算no-重定向的显示条件
     * @param {unknown} item - 模板作用域中的项目
     * @param {Number} index - 模板作用域中的索引
     * @returns {unknown} 模板绑定结果
     */
    getNoRedirectVisible(item, index)
    {
      return item.redirect === 'noRedirect' || index == this.levelList.length - 1
    },
  },
}
</script>
