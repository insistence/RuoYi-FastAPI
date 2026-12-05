<template>
  <div class="app-container server-monitor">
    <MonitorStatus
      v-if="loading || failed"
      :failed="failed"
      :error-text="$t('monitor:serverLoadError')"
      @retry="reload"
    />
    <el-row
      v-else
      :gutter="10"
    >
      <el-col
        :xs="24"
        :sm="12"
        class="card-box"
      >
        <el-card>
          <template #header
            ><Cpu style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">CPU</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%"
            >
              <thead>
                <tr>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:property') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:value') }}</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:cPUCores') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.cpu?.cpuNum) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:userCPUUsage') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.cpu?.used, '%') }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:systemCPUUsage') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.cpu?.sys, '%') }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:idleCPU') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.cpu?.free, '%') }}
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
            ><Tickets style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{ $t('monitor:memory') }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%"
            >
              <thead>
                <tr>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:property') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:memory') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf"><div class="cell">Python</div></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:totalMemory') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.mem?.total) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.total) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:usedMemoryLabel') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.mem?.used) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.used) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:availableMemory') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.mem?.free) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.free) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:usage') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div
                      class="cell"
                      :class="{ 'text-danger': Number(server.mem?.usage) > 80 }"
                    >
                      {{ metricValue(server.mem?.usage, '%') }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div
                      class="cell"
                      :class="{ 'text-danger': Number(server.py?.usage) > 80 }"
                    >
                      {{ metricValue(server.py?.usage, '%') }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col
        :span="24"
        class="card-box"
      >
        <el-card>
          <template #header
            ><Monitor style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{
              $t('monitor:serverInformation')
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
                    <div class="cell">{{ $t('monitor:serverName') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.sys?.computerName) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:operatingSystem') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.sys?.osName) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:serverIP') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.sys?.computerIp) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:systemArchitecture') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.sys?.osArch) }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col
        :span="24"
        class="card-box"
      >
        <el-card>
          <template #header
            ><CoffeeCup style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{
              $t('monitor:pythonInterpreter')
            }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%; table-layout: fixed"
            >
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:pythonName') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.name) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:pythonVersion') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.version) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:startedAt') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(parseTime(server.py?.startTime)) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:uptime') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.runTime) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td
                    colspan="1"
                    class="el-table__cell is-leaf"
                  >
                    <div class="cell">{{ $t('monitor:installationPath') }}</div>
                  </td>
                  <td
                    colspan="3"
                    class="el-table__cell is-leaf"
                  >
                    <div class="cell">
                      {{ metricValue(server.py?.home) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td
                    colspan="1"
                    class="el-table__cell is-leaf"
                  >
                    <div class="cell">{{ $t('monitor:projectPath') }}</div>
                  </td>
                  <td
                    colspan="3"
                    class="el-table__cell is-leaf"
                  >
                    <div class="cell">
                      {{ metricValue(server.sys?.userDir) }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <el-col
        :span="24"
        class="card-box"
      >
        <el-card>
          <template #header
            ><MessageBox style="width: 1em; height: 1em; vertical-align: middle" />
            <span style="vertical-align: middle">{{ $t('monitor:diskStatus') }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%"
            >
              <thead>
                <tr>
                  <th class="el-table__cell el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:mountPath') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:fileSystem') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:volumeName') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:totalSize') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:availableSpace') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:usedSpace') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:usedPercentage') }}</div>
                  </th>
                </tr>
              </thead>
              <tbody v-if="server.sysFiles">
                <tr
                  v-for="(sysFile, index) in server.sysFiles"
                  :key="index"
                >
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ metricValue(sysFile.dirName) }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ metricValue(sysFile.sysTypeName) }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ metricValue(sysFile.typeName) }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ metricValue(sysFile.total) }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ metricValue(sysFile.free) }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ metricValue(sysFile.used) }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div
                      class="cell"
                      :class="{ 'text-danger': Number(sysFile.usage) > 80 }"
                    >
                      {{ metricValue(sysFile.usage, '%') }}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { getServer } from '@/api/monitor/server'
import type { ServerMonitor } from '@/types/api/monitor/server.types'
import MonitorStatus, { useMonitorReadout } from '../MonitorStatus.vue'
import { metricValue } from '../metrics'

const { data, loading, failed, reload } = useMonitorReadout(getServer)
const server = computed<Partial<ServerMonitor>>(() => data.value ?? {})
</script>

<style scoped>
@media (max-width: 767px) {
  .server-monitor:has(> .el-row) {
    padding: var(--workspace-inset);
  }
}
</style>
