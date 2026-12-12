<style lang="scss" scoped>
.preview-error { color: var(--el-color-danger); }
</style>

<template>
  <div class="popup-result" :aria-busy="loading">
    <p class="title">最近 5 次运行时间（{{ resultTimeZone }}）</p>
    <p
      class="preview-error"
      v-if="errorMessage"
      role="alert">
      {{ errorMessage }}
    </p>
    <ul
      class="popup-result-scroll"
      v-else
      aria-live="polite">
      <li v-if="loading">正在获取运行时间…</li>
      <li v-else-if="!resultList.length">没有未来执行时间</li>
      <li
        :key="item"
        v-else
        v-for="item in resultList">
        {{ formatBusinessTime(item, 'YYYY-MM-DD HH:mm:ss Z', resultTimeZone) }}
      </li>
    </ul>
  </div>
</template>

<script>
/**
 * 组件名称：result
 * 功能说明：组件 / 定时表达式 / 结果组件
 * 研发时间：2026/12/12（本次规范整理）
 * 研发人员：原项目研发人员（原文件未记录）
 *
 * 参数说明：
 * @prop {String} ex       - Ex
 * @prop {String} timeZone - 时间时区
 *
 * 变量说明：
 * @data {Object}   runtimeState       - 保存定时器、外部实例等无需响应式代理的运行资源
 * @data {Array}    resultList         - 结果列表
 * @data {unknown}  resultTimeZone     - 结果时间时区
 * @data {Boolean}  loading            - 加载状态
 * @data {String}   errorMessage       - 错误消息
 * @data {Function} formatBusinessTime - 模板使用的格式化业务时间
 *
 * 插槽说明：
 */

/**
 * 修改时间       人员        说明
 * 2026/12/12     郑朝军       转换 Options API，统一组件结构并补充编码规范注释。
 * 2026/12/12     Codex       复核函数换行、注释及模板和样式格式，保持业务逻辑。
 */
import { previewJob } from '@/api/monitor/job'
import { formatBusinessTime } from '@/utils/time'
export default
{
  props:
  {
    ex: { type: String, default: '' },
    timeZone: { type: String, required: true },
  },
  /**
   * 初始化组件状态、配置和依赖
   * @returns {Object} 当前组件使用的状态与配置
   */
  data()
  {
    const componentData = reactive({})
    componentData.runtimeState = markRaw({})
    componentData.resultList = []
    componentData.resultTimeZone = this.$props.timeZone
    componentData.loading = false
    componentData.errorMessage = ''
    componentData.runtimeState.previewRequestSequence = 0
    componentData.formatBusinessTime = formatBusinessTime
    return componentData
  },
  computed:
  {
    /**
     * 提供 [$props.ex, $props.timeZone] 的监听值
     * @returns {Array} 处理后得到的列表
     */
    watchSource1()
    {
      return [this.$props.ex, this.$props.timeZone]
    },
  },
  watch:
  {
    watchSource1:
    {
      /**
       * 响应 [$props.ex, $props.timeZone] 变化并执行对应处理
       * @param {unknown} newValue - 新值
       * @param {unknown} oldValue - 原值
       * @param {Function} onCleanup - 响应清理
       * @returns {unknown} 当前处理结果
       */
      handler(newValue, oldValue, onCleanup)
      {
        return (([expression, timeZone], _, onCleanup) =>
        {
          const requestId = ++this.runtimeState.previewRequestSequence
          const controller = new AbortController()
          this.loading = true
          this.errorMessage = ''
          this.resultList = []
          this.resultTimeZone = timeZone
          const timer = setTimeout(async () =>
          {
            try
            {
              const response = await previewJob(
                {
                  cronExpression: expression,
                  timeZone,
                  count: 5,
                },
                controller.signal
              )
              if (requestId !== this.runtimeState.previewRequestSequence)
              {
                return
              }
              this.resultList = response.data.nextRunTimes
              this.resultTimeZone = response.data.timeZone
            }
            catch (error)
            {
              if (
                requestId !== this.runtimeState.previewRequestSequence ||
                controller.signal.aborted
              )
              {
                return
              }
              this.errorMessage = error.message || '无法获取运行时间，请稍后重试'
            }
            finally
            {
              if (requestId === this.runtimeState.previewRequestSequence)
              {
                this.loading = false
              }
            }
          }, 300)
          onCleanup(() =>
          {
            clearTimeout(timer)
            controller.abort()
          })
        })(newValue, oldValue, onCleanup)
      },
      immediate: true,
    },
  },
}
</script>
