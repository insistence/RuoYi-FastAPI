<template>
  <div class="app-container">
    <MonitorStatus
      v-if="loading || failed"
      :failed="failed"
      :error-text="$t('monitor:cacheLoadError')"
      @retry="reload"
    />
    <el-row
      v-else
      :gutter="10"
    >
      <el-col
        :span="24"
        class="card-box"
      >
        <el-card>
          <template #header
            ><i
              aria-hidden="true"
              class="el-icon-monitor"
            ></i>
            <span style="vertical-align: middle">{{ $t('common:basicInfo') }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%"
            >
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.redisVersion') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.redis_version) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.runMode') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{
                        info.redis_mode == null
                          ? '—'
                          : info.redis_mode == 'standalone'
                            ? $t('monitor:expression.standalone')
                            : $t('monitor:expression.cluster')
                      }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.port') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.tcp_port) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.clients') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.connected_clients) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.uptimeDays') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.uptime_in_days) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:usedMemory') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.used_memory_human) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.cPUUsage') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ fixedMetric(info.used_cpu_user_children) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.memoryConfiguration') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.maxmemory_human) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.aOFEnabled') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{
                        String(info.aof_enabled) === '0'
                          ? $t('common:no')
                          : String(info.aof_enabled) === '1'
                            ? $t('common:yes')
                            : '—'
                      }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.rDBSuccessful') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.rdb_last_bgsave_status) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.keyCount') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(cache.dbSize) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.networkInOut') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.instantaneous_input_kbps, ' kB/s') }} /
                      {{ metricValue(info.instantaneous_output_kbps, ' kB/s') }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col
        :xs="24"
        :sm="12"
        class="card-box"
      >
        <el-card>
          <template #header
            ><i
              aria-hidden="true"
              class="el-icon-pie-chart"
            ></i>
            <span style="vertical-align: middle">{{
              $t('monitor:messages.commandStatistics')
            }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <div
              v-if="cache.commandStats?.length"
              ref="commandstats"
              style="height: 420px"
            />
            <p v-else>{{ $t('monitor:noMetrics') }}</p>
          </div>
        </el-card>
      </el-col>

      <el-col
        :xs="24"
        :sm="12"
        class="card-box"
      >
        <el-card>
          <template #header
            ><i
              aria-hidden="true"
              class="el-icon-odometer"
            ></i>
            <span style="vertical-align: middle">{{
              $t('monitor:messages.memoryInformation')
            }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <div
              v-if="Number.isFinite(memory)"
              ref="usedmemory"
              style="height: 420px"
            />
            <p v-else>{{ $t('monitor:noMetrics') }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { t, localeState } from '@/i18n/adapter'
import { getCache } from '@/api/monitor/cache'
import store from '@/store'
import { readChartTheme } from '@/views/dashboard/chartTheme'
import MonitorStatus from '../MonitorStatus.vue'
import { useMonitorReadout } from '../useMonitorReadout'
import { metricValue, fixedMetric } from '../metrics'
import * as echarts from 'echarts'

export default defineComponent({
  name: 'Cache',
  components: { MonitorStatus },
  setup() {
    const locale = computed(() => localeState.locale)
    const dark = computed(() => store.state.settings.isDark)
    const { data, loading, failed, reload } = useMonitorReadout(getCache)
    const cache = computed(() => data.value ?? {})
    const info = computed(() => cache.value.info ?? {})
    const memory = computed(() => Number.parseFloat(String(info.value.used_memory_human ?? '')))
    const commandstats = ref<HTMLElement | null>(null)
    const usedmemory = ref<HTMLElement | null>(null)
    function renderCharts() {
      const theme = readChartTheme()
      const tooltip = {
        backgroundColor: theme.surface,
        borderColor: theme.grid,
        textStyle: { color: theme.ink },
      }
      if (commandstats.value) {
        const commandsChart =
          echarts.getInstanceByDom(commandstats.value) ||
          echarts.init(commandstats.value, 'macarons')
        commandsChart.setOption({
          color: theme.palette,
          textStyle: { color: theme.ink },
          tooltip: {
            ...tooltip,
            trigger: 'item',
            formatter: '{a} <br/>{b} : {c} ({d}%)',
          },
          series: [
            {
              get name() {
                return t('monitor:messages.command')
              },
              type: 'pie',
              label: { color: theme.ink },
              roseType: 'radius',
              radius: [15, 95],
              center: ['50%', '38%'],
              data: cache.value.commandStats ?? [],
              animationEasing: 'cubicInOut',
              animationDuration: 1000,
            },
          ],
        })
      }
      if (!usedmemory.value) return
      const usedmemoryInstance =
        echarts.getInstanceByDom(usedmemory.value) || echarts.init(usedmemory.value, 'macarons')
      usedmemoryInstance.setOption({
        textStyle: { color: theme.ink },
        tooltip: {
          ...tooltip,
          formatter: '{b} <br/>{a} : ' + info.value.used_memory_human,
        },
        series: [
          {
            get name() {
              return t('monitor:messages.peak')
            },
            type: 'gauge',
            axisLabel: { color: theme.axis },
            title: { color: theme.ink },
            min: 0,
            max: 1000,
            detail: {
              color: theme.ink,
              formatter: String(info.value.used_memory_human ?? ''),
            },
            data: [
              {
                value: memory.value,
                get name() {
                  return t('monitor:messages.memoryUsage')
                },
              },
            ],
          },
        ],
      })
    }

    function resizeCharts() {
      if (commandstats.value) echarts.getInstanceByDom(commandstats.value)?.resize()
      if (usedmemory.value) echarts.getInstanceByDom(usedmemory.value)?.resize()
    }

    watch([data, loading, locale, dark], renderCharts, { flush: 'post' })
    onMounted(() => window.addEventListener('resize', resizeCharts))
    onBeforeUnmount(() => {
      window.removeEventListener('resize', resizeCharts)
      if (commandstats.value) echarts.getInstanceByDom(commandstats.value)?.dispose()
      if (usedmemory.value) echarts.getInstanceByDom(usedmemory.value)?.dispose()
    })
    return {
      cache,
      info,
      memory,
      commandstats,
      usedmemory,
      metricValue,
      fixedMetric,
      loading,
      failed,
      reload,
    }
  },
})
</script>
