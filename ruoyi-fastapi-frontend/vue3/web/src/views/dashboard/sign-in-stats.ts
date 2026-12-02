import type { Logininfor } from '@/types/api/monitor/log.types'
import { formatBusinessTime, formatEpochMilliseconds } from '@/utils/time'

export function getCoverage(
  rows: Logininfor[],
  field: 'browser' | 'os',
  unknown: string,
  other: string
) {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const name = row[field]?.trim() || unknown
    counts.set(name, (counts.get(name) || 0) + 1)
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1])
  const visible = sorted.slice(0, 4)
  if (sorted.length > 4)
    visible.push([other, sorted.slice(4).reduce((sum, item) => sum + item[1], 0)])
  return visible.map(([name, value]) => ({ name, value }))
}

export function getDailyActivity(rows: Logininfor[], total: number, days: number) {
  const byDate = new Map<string, { total: number; success: number }>()
  for (const row of rows) {
    const date = formatBusinessTime(row.loginTime, 'YYYY-MM-DD')
    if (!date) continue
    const count = byDate.get(date) || { total: 0, success: 0 }
    count.total++
    if (String(row.status) === '0') count.success++
    byDate.set(date, count)
  }
  const earliestSample = [...byDate.keys()].sort()[0]
  const today = formatEpochMilliseconds(Date.now(), 'YYYY-MM-DD')!
  // Work with calendar dates in the user's display timezone, including DST transitions.
  const end = Date.parse(today + 'T00:00:00Z')
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(end - (days - 1 - index) * 86400000).toISOString().slice(0, 10)
    const outsideSample = total > rows.length && (!earliestSample || date < earliestSample)
    const count = byDate.get(date)
    return {
      date,
      total: outsideSample ? null : (count?.total ?? 0),
      success: outsideSample ? null : (count?.success ?? 0),
    }
  })
}
