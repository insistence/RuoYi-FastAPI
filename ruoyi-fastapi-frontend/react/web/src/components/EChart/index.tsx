import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

export default function EChart({
  option,
  height = 360,
  onClick,
}: {
  option?: echarts.EChartsOption
  height?: number | string
  onClick?: (event: echarts.ECElementEvent) => void
}) {
  useI18n()

  const container = useRef<HTMLDivElement>(null),
    instance = useRef<echarts.ECharts | null>(null)
  useEffect(() => {
    if (!container.current) return
    const chart = echarts.init(container.current)
    instance.current = chart
    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(container.current)
    return () => {
      observer.disconnect()
      chart.dispose()
      instance.current = null
    }
  }, [])
  useEffect(() => {
    if (option) instance.current?.setOption(option, true)
  }, [option])
  useEffect(() => {
    const chart = instance.current
    if (onClick) chart?.on('click', onClick)
    return () => {
      if (onClick && !chart?.isDisposed()) chart?.off('click', onClick)
    }
  }, [onClick])
  return (
    <div
      ref={container}
      role="img"
      aria-label={(!Array.isArray(option?.title) && option?.title?.text) || t('common:chart')}
      style={{ height, width: '100%' }}
    />
  )
}
