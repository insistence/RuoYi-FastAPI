import { AlertTwoTone, CheckCircleTwoTone, IdcardTwoTone, ProfileTwoTone } from '@ant-design/icons'
import { Alert, Button, Empty, Segmented, Skeleton } from 'antd'
import type { EChartsOption, LineSeriesOption } from 'echarts'
import { useEffect, useState } from 'react'
import { list as listSignIns } from '@/api/monitor/logininfor'
import EChart from '@/components/EChart'
import { useI18n } from '@/i18n/adapter'
import { formatNumber } from '@/i18n/numbers'
import type { Logininfor } from '@/types/api/monitor/log.types'
import { formatBusinessTime } from '@/utils/time'
import { getCoverage, getDailyActivity } from './sign-in-stats'
import { observeChartTheme, readChartTheme } from './chartTheme'

const sampleSize = 100

function SignInCharts({ rows, total }: { rows: Logininfor[]; total: number }) {
  const { t, locale } = useI18n()
  const [colors, setColors] = useState(readChartTheme)
  useEffect(() => observeChartTheme(setColors), [])
  const { palette } = colors
  const [days, setDays] = useState(14)
  const daily = getDailyActivity(rows, total, days)
  const browsers = getCoverage(rows, 'browser', t('analytics:unknown'), t('analytics:other'))
  const systems = getCoverage(rows, 'os', t('analytics:unknown'), t('analytics:other'))
  const successful = rows.filter((row) => String(row.status) === '0')
  const failed = rows.filter((row) => String(row.status) === '1')
  const accounts = new Set(successful.map((row) => row.userName?.trim()).filter(Boolean))
  const pct = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 })
  const rate = (amount: number) => (rows.length ? pct.format(amount / rows.length) : '—')
  const metrics = [
    {
      title: t('analytics:records'),
      value: total,
      icon: ProfileTwoTone,
      color: 'var(--ui-category-blue)',
      label: t('analytics:allTime'),
      detail: t('analytics:allRecords'),
    },
    {
      title: t('analytics:successful'),
      value: successful.length,
      icon: CheckCircleTwoTone,
      color: 'var(--ui-category-green)',
      label: t('analytics:successRate'),
      detail: rate(successful.length),
    },
    {
      title: t('analytics:failed'),
      value: failed.length,
      icon: AlertTwoTone,
      color: 'var(--ui-category-amber)',

      label: t('analytics:failureRate'),
      detail: rate(failed.length),
    },
    {
      title: t('analytics:active'),
      value: accounts.size,
      icon: IdcardTwoTone,
      color: 'var(--ui-category-purple)',
      label: t('analytics:activeSource'),
      detail: t('analytics:sample', { size: rows.length }),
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
            <p>{t('analytics:sampleContext', { size: rows.length })}</p>
          </div>
          <Segmented
            aria-label={t('analytics:period')}
            value={days}
            onChange={setDays}
            options={[
              { label: t('analytics:seven'), value: 7 },
              { label: t('analytics:fourteen'), value: 14 },
            ]}
          />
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
          {rows.length ? (
            <div className="an-browser-data">
              <div className="an-donut">
                <EChart
                  option={donut}
                  height={143}
                />
                <div className="an-donut-label">
                  <strong>{formatNumber(rows.length)}</strong>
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
                        width: (100 * item.value) / rows.length + '%',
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
          {rows.length ? (
            <ul className="an-recent">
              {rows.slice(0, 4).map((row, i) => {
                const status = String(row.status)
                const name = row.userName || t('analytics:unknown')
                return (
                  <li key={row.infoId ?? i}>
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

export default function Analytics() {
  const { t } = useI18n()
  const [data, setData] = useState<{ rows: Logininfor[]; total: number }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    listSignIns({
      pageNum: 1,
      pageSize: sampleSize,
      orderByColumn: 'loginTime',
      isAsc: 'descending',
    })
      .then((response) => {
        if (!current) return
        setFailed(false)
        setData({ rows: response.rows, total: response.total })
      })
      .catch(() => {
        if (current) setFailed(true)
      })
    return () => {
      current = false
    }
  }, [attempt])
  return (
    <div className="analytics-page">
      <h1 className="an-sr-only">{t('analytics:dashboardTitle')}</h1>
      {failed ? (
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
      ) : data ? (
        <SignInCharts {...data} />
      ) : (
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
      )}
    </div>
  )
}
