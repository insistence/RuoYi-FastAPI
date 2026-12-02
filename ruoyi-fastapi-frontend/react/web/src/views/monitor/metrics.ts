export function metricValue(value: unknown, unit = ''): string {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value) + unit
  if (typeof value === 'string' && value.trim() !== '') return value + unit
  return '—'
}

export function fixedMetric(value: unknown): string {
  const number = Number(metricValue(value))
  return Number.isFinite(number) ? number.toFixed(2) : '—'
}
