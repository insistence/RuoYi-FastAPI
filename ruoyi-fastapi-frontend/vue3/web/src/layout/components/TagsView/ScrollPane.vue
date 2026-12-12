<style lang="scss" scoped>
.scroll-container { position: relative; overflow: hidden; width: 100%; white-space: nowrap; }
.scroll-container :deep(.el-scrollbar__bar) { bottom: 0px; }
.scroll-container :deep(.el-scrollbar__wrap) { display: flex; height: 34px; align-items: center; }
</style>

<template>
  <el-scrollbar
    ref="scrollContainer"
    class="scroll-container"
    :vertical="false"
    @wheel.prevent="handleScroll">
    <slot />
  </el-scrollbar>
</template>

<script>
/**
 * 组件名称：ScrollPane
 * 功能说明：布局 / 组件 / 页签查看 / 滚动Pane组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 变量说明：
 * @data {Number} tagAndTagSpacing - 标签并且标签Spacing
 * @data {Object} tagsViewStore    - 页签查看状态仓库
 *
 * 事件说明：
 * @event emitScroll     - Emit滚动
 * @event smoothScrollTo - Smooth滚动目标
 * @event handleScroll   - 处理滚动
 * @event moveToTarget   - Move目标目标
 * @event scrollToStart  - 滚动目标起始
 * @event scrollToEnd    - 滚动目标结束
 * @event getScrollState - 获取滚动状态
 *
 * 插槽说明：
 * @slot default - 默认内容
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import useTagsViewStore from '@/store/modules/tagsView'
export default
{
  emits: ['scroll', 'update-arrows'],
  expose: ['moveToTarget', 'scrollToStart', 'scrollToEnd', 'getScrollState'],
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.tagAndTagSpacing = 4
    componentData.tagsViewStore = useTagsViewStore()
    return componentData
  },
  computed:
  {
    /**
     * 滚动容器
     * @returns {unknown} 当前处理结果
     */
    scrollWrapper()
    {
      return this.$refs.scrollContainer.$refs.wrapRef
    },
    /**
     * 已访问页面
     * @returns {unknown} 当前处理结果
     */
    visitedViews()
    {
      return this.tagsViewStore.visitedViews
    },
  },
  /**
   * 处理组件挂载
   */
  mounted()
  {
    this.scrollWrapper.addEventListener('scroll', this.emitScroll, true)
  },
  /**
   * 在组件卸载前清理资源
   */
  beforeUnmount()
  {
    this.scrollWrapper.removeEventListener('scroll', this.emitScroll)
  },
  methods:
  {
    /**
     * Emit滚动
     */
    emitScroll()
    {
      this.$emit('scroll')
      this.$emit('update-arrows')
    },
    /**
     * Smooth滚动目标
     * @param {Object} target - 目标
     */
    smoothScrollTo(target)
    {
      const $scrollWrapper = this.scrollWrapper
      const start = $scrollWrapper.scrollLeft
      const distance = target - start
      const duration = 300
      let startTime = null
      /**
       * Ease
       * @param {unknown} t - T
       * @param {unknown} b - B
       * @param {unknown} c - C
       * @param {unknown} d - D
       * @returns {unknown} 当前处理结果
       */
      function ease(t, b, c, d)
      {
        t /= d / 2
        if (t < 1) return (c / 2) * t * t + b
        t--
        return (-c / 2) * (t * (t - 2) - 1) + b
      }
      /**
       * 步骤
       * @param {unknown} timestamp - Timestamp
       */
      function step(timestamp)
      {
        if (!startTime) startTime = timestamp
        const elapsed = timestamp - startTime
        $scrollWrapper.scrollLeft = ease(elapsed, start, distance, duration)
        if (elapsed < duration)
        {
          requestAnimationFrame(step)
        }
        else
        {
          $scrollWrapper.scrollLeft = target
          this.$emit('update-arrows')
        }
      }
      requestAnimationFrame(step)
    },
    /**
     * 处理滚动
     * @param {unknown} e - E
     */
    handleScroll(e)
    {
      const eventDelta = e.wheelDelta || -e.deltaY * 40
      const $scrollWrapper = this.scrollWrapper
      $scrollWrapper.scrollLeft = $scrollWrapper.scrollLeft + eventDelta / 4
      this.$emit('update-arrows')
    },
    /**
     * Move目标目标
     * @param {unknown} currentTag - 当前标签
     */
    moveToTarget(currentTag)
    {
      const $container = this.$refs.scrollContainer.$el
      const $containerWidth = $container.offsetWidth
      const $scrollWrapper = this.scrollWrapper
      let firstTag = null
      let lastTag = null
      if (this.visitedViews.length > 0)
      {
        firstTag = this.visitedViews[0]
        lastTag = this.visitedViews[this.visitedViews.length - 1]
      }
      if (firstTag === currentTag)
      {
        this.smoothScrollTo(0)
      }
      else if (lastTag === currentTag)
      {
        this.smoothScrollTo($scrollWrapper.scrollWidth - $containerWidth)
      }
      else
      {
        const tagListDom = document.getElementsByClassName('tags-view-item')
        const currentIndex = this.visitedViews.findIndex((item) => item === currentTag)
        let prevTag = null
        let nextTag = null
        for (const k in tagListDom)
        {
          if (k !== 'length' && Object.hasOwnProperty.call(tagListDom, k))
          {
            if (tagListDom[k].dataset.path === this.visitedViews[currentIndex - 1].path)
            {
              prevTag = tagListDom[k]
            }
            if (tagListDom[k].dataset.path === this.visitedViews[currentIndex + 1].path)
            {
              nextTag = tagListDom[k]
            }
          }
        }
        const afterNextTagOffsetLeft =
          nextTag.offsetLeft + nextTag.offsetWidth + this.tagAndTagSpacing
        const beforePrevTagOffsetLeft = prevTag.offsetLeft - this.tagAndTagSpacing
        if (afterNextTagOffsetLeft > $scrollWrapper.scrollLeft + $containerWidth)
        {
          this.smoothScrollTo(afterNextTagOffsetLeft - $containerWidth)
        }
        else if (beforePrevTagOffsetLeft < $scrollWrapper.scrollLeft)
        {
          this.smoothScrollTo(beforePrevTagOffsetLeft)
        }
      }
    },
    /**
     * 滚动目标起始
     */
    scrollToStart()
    {
      this.smoothScrollTo(0)
    },
    /**
     * 滚动目标结束
     */
    scrollToEnd()
    {
      const $scrollWrapper = this.scrollWrapper
      this.smoothScrollTo($scrollWrapper.scrollWidth - $scrollWrapper.clientWidth)
    },
    /**
     * 获取滚动状态
     * @returns {Object} 处理后得到的对象
     */
    getScrollState()
    {
      const $scrollWrapper = this.scrollWrapper
      return {
        canLeft: $scrollWrapper.scrollLeft > 0,
        canRight:
          $scrollWrapper.scrollLeft < $scrollWrapper.scrollWidth - $scrollWrapper.clientWidth - 1,
      }
    },
  },
}
</script>
