import type { ServerMonitor } from '@/types/api/monitor/server.types'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { Col, Row } from 'antd'
import {
  DesktopOutlined,
  DatabaseOutlined,
  CoffeeOutlined,
  HddOutlined,
  ControlOutlined,
} from '@ant-design/icons'
import { getServer } from '@/api/monitor/server'
import { parseTime } from '@/utils/ruoyi'
import MonitorPanel, { MetricTable } from '@/components/MonitorPanel'

import MonitorReadout from '../MonitorReadout'
import { metricValue } from '../metrics'

export default function Server() {
  useI18n()

  return (
    <MonitorReadout
      load={getServer}
      errorText={t('monitor:serverLoadError')}
    >
      {(data) => <ServerMetrics server={data ?? {}} />}
    </MonitorReadout>
  )
}

function usage(value: number | string | null | undefined) {
  return (
    <span className={Number(value) > 80 ? 'monitor-danger' : undefined}>
      {metricValue(value, '%')}
    </span>
  )
}

function ServerMetrics({ server }: { server: ServerMonitor }) {
  const cpu = server.cpu ?? {},
    mem = server.mem ?? {},
    py = server.py ?? {},
    sys = server.sys ?? {},
    sysFiles = server.sysFiles ?? []
  return (
    <div className="app-container monitor-page">
      <Row gutter={[10, 10]}>
        <Col
          xs={24}
          md={12}
        >
          <MonitorPanel
            title="CPU"
            icon={<ControlOutlined />}
          >
            <MetricTable
              headers={[t('monitor:property'), t('monitor:value')]}
              rows={[
                [t('monitor:cpuCores'), metricValue(cpu.cpuNum)],
                [t('monitor:userCpuUsage'), metricValue(cpu.used, '%')],
                [t('monitor:systemCpuUsage'), metricValue(cpu.sys, '%')],
                [t('monitor:idleCpu'), metricValue(cpu.free, '%')],
              ]}
            />
          </MonitorPanel>
        </Col>
        <Col
          xs={24}
          md={12}
        >
          <MonitorPanel
            title={t('monitor:memory')}
            icon={<DatabaseOutlined />}
          >
            <MetricTable
              headers={[t('monitor:property'), t('monitor:memory'), 'Python']}
              rows={(
                [
                  ['total', t('monitor:totalMemory')],
                  ['used', t('monitor:server.usedMemory')],
                  ['free', t('monitor:availableMemory')],
                  ['usage', t('monitor:usage')],
                ] as const
              ).map(([key, label]) => [
                label,
                key === 'usage' ? usage(mem[key]) : metricValue(mem[key]),
                key === 'usage' ? usage(py[key]) : metricValue(py[key]),
              ])}
            />
          </MonitorPanel>
        </Col>
        <Col span={24}>
          <MonitorPanel
            title={t('monitor:serverInformation')}
            icon={<DesktopOutlined />}
          >
            <MetricTable
              rows={[
                [
                  t('monitor:serverName'),
                  metricValue(sys.computerName),
                  t('monitor:server.os'),
                  metricValue(sys.osName),
                ],
                [
                  t('monitor:serverIp'),
                  metricValue(sys.computerIp),
                  t('monitor:systemArchitecture'),
                  metricValue(sys.osArch),
                ],
              ]}
            />
          </MonitorPanel>
        </Col>
        <Col span={24}>
          <MonitorPanel
            title={t('monitor:pythonInterpreter')}
            icon={<CoffeeOutlined />}
          >
            <MetricTable
              rows={[
                [
                  t('monitor:pythonName'),
                  metricValue(py.name),
                  t('monitor:pythonVersion'),
                  metricValue(py.version),
                ],
                [
                  t('monitor:startedAt'),
                  metricValue(parseTime(py.startTime)),
                  t('monitor:uptime'),
                  metricValue(py.runTime),
                ],
                [t('monitor:installationPath'), { span: 3, value: metricValue(py.home) }],
                [t('monitor:projectPath'), { span: 3, value: metricValue(sys.userDir) }],
              ]}
            />
          </MonitorPanel>
        </Col>
        <Col span={24}>
          <MonitorPanel
            title={t('monitor:diskStatus')}
            icon={<HddOutlined />}
          >
            <MetricTable
              headers={[
                t('monitor:mountPath'),
                t('monitor:fileSystem'),
                t('monitor:volumeName'),
                t('monitor:totalSize'),
                t('monitor:availableSpace'),
                t('monitor:usedSpace'),
                t('monitor:usedPercentage'),
              ]}
              rows={sysFiles.map((file) => [
                metricValue(file.dirName),
                metricValue(file.sysTypeName),
                metricValue(file.typeName),
                metricValue(file.total),
                metricValue(file.free),
                metricValue(file.used),
                usage(file.usage),
              ])}
            />
          </MonitorPanel>
        </Col>
      </Row>
    </div>
  )
}
