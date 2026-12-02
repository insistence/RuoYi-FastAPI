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
            ><i
              aria-hidden="true"
              class="el-icon-cpu"
            ></i>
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
                    <div class="cell">{{ $t('monitor:messages.property') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.value') }}</div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.cPUCores') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.cpu?.cpuNum) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.userCPUUsage') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.cpu?.used, '%') }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.systemCPUUsage') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.cpu?.sys, '%') }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.idleCPU') }}</div>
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
            ><i
              aria-hidden="true"
              class="el-icon-tickets"
            ></i>
            <span style="vertical-align: middle">{{
              $t('monitor:messages.memory')
            }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%"
            >
              <thead>
                <tr>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.property') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.memory') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf"><div class="cell">Python</div></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.totalMemory') }}</div>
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
                    <div class="cell">{{ $t('monitor:messages.usedMemory') }}</div>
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
                    <div class="cell">{{ $t('monitor:messages.availableMemory') }}</div>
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
                    <div class="cell">{{ $t('monitor:messages.usage') }}</div>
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
            ><i
              aria-hidden="true"
              class="el-icon-monitor"
            ></i>
            <span style="vertical-align: middle">{{
              $t('monitor:messages.serverInformation')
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
                    <div class="cell">{{ $t('monitor:messages.serverName') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.sys?.computerName) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:server.os') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.sys?.osName) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.serverIP') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.sys?.computerIp) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.systemArchitecture') }}</div>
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
            ><i
              aria-hidden="true"
              class="el-icon-coffee-cup"
            ></i>
            <span style="vertical-align: middle">{{
              $t('monitor:messages.pythonInterpreter')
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
                    <div class="cell">{{ $t('monitor:messages.pythonName') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.name) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.pythonVersion') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(server.py?.version) }}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.startedAt') }}</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">
                      {{ metricValue(parseTime(server.py?.startTime)) }}
                    </div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.uptime') }}</div>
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
                    <div class="cell">{{ $t('monitor:messages.installationPath') }}</div>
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
                    <div class="cell">{{ $t('monitor:messages.projectPath') }}</div>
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
            ><i
              aria-hidden="true"
              class="el-icon-message"
            ></i>
            <span style="vertical-align: middle">{{
              $t('monitor:messages.diskStatus')
            }}</span></template
          >
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table
              cellspacing="0"
              style="width: 100%"
            >
              <thead>
                <tr>
                  <th class="el-table__cell el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.mountPath') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.fileSystem') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.volumeName') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.totalSize') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.availableSpace') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.usedSpace') }}</div>
                  </th>
                  <th class="el-table__cell is-leaf">
                    <div class="cell">{{ $t('monitor:messages.usedPercentage') }}</div>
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

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { getServer } from '@/api/monitor/server'
import type { ServerMonitor } from '@/types/api/monitor/server.types'
import MonitorStatus from '../MonitorStatus.vue'
import { useMonitorReadout } from '../useMonitorReadout'
import { metricValue } from '../metrics'

export default defineComponent({
  name: 'Server',
  components: { MonitorStatus },
  setup() {
    const { data, loading, failed, reload } = useMonitorReadout(getServer)
    const server = computed<Partial<ServerMonitor>>(() => data.value ?? {})
    return { server, metricValue, loading, failed, reload }
  },
})
</script>

<style scoped>
@media (max-width: 767px) {
  .server-monitor:has(> .el-row) {
    padding: var(--workspace-inset);
  }
}
</style>
