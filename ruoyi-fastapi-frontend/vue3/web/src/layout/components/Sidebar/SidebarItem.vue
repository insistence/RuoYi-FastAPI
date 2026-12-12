<style lang="scss" scoped>
</style>

<template>
  <div v-if="!item.hidden">
    <template v-if="getHasOneShowingChildItemVisible()">
      <app-link v-if="onlyOneChild.meta" :to="resolvePath(onlyOneChild.path, onlyOneChild.query)">
        <el-menu-item :class="isNestClass" :index="resolvePath(onlyOneChild.path)">
          <svg-icon :icon-class="onlyOneChild.meta.icon || (item.meta && item.meta.icon)" />
          <template #title><span class="menu-title" :title="hasTitle(onlyOneChild.meta.title)">{{ onlyOneChild.meta.title }}</span></template>
        </el-menu-item>
      </app-link>
    </template>

    <el-sub-menu
      ref="subMenu"
      v-else
      :index="resolvePath(item.path)"
      teleported>
      <template v-if="item.meta" #title>
        <svg-icon :icon-class="item.meta && item.meta.icon" />
        <span class="menu-title" :title="hasTitle(item.meta.title)">{{ item.meta.title }}</span>
      </template>

      <sidebar-item
        class="nest-menu"
        :key="child.path + index"
        v-for="(child, index) in item.children"
        :is-nest="true"
        :item="child"
        :base-path="resolvePath(child.path)" />
    </el-sub-menu>
  </div>
</template>

<script>
/**
 * 组件名称：SidebarItem
 * 功能说明：布局 / 组件 / 侧边栏 / 侧边栏项组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Object}  item     - 路由 对象
 * @prop {Boolean} isNest   - 是否Nest
 * @prop {String}  basePath - 基础路径
 *
 * 变量说明：
 * @data {Object} onlyOneChild - OnlyOne子节点
 *
 * 事件说明：
 * @event hasOneShowingChild               - 判断OneShowing子节点
 * @event resolvePath                      - 解析路径
 * @event hasTitle                         - 判断标题
 * @event getHasOneShowingChildItemVisible - 计算模板的显示条件
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { isExternal } from '@/utils/validate'
import AppLink from './Link'
import { getNormalPath } from '@/utils/ruoyi'
export default
{
  components:
  {
    AppLink,
  },
  props:
  {
    // route object
    item: { type: Object, required: true },
    isNest: { type: Boolean, default: false },
    basePath: { type: String, default: '' },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.onlyOneChild = {}
    return componentData
  },
  computed:
  {
    /**
     * 计算组件-菜单-项目的动态类名
     * @returns {Object} 模板绑定结果
     */
    isNestClass()
    {
      return {
        'submenu-title-noDropdown': !this.isNest,
      }
    },
  },
  methods:
  {
    /**
     * 判断OneShowing子节点
     * @param {Array} children - 子项
     * @param {unknown} parent - 父级
     * @returns {Boolean} 是否满足对应条件
     */
    hasOneShowingChild(children = [], parent)
    {
      if (!children)
      {
        children = []
      }
      const showingChildren = children.filter((item) =>
      {
        if (item.hidden)
        {
          return false
        }
        this.onlyOneChild = item
        return true
      })
      // When there is only one child router, the child router is displayed by default

      if (showingChildren.length === 1)
      {
        return true
      }
      // Show parent if there are no child router to display

      if (showingChildren.length === 0)
      {
        this.onlyOneChild = {
          ...parent,
          path: '',
          noShowingChildren: true,
        }
        return true
      }
      return false
    },
    /**
     * 解析路径
     * @param {unknown} routePath - 路由路径
     * @param {unknown} routeQuery - 路由查询
     * @returns {unknown} 当前处理结果
     */
    resolvePath(routePath, routeQuery)
    {
      if (isExternal(routePath))
      {
        return routePath
      }
      if (isExternal(this.$props.basePath))
      {
        return this.$props.basePath
      }
      if (routeQuery)
      {
        const query = JSON.parse(routeQuery)
        return {
          path: getNormalPath(`${this.$props.basePath}/${routePath}`),
          query: query,
        }
      }
      return getNormalPath(`${this.$props.basePath}/${routePath}`)
    },
    /**
     * 判断标题
     * @param {unknown} title - 标题
     * @returns {unknown} 当前处理结果
     */
    hasTitle(title)
    {
      if (title.length > 5)
      {
        return title
      }
      else
      {
        return ''
      }
    },
    /**
     * 计算模板的显示条件
     * @returns {unknown} 模板绑定结果
     */
    getHasOneShowingChildItemVisible()
    {
      return (
        this.hasOneShowingChild(this.item.children, this.item) &&
        (!this.onlyOneChild.children || this.onlyOneChild.noShowingChildren) &&
        !this.item.alwaysShow
      )
    },
  },
}
</script>
