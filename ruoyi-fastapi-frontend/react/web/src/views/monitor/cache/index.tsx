import type { CacheMonitor } from '@/types/api/monitor/cache.types'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { Col, Row } from 'antd'
import { DesktopOutlined, PieChartOutlined, DashboardOutlined } from '@ant-design/icons'
import { getCache } from '@/api/monitor/cache'
import EChart from '@/components/EChart'
import MonitorPanel, { MetricTable } from '@/components/MonitorPanel'

import MonitorReadout from '../MonitorReadout'
import { metricValue, fixedMetric } from '../metrics'

export default function Cache() {
  useI18n()

  return (
    <MonitorReadout
      load={getCache}
      errorText={t('monitor:cacheLoadError')}
    >
      {(data) => <CacheMetrics cache={data ?? {}} />}
    </MonitorReadout>
  )
}

function CacheMetrics({ cache }: { cache: CacheMonitor }) {
  const info = Object.fromEntries(
    Object.entries(cache.info ?? {}).map(([key, value]) => [key, String(value ?? '')])
  )
  const memory = Number.parseFloat(info.used_memory_human)
  const rows = [
    [
      t('monitor:redisVersion'),
      metricValue(info.redis_version),
      t('monitor:runMode'),
      info.redis_mode
        ? info.redis_mode === 'standalone'
          ? t('monitor:standalone')
          : t('monitor:cluster')
        : '—',
      t('monitor:port'),
      metricValue(info.tcp_port),
      t('monitor:clients'),
      metricValue(info.connected_clients),
    ],
    [
      t('monitor:uptimeDays'),
      metricValue(info.uptime_in_days),
      t('monitor:usedMemory'),
      metricValue(info.used_memory_human),
      t('monitor:cpuUsage'),
      fixedMetric(info.used_cpu_user_children),
      t('monitor:memoryConfiguration'),
      metricValue(info.maxmemory_human),
    ],
    [
      t('monitor:aofEnabled'),
      info.aof_enabled === '0' ? t('common:no') : info.aof_enabled === '1' ? t('common:yes') : '—',
      t('monitor:rdbSuccessful'),
      metricValue(info.rdb_last_bgsave_status),
      t('monitor:keyCount'),
      metricValue(cache.dbSize),
      t('monitor:networkInOut'),
      `${metricValue(info.instantaneous_input_kbps, ' kB/s')} / ${metricValue(info.instantaneous_output_kbps, ' kB/s')}`,
    ],
  ]
  return (
    <div className="app-container monitor-page">
      <Row gutter={[10, 10]}>
        <Col span={24}>
          <MonitorPanel
            title={t('common:basicInfo')}
            icon={<DesktopOutlined />}
          >
            <MetricTable rows={rows} />
          </MonitorPanel>
        </Col>
        <Col
          xs={24}
          md={12}
        >
          <MonitorPanel
            title={t('monitor:commandStatistics')}
            icon={<PieChartOutlined />}
          >
            {cache.commandStats?.length ? (
              <EChart
                height={420}
                option={{
                  tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c} ({d}%)' },
                  series: [
                    {
                      name: t('system:command'),
                      type: 'pie',
                      roseType: 'radius',
                      radius: [15, 95],
                      center: ['50%', '38%'],
                      data: cache.commandStats || [],
                      animationEasing: 'cubicInOut',
                      animationDuration: 1000,
                    },
                  ],
                }}
              />
            ) : (
              <p>{t('monitor:noMetrics')}</p>
            )}
          </MonitorPanel>
        </Col>
        <Col
          xs={24}
          md={12}
        >
          <MonitorPanel
            title={t('monitor:memoryInformation')}
            icon={<DashboardOutlined />}
          >
            {Number.isFinite(memory) ? (
              <EChart
                height={420}
                option={{
                  tooltip: { formatter: `{b} <br/>{a} : ${info.used_memory_human || '-'}` },
                  series: [
                    {
                      name: t('monitor:peak'),
                      type: 'gauge',
                      min: 0,
                      max: 1000,
                      detail: { formatter: info.used_memory_human || '-' },
                      data: [
                        {
                          value: memory,
                          name: t('monitor:memoryUsage'),
                        },
                      ],
                    },
                  ],
                }}
              />
            ) : (
              <p>{t('monitor:noMetrics')}</p>
            )}
          </MonitorPanel>
        </Col>
      </Row>
    </div>
  )
}
