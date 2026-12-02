<template>
  <div class="analytics-page">
    <h1 class="an-sr-only">{{ t('analytics:dashboardTitle') }}</h1>
    <section
      v-if="state === 'loading'"
      class="an-panel"
      role="status"
      :aria-label="t('analytics:loading')"
    >
      <el-skeleton
        animated
        :rows="4"
      />
    </section>
    <section
      v-else-if="state === 'error'"
      class="an-panel an-error"
      role="alert"
    >
      <span>{{ t('analytics:error') }}</span>
      <el-button @click="load">{{ t('common:retry') }}</el-button>
    </section>
    <template v-else>
      <div class="analytics-metrics">
        <section
          v-for="metric in metrics"
          :key="metric.title"
          class="an-panel an-metric"
        >
          <h2>{{ metric.title }}</h2>
          <div class="an-value">
            <strong>{{ formatNumber(metric.value) }}</strong>
            <a-icon
              :type="metric.icon"
              theme="twoTone"
              class="an-glyph"
              :style="{ color: metric.color }"
              aria-hidden="true"
            />
          </div>
          <div class="an-metric-foot">
            <span>{{ metric.label }}</span
            ><span>{{ metric.detail }}</span>
          </div>
        </section>
      </div>
      <section class="an-panel an-trend">
        <header class="an-heading">
          <div>
            <h2>{{ t('analytics:activity') }}</h2>
            <p>{{ t('analytics:sampleContext', { size: rows.length }) }}</p>
          </div>
          <div
            class="an-period"
            role="group"
            :aria-label="t('analytics:period')"
          >
            <button
              v-for="period in periods"
              :key="period.value"
              type="button"
              :aria-pressed="days === period.value"
              @click="days = period.value"
            >
              {{ period.label }}
            </button>
          </div>
        </header>
        <template v-if="hasActivity">
          <div class="an-legend">
            <span><i :style="{ color: palette[0] }" />{{ t('analytics:allSeries') }}</span>
            <span><i :style="{ color: palette[1] }" />{{ t('analytics:successful') }}</span>
          </div>
          <AnalyticsChart
            :option="trend"
            :label="t('analytics:activity')"
            :height="250"
          />
          <table
            class="an-sr-only"
            :aria-label="t('analytics:activity')"
          >
            <thead>
              <tr>
                <td />
                <th scope="col">{{ t('analytics:allSeries') }}</th>
                <th scope="col">{{ t('analytics:successful') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="day in daily"
                :key="day.date"
              >
                <th scope="row">{{ day.date }}</th>
                <td>{{ day.total ?? '—' }}</td>
                <td>{{ day.success ?? '—' }}</td>
              </tr>
            </tbody>
          </table>
        </template>
        <div
          v-else
          class="an-chart-empty"
        >
          <el-empty
            :image-size="56"
            :description="t('analytics:noActivity')"
          />
        </div>
      </section>
      <div class="analytics-details">
        <section class="an-panel">
          <h2>{{ t('analytics:browsers') }}</h2>
          <div
            v-if="browsers.length"
            class="an-browser-data"
          >
            <div class="an-donut">
              <AnalyticsChart
                :option="donut"
                :label="t('analytics:browsers')"
                :height="143"
              />
              <div class="an-donut-label">
                <strong>{{ formatNumber(rows.length) }}</strong
                ><span>{{ t('analytics:allBrowsers') }}</span>
              </div>
            </div>
            <ul class="an-browser-list">
              <li
                v-for="(item, i) in browsers"
                :key="i"
              >
                <i :style="{ backgroundColor: palette[i] }" /><span :title="item.name">{{
                  item.name
                }}</span
                ><b>{{ formatNumber(item.value) }}</b>
              </li>
            </ul>
          </div>
          <el-empty
            v-else
            :image-size="48"
            :description="t('analytics:empty')"
          />
        </section>
        <section class="an-panel">
          <h2>{{ t('analytics:operatingSystems') }}</h2>
          <ul
            v-if="systems.length"
            class="an-systems"
          >
            <li
              v-for="(item, i) in systems"
              :key="i"
            >
              <div>
                <span>{{ item.name }}</span
                ><b>{{ rate(item.value) }}</b>
              </div>
              <div class="an-track">
                <i
                  :style="{
                    width: (100 * item.value) / rows.length + '%',
                    backgroundColor: palette[i],
                  }"
                />
              </div>
            </li>
          </ul>
          <el-empty
            v-else
            :image-size="48"
            :description="t('analytics:empty')"
          />
        </section>
        <section class="an-panel">
          <h2>{{ t('analytics:latest') }}</h2>
          <ul
            v-if="rows.length"
            class="an-recent"
          >
            <li
              v-for="(row, index) in rows.slice(0, 4)"
              :key="row.infoId || index"
            >
              <div class="an-user">
                <strong :title="row.userName || t('analytics:unknown')">{{
                  row.userName || t('analytics:unknown')
                }}</strong>
                <time :datetime="row.loginTime || undefined">{{
                  formatBusinessTime(row.loginTime, 'MM-DD HH:mm') || '—'
                }}</time>
              </div>
              <span :class="statusDisplay(row.status).class">{{
                statusDisplay(row.status).label
              }}</span>
            </li>
          </ul>
          <el-empty
            v-else
            :image-size="48"
            :description="t('analytics:empty')"
          />
        </section>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { Icon as AIcon } from 'ant-design-vue'
import type { EChartsOption, LineSeriesOption } from 'echarts'
import { list as listSignIns } from '@/api/monitor/logininfor'
import { localeState, t } from '@/i18n/adapter'
import { formatNumber } from '@/i18n/numbers'
import type { Logininfor } from '@/types/api/monitor/log.types'
import { formatBusinessTime } from '@/utils/time'
import AnalyticsChart from './AnalyticsChart.vue'
import { getCoverage, getDailyActivity } from './sign-in-stats'
import { observeChartTheme, readChartTheme } from './chartTheme'

const colors = shallowRef(readChartTheme())
const palette = computed(() => colors.value.palette)
let stopTheme: (() => void) | undefined
const rows = shallowRef<Logininfor[]>([])
const total = ref(0)
const state = ref<'loading' | 'ready' | 'error'>('loading')
const days = ref(14)
let mounted = true

async function load() {
  state.value = 'loading'
  try {
    const response = await listSignIns({
      pageNum: 1,
      pageSize: 100,
      orderByColumn: 'loginTime',
      isAsc: 'descending',
    })
    if (!mounted) return
    rows.value = response.rows ?? []
    total.value = response.total
    state.value = 'ready'
  } catch {
    if (mounted) state.value = 'error'
  }
}

onMounted(() => {
  stopTheme = observeChartTheme((theme) => {
    colors.value = theme
  })
  load()
})
onBeforeUnmount(() => {
  stopTheme?.()
  mounted = false
})

const periods = computed(() => [
  { value: 7, label: t('analytics:seven') },
  { value: 14, label: t('analytics:fourteen') },
])
const daily = computed(() => getDailyActivity(rows.value, total.value, days.value))
const hasActivity = computed(() => daily.value.some((day) => day.total))
const browsers = computed(() =>
  getCoverage(rows.value, 'browser', t('analytics:unknown'), t('analytics:other'))
)
const systems = computed(() =>
  getCoverage(rows.value, 'os', t('analytics:unknown'), t('analytics:other'))
)
const percent = computed(
  () => new Intl.NumberFormat(localeState.locale, { style: 'percent', maximumFractionDigits: 1 })
)
function rate(count: number) {
  return rows.value.length ? percent.value.format(count / rows.value.length) : '—'
}
function statusDisplay(status: Logininfor['status']) {
  switch (String(status)) {
    case '0':
      return { class: 'an-pass', label: t('analytics:ok') }
    case '1':
      return { class: 'an-fail', label: t('analytics:denied') }
    default:
      return { class: '', label: t('analytics:unknown') }
  }
}
const metrics = computed(() => {
  const successes = rows.value.filter((row) => String(row.status) === '0')
  const failed = rows.value.filter((row) => String(row.status) === '1').length
  const accounts = new Set(successes.map((row) => row.userName?.trim()).filter(Boolean))
  return [
    {
      title: t('analytics:records'),
      value: total.value,
      icon: 'profile',
      color: 'var(--ui-category-blue)',
      label: t('analytics:allTime'),
      detail: t('analytics:allRecords'),
    },
    {
      title: t('analytics:successful'),
      value: successes.length,
      icon: 'check-circle',
      color: 'var(--ui-category-green)',
      label: t('analytics:successRate'),
      detail: rate(successes.length),
    },
    {
      title: t('analytics:failed'),
      value: failed,
      icon: 'alert',
      color: 'var(--ui-category-amber)',

      label: t('analytics:failureRate'),
      detail: rate(failed),
    },
    {
      title: t('analytics:active'),
      value: accounts.size,
      icon: 'idcard',
      color: 'var(--ui-category-purple)',
      label: t('analytics:activeSource'),
      detail: t('analytics:sample', { size: rows.value.length }),
    },
  ]
})

function line(name: string, key: 'total' | 'success', color: string): LineSeriesOption {
  return {
    name,
    type: 'line',
    smooth: 0.3,
    smoothMonotone: 'x',
    showSymbol: false,
    symbol: 'circle',
    symbolSize: 6,
    lineStyle: { width: 2.5, type: key === 'total' ? 'solid' : 'dashed' },
    itemStyle: { color },
    areaStyle: key === 'total' ? { color, opacity: 0.12 } : undefined,
    data: daily.value.map((day) => day[key]),
  }
}
const trend = computed<EChartsOption>(() => ({
  animation: false,
  grid: { top: 14, bottom: 25, left: 34, right: 18 },
  tooltip: {
    trigger: 'axis',
    renderMode: 'richText',
    confine: true,
    backgroundColor: colors.value.surface,
    borderColor: colors.value.grid,
    textStyle: { color: colors.value.ink },
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: daily.value.map((day) => day.date.slice(5)),
    axisTick: { show: false },
    axisLine: { show: false },
    axisLabel: { color: colors.value.axis, hideOverlap: true },
  },
  yAxis: {
    type: 'value',
    minInterval: 1,
    splitNumber: 4,
    axisLabel: { color: colors.value.axis },
    splitLine: { lineStyle: { color: colors.value.grid, type: 'dashed' } },
  },
  series: [
    line(t('analytics:allSeries'), 'total', palette.value[0]),
    line(t('analytics:successful'), 'success', palette.value[1]),
  ],
}))
const donut = computed<EChartsOption>(() => ({
  animation: false,
  color: palette.value,
  tooltip: {
    trigger: 'item',
    renderMode: 'richText',
    confine: true,
    backgroundColor: colors.value.surface,
    borderColor: colors.value.grid,
    textStyle: { color: colors.value.ink },
  },
  series: [
    {
      type: 'pie',
      radius: ['68%', '91%'],
      center: ['50%', '50%'],
      label: { show: false },
      labelLine: { show: false },
      itemStyle: { borderColor: colors.value.surface, borderWidth: 2, borderRadius: 3 },
      data: browsers.value,
    },
  ],
}))
</script>

<style src="./analytics.css"></style>
