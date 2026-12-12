<style lang="scss" scoped>
.pagination-container { background: #fff; }
.pagination-container.hidden { display: none; }
</style>

<template>
  <div class="pagination-container" :class="paginationContainerClass">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :background="background"
      :layout="layout"
      :page-sizes="pageSizes"
      :pager-count="pagerCount"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange" />
  </div>
</template>

<script>
/**
 * 组件名称：index
 * 功能说明：提供列表分页及每页条数切换
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {Number}  total      - 总数
 * @prop {Number}  page       - 分页
 * @prop {Number}  limit      - 条数
 * @prop {Array}   pageSizes  - 分页大小选项
 * @prop {Number}  pagerCount - 移动端页码按钮的数量端默认值5
 * @prop {String}  layout     - 布局
 * @prop {Boolean} background - 背景
 * @prop {Boolean} autoScroll - 自动滚动
 * @prop {Boolean} hidden     - 隐藏
 *
 * 事件说明：
 * @event handleSizeChange    - 处理大小变更
 * @event handleCurrentChange - 处理当前变更
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { scrollTo } from '@/utils/scroll-to'
export default
{
  props:
  {
    total: { required: true, type: Number },
    page: { type: Number, default: 1 },
    limit: { type: Number, default: 20 },
    /**
     * 默认
     * @returns {Array} 处理后得到的列表
     */
    pageSizes: { type: Array, default: () => [10, 20, 30, 50] },
    // 移动端页码按钮的数量端默认值5
    pagerCount: { type: Number, default: document.body.clientWidth < 992 ? 5 : 7 },
    layout: { type: String, default: 'total, sizes, prev, pager, next, jumper' },
    background: { type: Boolean, default: true },
    autoScroll: { type: Boolean, default: true },
    hidden: { type: Boolean, default: false },
  },
  computed:
  {
    currentPage:
    {
      /**
       * 读取 currentPage 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.page
      },
      /**
       * 更新 currentPage 的值
       * @param {unknown} val - 值
       */
      set(val)
      {
        this.$emit('update:page', val)
      },
    },
    pageSize:
    {
      /**
       * 读取 pageSize 的当前值
       * @returns {unknown} 当前处理结果
       */
      get()
      {
        return this.$props.limit
      },
      /**
       * 更新 pageSize 的值
       * @param {unknown} val - 值
       */
      set(val)
      {
        this.$emit('update:limit', val)
      },
    },
    /**
     * 计算pagination-container的动态类名
     * @returns {Object} 模板绑定结果
     */
    paginationContainerClass()
    {
      return {
        hidden: this.hidden,
      }
    },
  },
  methods:
  {
    /**
     * 处理大小变更
     * @param {unknown} val - 值
     */
    handleSizeChange(val)
    {
      if (this.currentPage * val > this.$props.total)
      {
        this.currentPage = 1
      }
      this.$emit('pagination', {
        page: this.currentPage,
        limit: val,
      })
      if (this.$props.autoScroll)
      {
        scrollTo(0, 800)
      }
    },
    /**
     * 处理当前变更
     * @param {unknown} val - 值
     */
    handleCurrentChange(val)
    {
      this.$emit('pagination', {
        page: val,
        limit: this.pageSize,
      })
      if (this.$props.autoScroll)
      {
        scrollTo(0, 800)
      }
    },
  },
}
</script>
