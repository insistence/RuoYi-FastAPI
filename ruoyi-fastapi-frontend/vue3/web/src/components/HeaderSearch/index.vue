<style lang="scss" scoped>
:deep(.el-dialog__header) { padding: 6px !important; }
:deep(.highlight) { font-weight: 600; color: red; }
:deep(.is-active .highlight) { font-weight: 600; color: rgba(255, 255, 255, 0.9); }
.header-search .search-icon { font-size: 18px; vertical-align: middle; cursor: pointer; }
.result-count { padding: 6px 16px 0; font-size: 12px; color: #aaa; }
.result-count strong { font-weight: 600; color: red; }
.result-wrap { height: 280px; margin: 4px 0; }
.result-wrap .search-item { display: flex; height: 48px; padding-right: 10px; border-radius: 4px; align-items: center; transition: background 0.15s; }
.result-wrap .search-item .left { width: 60px; text-align: center; flex-shrink: 0; }
.result-wrap .search-item .left .menu-icon { width: 18px; height: 18px; }
.result-wrap .search-item .search-info { display: flex; overflow: hidden; width: 100%; padding-left: 5px; margin-top: 10px; flex-direction: column; flex: 1; justify-content: flex-start; }
.result-wrap .search-item .search-info .menu-title, .result-wrap .search-item .search-info .menu-path { overflow: hidden; height: 20px; white-space: nowrap; text-overflow: ellipsis; }
.result-wrap .search-item .search-info .menu-path { font-size: 10px; color: #ccc; }
.result-wrap .search-item:hover { cursor: pointer; }
.result-wrap .empty-state { display: flex; height: 100%; flex-direction: column; align-items: center; justify-content: center; }
.result-wrap .empty-state .empty-icon { margin-bottom: 14px; font-size: 42px; color: #e0e0e0; }
.result-wrap .empty-state .empty-text { margin: 0 0 6px; font-size: 14px; color: #999; }
.result-wrap .empty-state .empty-text strong { color: #666; }
.result-wrap .empty-state .empty-tip { margin: 0; font-size: 12px; color: #bbb; }
.search-footer { display: flex; padding: 10px 20px; border-top: 1px solid #f0f0f0; font-size: 12px; color: #999; align-items: center; gap: 28px; }
.search-footer .shortcut-item { display: flex; align-items: center; gap: 5px; }
.search-footer kbd { display: inline-flex; min-width: 20px; height: 20px; padding: 0 5px; border: 1px solid #ddd; background: #f7f7f7; font-size: 11px; font-family: inherit; color: #555; box-shadow: 0 1px 0 #ccc; border-radius: 4px; align-items: center; justify-content: center; line-height: 1; }
</style>

<template>
  <div class="header-search">
    <svg-icon
      class-name="search-icon"
      icon-class="search"
      @click.stop="click" />
    <el-dialog
      v-model="show"
      width="600"
      :show-close="false"
      append-to-body
      @close="close"
      @opened="onDialogOpened">
      <el-input
        ref="headerSearchSelectRef"
        v-model="search"
        size="large"
        prefix-icon="Search"
        placeholder="菜单搜索，支持标题、URL模糊查询"
        clearable
        @input="querySearch"
        @keyup.enter="selectActiveResult"
        @keydown.up.prevent="navigateResult('up')"
        @keydown.down.prevent="navigateResult('down')">
      </el-input>

      <div class="result-count" v-if="resultCountVisible">
        找到 <strong>{{ options.length }}</strong> 个结果
      </div>

      <div class="result-wrap">
        <el-scrollbar>
          <template v-if="options.length > 0">
            <div
              class="search-item"
              :class="getSearchItemClass(index)"
              :key="item.path"
              v-for="(item, index) in options"
              :style="activeStyle(index)"
              tabindex="1"
              @mouseenter="activeIndex = index"
              @mouseleave="activeIndex = -1">
              <div class="left">
                <svg-icon class="menu-icon" :icon-class="item.icon" />
              </div>
              <div class="search-info" @click="change(item)">
                <div class="menu-title" v-html="highlightText(item.title.join(' / '))"></div>
                <div class="menu-path" v-html="highlightText(item.path)"></div>
              </div>
              <svg-icon icon-class="enter" v-show="index === activeIndex" />
            </div>
          </template>

          <div class="empty-state" v-else-if="emptyStateVisible">
            <el-icon class="empty-icon"><search /></el-icon>
            <p class="empty-text">未找到 "<strong>{{ search }}</strong>" 相关菜单</p>
            <p class="empty-tip">试试其他关键词或路径</p>
          </div>
        </el-scrollbar>
      </div>

      <div class="search-footer">
        <span class="shortcut-item"> <kbd>↑</kbd><kbd>↓</kbd> 切换 </span>
        <span class="shortcut-item"> <kbd>↵</kbd> 选择 </span>
        <span class="shortcut-item"> <kbd>Esc</kbd> 关闭 </span>
      </div>
    </el-dialog>
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：按名称搜索并打开可访问的菜单路由
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {String}  search      - 搜索
 * @data {Array}   options     - 选项
 * @data {Array}   searchPool  - 搜索Pool
 * @data {unknown} activeIndex - 激活索引
 * @data {Boolean} show        - 显示
 * @data {unknown} fuse        - Fuse
 *
 * 事件说明：
 * @event click              - 点击
 * @event onDialogOpened     - 处理对话框Opened
 * @event close              - 关闭
 * @event change             - 变更
 * @event initFuse           - 初始化Fuse
 * @event generateRoutes     - 生成路由集合
 * @event querySearch        - 查询搜索
 * @event activeStyle        - 激活样式
 * @event navigateResult     - Navigate结果
 * @event selectActiveResult - 选择激活结果
 * @event highlightText      - Highlight文本
 * @event escapeRegExp       - Escape正则表达式
 * @event getSearchItemClass - 计算搜索-项目的动态类名
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import Fuse from 'fuse.js'
import { getNormalPath } from '@/utils/ruoyi'
import { isHttp } from '@/utils/validate'
import useSettingsStore from '@/store/modules/settings'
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
    componentData.search = ''
    componentData.options = []
    componentData.searchPool = []
    componentData.activeIndex = -1
    componentData.show = false
    componentData.fuse = undefined
    return componentData
  },
  computed:
  {
    /**
     * 主题
     * @returns {unknown} 当前处理结果
     */
    theme()
    {
      return useSettingsStore().theme
    },
    /**
     * 路由集合
     * @returns {unknown} 当前处理结果
     */
    routes()
    {
      return usePermissionStore().defaultRoutes
    },
    /**
     * 提供 searchPool 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource1()
    {
      return this.searchPool
    },
    /**
     * 计算结果-数量的显示条件
     * @returns {unknown} 模板绑定结果
     */
    resultCountVisible()
    {
      return this.search && this.options.length > 0
    },
    /**
     * 计算empty-状态的显示条件
     * @returns {unknown} 模板绑定结果
     */
    emptyStateVisible()
    {
      return this.search && this.options.length === 0
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 searchPool 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return ((list) =>
        {
          this.initFuse(list)
        })(newValue, oldValue, onCleanup)
      },
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.searchPool = this.generateRoutes(this.routes)
  },
  methods:
  {
    /**
     * 点击
     */
    click()
    {
      this.show = !this.show
      if (this.show)
      {
        this.options = this.searchPool
      }
    },
    /**
     * 处理对话框Opened
     */
    onDialogOpened()
    {
      nextTick(() =>
      {
        this.$refs.headerSearchSelectRef && this.$refs.headerSearchSelectRef.focus()
      })
    },
    /**
     * 关闭
     */
    close()
    {
      this.$refs.headerSearchSelectRef && this.$refs.headerSearchSelectRef.blur()
      this.search = ''
      this.options = this.searchPool
      this.show = false
      this.activeIndex = -1
    },
    /**
     * 变更
     * @param {unknown} val - 值
     */
    change(val)
    {
      const p = val.path
      const query = val.query
      if (isHttp(p))
      {
        // http(s):// 路径新窗口打开
        const pindex = p.indexOf('http')
        window.open(p.substr(pindex, p.length), '_blank')
      }
      else
      {
        if (query)
        {
          this.$router.push({
            path: p,
            query: JSON.parse(query),
          })
        }
        else
        {
          this.$router.push(p)
        }
      }
      this.search = ''
      this.options = this.searchPool
      nextTick(() =>
      {
        this.show = false
      })
    },
    /**
     * 初始化Fuse
     * @param {Array} list - 列表
     */
    initFuse(list)
    {
      this.fuse = new Fuse(list, {
        shouldSort: true,
        threshold: 0.2,
        distance: 100,
        minMatchCharLength: 1,
        keys: [
          {
            name: 'title',
            weight: 0.7,
          },
          {
            name: 'path',
            weight: 0.3,
          },
        ],
      })
    },
    /**
     * 生成路由集合
     * @param {unknown} routes - 路由集合
     * @param {String} basePath - 基础路径
     * @param {Array} prefixTitle - 前缀标题
     * @returns {Array} 处理后得到的列表
     */
    generateRoutes(routes, basePath = '', prefixTitle = [])
    {
      let res = []
      for (const r of routes)
      {
        if (r.hidden)
        {
          continue
        }
        const p = r.path.length > 0 && r.path[0] === '/' ? r.path : `/${r.path}`
        const data = {
          path: !isHttp(r.path) ? getNormalPath(basePath + p) : r.path,
          title: [...prefixTitle],
          icon: '',
        }
        if (r.meta && r.meta.title)
        {
          data.title = [...data.title, r.meta.title]
          data.icon = r.meta.icon
          if (r.redirect !== 'noRedirect')
          {
            res.push(data)
          }
        }
        if (r.query)
        {
          data.query = r.query
        }
        if (r.children)
        {
          const tempRoutes = this.generateRoutes(r.children, data.path, data.title)
          if (tempRoutes.length >= 1)
          {
            res = [...res, ...tempRoutes]
          }
        }
      }
      return res
    },
    /**
     * 查询搜索
     * @param {Object} query - 查询
     */
    querySearch(query)
    {
      this.activeIndex = -1
      if (query !== '')
      {
        const q = query.toLowerCase()
        const pathMatches = this.searchPool.filter((item) => item.path.toLowerCase().includes(q))
        const fuseMatches = this.fuse.search(query).map((item) => item.item)
        const merged = [...pathMatches]
        fuseMatches.forEach((item) =>
        {
          if (!merged.find((m) => m.path === item.path))
          {
            merged.push(item)
          }
        })
        this.options = merged
      }
      else
      {
        this.options = this.searchPool
      }
    },
    /**
     * 激活样式
     * @param {Number} index - 索引
     * @returns {Object} 处理后得到的对象
     */
    activeStyle(index)
    {
      if (index !== this.activeIndex) return {}
      return {
        'background-color': this.theme,
        color: '#fff',
      }
    },
    /**
     * Navigate结果
     * @param {unknown} direction - 方向
     */
    navigateResult(direction)
    {
      if (direction === 'up')
      {
        this.activeIndex = this.activeIndex <= 0 ? this.options.length - 1 : this.activeIndex - 1
      }
      else if (direction === 'down')
      {
        this.activeIndex = this.activeIndex >= this.options.length - 1 ? 0 : this.activeIndex + 1
      }
    },
    /**
     * 选择激活结果
     */
    selectActiveResult()
    {
      if (this.options.length > 0 && this.activeIndex >= 0)
      {
        this.change(this.options[this.activeIndex])
      }
    },
    /**
     * Highlight文本
     * @param {String} text - 文本
     * @returns {unknown} 当前处理结果
     */
    highlightText(text)
    {
      if (!text) return ''
      if (!this.search) return text
      const keyword = this.escapeRegExp(this.search)
      const reg = new RegExp(`(${keyword})`, 'gi')
      return text.replace(reg, '<span class="highlight">$1</span>')
    },
    /**
     * Escape正则表达式
     * @param {unknown} str - 字符串
     * @returns {String} 处理后得到的文本
     */
    escapeRegExp(str)
    {
      return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    },
    /**
     * 计算搜索-项目的动态类名
     * @param {Number} index - 模板作用域中的索引
     * @returns {Object} 模板绑定结果
     */
    getSearchItemClass(index)
    {
      return {
        'is-active': index === this.activeIndex,
      }
    },
  },
}
</script>
