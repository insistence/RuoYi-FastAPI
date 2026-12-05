import { AlertTwoTone, CheckCircleTwoTone, IdcardTwoTone, ProfileTwoTone } from '@ant-design/icons'
import { Alert, Button, Empty, Segmented, Skeleton } from 'antd'
import type { EChartsOption, LineSeriesOption } from 'echarts'
import { useEffect, useState } from 'react'
import { getLoginAnalytics } from '@/api/monitor/logininfor'
import EChart from '@/components/EChart'
import { useI18n } from '@/i18n/adapter'
import { formatNumber } from '@/i18n/numbers'
import type { LoginAnalytics, LoginAnalyticsDays } from '@/types/api/monitor/log.types'
import useUserStore from '@/store/modules/user'
import { formatBusinessTime, getDisplayTimezone } from '@/utils/time'
import { labelGroups } from './sign-in-stats'
import { observeChartTheme, readChartTheme } from './chartTheme'

function SignInCharts({ report, days }: { report: LoginAnalytics; days: LoginAnalyticsDays }) {
  const { t, locale } = useI18n()
  const [colors, setColors] = useState(readChartTheme)
  useEffect(() => observeChartTheme(setColors), [])
  const { palette } = colors
  const { allTimeTotal, total, success, failed, activeAccounts, daily, recent } = report
  const browsers = labelGroups(report.browsers, t('analytics:unknown'), t('analytics:other'))
  const systems = labelGroups(report.systems, t('analytics:unknown'), t('analytics:other'))
  const pct = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 })
  const rate = (amount: number) => (total ? pct.format(amount / total) : '—')
  const metrics = [
    {
      title: t('analytics:records'),
      value: allTimeTotal,
      icon: ProfileTwoTone,
      color: 'var(--ui-category-blue)',
      label: t('analytics:allTime'),
      detail: t('analytics:allRecords'),
    },
    {
      title: t('analytics:successful'),
      value: success,
      icon: CheckCircleTwoTone,
      color: 'var(--ui-category-green)',
      label: t('analytics:successRate'),
      detail: rate(success),
    },
    {
      title: t('analytics:failed'),
      value: failed,
      icon: AlertTwoTone,
      color: 'var(--ui-category-amber)',

      label: t('analytics:failureRate'),
      detail: rate(failed),
    },
    {
      title: t('analytics:active'),
      value: activeAccounts,
      icon: IdcardTwoTone,
      color: 'var(--ui-category-purple)',
      label: t('analytics:period'),
      detail: days === 7 ? t('analytics:seven') : t('analytics:fourteen'),
    },
  ]
  function series(name: string, key: 'total' | 'success', color: string): LineSeriesOption {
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
      data: daily.map((day) => day[key]),
    }
  }
  const trend: EChartsOption = {
    title: { text: t('analytics:activity'), show: false },
    animation: false,
    grid: { top: 14, bottom: 25, left: 34, right: 18 },
    tooltip: {
      trigger: 'axis',
      renderMode: 'richText',
      confine: true,
      backgroundColor: colors.surface,
      borderColor: colors.grid,
      textStyle: { color: colors.ink },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: daily.map((day) => day.date.slice(5)),
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { color: colors.axis, hideOverlap: true },
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      splitNumber: 4,
      axisLabel: { color: colors.axis },
      splitLine: { lineStyle: { color: colors.grid, type: 'dashed' } },
    },
    series: [
      series(t('analytics:allSeries'), 'total', palette[0]),
      series(t('analytics:successful'), 'success', palette[1]),
    ],
  }
  const donut: EChartsOption = {
    title: { text: t('analytics:browsers'), show: false },
    animation: false,
    color: palette,
    tooltip: {
      trigger: 'item',
      renderMode: 'richText',
      confine: true,
      backgroundColor: colors.surface,
      borderColor: colors.grid,
      textStyle: { color: colors.ink },
    },
    series: [
      {
        type: 'pie',
        radius: ['68%', '91%'],
        center: ['50%', '50%'],
        label: { show: false },
        labelLine: { show: false },
        itemStyle: { borderColor: colors.surface, borderWidth: 2, borderRadius: 3 },
        data: browsers,
      },
    ],
  }
  const noData = (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={t('analytics:empty')}
    />
  )
  return (
    <>
      <div className="analytics-metrics">
        {metrics.map((item) => (
          <section
            className="an-panel an-metric"
            key={item.title}
          >
            <h2>{item.title}</h2>
            <div className="an-value">
              <strong>{formatNumber(item.value)}</strong>
              <item.icon
                aria-hidden="true"
                twoToneColor={[item.color, 'var(--an-icon-fill)']}
              />
            </div>
            <div className="an-metric-foot">
              <span>{item.label}</span>
              <span>{item.detail}</span>
            </div>
          </section>
        ))}
      </div>
      <section className="an-panel an-trend">
        <header className="an-heading">
          <div>
            <h2>{t('analytics:activity')}</h2>
            <p>{t('analytics:periodTotal', { count: total })}</p>
          </div>
        </header>
        {daily.some((day) => day.total) ? (
          <>
            <div className="an-legend">
              <span>
                <i style={{ color: palette[0] }} />
                {t('analytics:allSeries')}
              </span>
              <span>
                <i style={{ color: palette[1] }} />
                {t('analytics:successful')}
              </span>
            </div>
            <EChart
              option={trend}
              height={250}
            />
          </>
        ) : (
          <div className="an-chart-empty">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={t('analytics:noActivity')}
            />
          </div>
        )}
      </section>
      <div className="analytics-details">
        <section className="an-panel">
          <h2>{t('analytics:browsers')}</h2>
          {browsers.length ? (
            <div className="an-browser-data">
              <div className="an-donut">
                <EChart
                  option={donut}
                  height={143}
                />
                <div className="an-donut-label">
                  <strong>{formatNumber(total)}</strong>
                  <span>{t('analytics:allBrowsers')}</span>
                </div>
              </div>
              <ul className="an-browser-list">
                {browsers.map((item, i) => (
                  <li key={i}>
                    <i style={{ backgroundColor: palette[i] }} />
                    <span title={item.name}>{item.name}</span>
                    <b>{formatNumber(item.value)}</b>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            noData
          )}
        </section>
        <section className="an-panel">
          <h2>{t('analytics:operatingSystems')}</h2>
          {systems.length ? (
            <ul className="an-systems">
              {systems.map((item, i) => (
                <li key={i}>
                  <div>
                    <span>{item.name}</span>
                    <b>{rate(item.value)}</b>
                  </div>
                  <div className="an-track">
                    <i
                      style={{
                        backgroundColor: palette[i],
                        width: (100 * item.value) / total + '%',
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            noData
          )}
        </section>
        <section className="an-panel">
          <h2>{t('analytics:latest')}</h2>
          {recent.length ? (
            <ul className="an-recent">
              {recent.map((row, i) => {
                const status = String(row.status)
                const name = row.userName || t('analytics:unknown')
                return (
                  <li key={i}>
                    <div className="an-user">
                      <strong title={name}>{name}</strong>
                      <time dateTime={row.loginTime || undefined}>
                        {formatBusinessTime(row.loginTime, 'MM-DD HH:mm') || '—'}
                      </time>
                    </div>
                    <span
                      className={
                        status === '0' ? 'an-pass' : status === '1' ? 'an-fail' : undefined
                      }
                    >
                      {status === '0'
                        ? t('analytics:ok')
                        : status === '1'
                          ? t('analytics:denied')
                          : t('analytics:unknown')}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            noData
          )}
        </section>
      </div>
    </>
  )
}

function AnalyticsReport({ days }: { days: LoginAnalyticsDays }) {
  const { t } = useI18n()
  const [data, setData] = useState<LoginAnalytics>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    getLoginAnalytics(days, controller.signal)
      .then(({ data }) => {
        if (!controller.signal.aborted) setData(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [attempt, days])
  if (failed)
    return (
      <Alert
        type="error"
        showIcon
        title={t('analytics:error')}
        action={
          <Button
            onClick={() => {
              setFailed(false)
              setAttempt((n) => n + 1)
            }}
          >
            {t('common:retry')}
          </Button>
        }
      />
    )
  if (data)
    return (
      <SignInCharts
        report={data}
        days={days}
      />
    )
  return (
    <div
      className="an-panel an-loading"
      role="status"
      aria-label={t('analytics:loading')}
    >
      <Skeleton
        active
        paragraph={{ rows: 4 }}
      />
    </div>
  )
}

export default function Analytics() {
  const { t } = useI18n()
  const [days, setDays] = useState<LoginAnalyticsDays>(14)
  const timezone = useUserStore(() => getDisplayTimezone())
  return (
    <div className="analytics-page">
      <header className="an-heading">
        <h1>{t('analytics:dashboardTitle')}</h1>
        <Segmented<LoginAnalyticsDays>
          aria-label={t('analytics:period')}
          value={days}
          onChange={setDays}
          options={[
            { label: t('analytics:seven'), value: 7 },
            { label: t('analytics:fourteen'), value: 14 },
          ]}
        />
      </header>
      <AnalyticsReport
        key={days + timezone}
        days={days}
      />
    </div>
  )
}
