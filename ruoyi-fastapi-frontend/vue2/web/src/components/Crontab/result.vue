<template>
  <div
    class="popup-result"
    :aria-busy="loading"
  >
    <p class="title">{{ $t('components:cron.nextRunsInZone', { zone: resultTimeZone }) }}</p>
    <ul
      class="popup-result-scroll"
      aria-live="polite"
    >
      <li
        v-if="errorMessage"
        class="preview-error"
        role="alert"
      >
        {{ errorMessage }}
      </li>
      <li v-else-if="loading">{{ $t('components:cron.calculating') }}</li>
      <template v-else>
        <li
          v-for="item in resultList"
          :key="item"
        >
          {{ formatBusinessTime(item, 'YYYY-MM-DD HH:mm:ss Z', resultTimeZone) }}
        </li>
        <li v-if="!resultList.length">{{ $t('components:cron.noFutureRuns') }}</li>
      </template>
    </ul>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { t } from '@/i18n/adapter'

import { previewJob } from '@/api/monitor/job'
import { formatBusinessTime } from '@/utils/time'

export default defineComponent({
  name: 'crontab-result',
  props: {
    ex: { type: String, default: '' },
    timeZone: { type: String, required: true },
  },
  data() {
    return {
      resultList: [] as string[],
      previewTimer: undefined as ReturnType<typeof setTimeout> | undefined,
      previewController: null as AbortController | null,
      previewRequestSequence: 0,
      resultTimeZone: this.timeZone,
      loading: false,
      errorMessage: '',
    }
  },
  computed: {
    previewInput() {
      return [this.ex, this.timeZone]
    },
  },
  watch: {
    previewInput: {
      handler: 'loadPreview',
      immediate: true,
    },
  },
  beforeDestroy() {
    this.cancelPreview()
  },
  methods: {
    formatBusinessTime,
    /** 取消防抖计时和请求，让过期响应不再更新组件。 */
    cancelPreview() {
      clearTimeout(this.previewTimer)
      if (this.previewController) this.previewController.abort()
      this.previewRequestSequence++
    },
    /** 表达式或时区变化后重新预览，销毁时释放请求。 */
    loadPreview([expression, timeZone]: string[]) {
      this.cancelPreview()
      const requestId = this.previewRequestSequence
      const controller = new AbortController()
      this.previewController = controller
      this.loading = true
      this.errorMessage = ''
      this.resultList = []
      this.resultTimeZone = timeZone
      this.previewTimer = setTimeout(async () => {
        try {
          const response = await previewJob(
            { cronExpression: expression, timeZone, count: 5 },
            controller.signal
          )
          if (requestId !== this.previewRequestSequence) return
          this.resultList = response.data.nextRunTimes
          this.resultTimeZone = response.data.timeZone
        } catch (error) {
          if (requestId !== this.previewRequestSequence || controller.signal.aborted) return
          this.errorMessage =
            (error instanceof Error && error.message) ||
            t('components:cron.unableToGetScheduledTimesTryAgainLater')
        } finally {
          if (requestId === this.previewRequestSequence) this.loading = false
        }
      }, 300)
    },
  },
})
</script>

<style scoped>
.preview-error {
  color: #f56c6c;
}
</style>
