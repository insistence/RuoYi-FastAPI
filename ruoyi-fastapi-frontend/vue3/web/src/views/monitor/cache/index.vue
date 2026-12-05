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
            ><Monitor style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{
              $t('system:basicInformation')
            }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%"
            >
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:redisVersion') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.redis_version) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:runMode') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{
                        info.redis_mode == null
                          ? '—'
                          : info.redis_mode == 'standalone'
                            ? $t('monitor:standalone')
                            : $t('monitor:cluster')
                      }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:port') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.tcp_port) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:clients') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.connected_clients) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:uptimeDays') }}</div>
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
                    <div class="cell">{{ $t('monitor:cPUUsage') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ fixedMetric(info.used_cpu_user_children) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:memoryConfiguration') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.maxmemory_human) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:aOFEnabled') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{
                        String(info.aof_enabled) === '0'
                          ? $t('system:no')
                          : String(info.aof_enabled) === '1'
                            ? $t('system:yes')
                            : '—'
                      }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:rDBSuccessful') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(info.rdb_last_bgsave_status) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:keyCount') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(cache.dbSize) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:networkInOut') }}</div>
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
            ><PieChart style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{
              $t('monitor:commandStatistics')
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
            ><Odometer style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{
              $t('monitor:memoryInformation')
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

<script setup lang="ts" name="Cache">
import { t, useI18n } from '@/i18n/adapter'
import { getCache } from '@/api/monitor/cache'
import MonitorStatus, { useMonitorReadout } from '../MonitorStatus.vue'
import { metricValue, fixedMetric } from '../metrics'
import * as echarts from 'echarts'

const { locale } = useI18n()
const { data, loading, failed, reload } = useMonitorReadout(getCache)
const cache = computed(() => data.value ?? {})
const info = computed(() => cache.value.info ?? {})
const memory = computed(() => Number.parseFloat(String(info.value.used_memory_human ?? '')))
const commandstats = ref<HTMLElement | null>(null)
const usedmemory = ref<HTMLElement | null>(null)
function renderCharts() {
  if (commandstats.value) {
    const commandstatsIntance =
      echarts.getInstanceByDom(commandstats.value) || echarts.init(commandstats.value, 'macarons')
    commandstatsIntance.setOption({
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b} : {c} ({d}%)',
      },
      series: [
        {
          get name() {
            return t('monitor:command')
          },
          type: 'pie',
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
    tooltip: {
      formatter: '{b} <br/>{a} : ' + info.value.used_memory_human,
    },
    series: [
      {
        get name() {
          return t('monitor:peak')
        },
        type: 'gauge',
        min: 0,
        max: 1000,
        detail: {
          formatter: String(info.value.used_memory_human ?? ''),
        },
        data: [
          {
            value: memory.value,
            get name() {
              return t('monitor:memoryUsage')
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

watch([data, loading, locale], renderCharts, { flush: 'post' })
onMounted(() => window.addEventListener('resize', resizeCharts))
onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts)
  if (commandstats.value) echarts.getInstanceByDom(commandstats.value)?.dispose()
  if (usedmemory.value) echarts.getInstanceByDom(usedmemory.value)?.dispose()
})
</script>
