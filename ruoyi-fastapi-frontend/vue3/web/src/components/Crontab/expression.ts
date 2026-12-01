export const emptyExpression = {
  second: '*',
  min: '*',
  hour: '*',
  day: '*',
  month: '*',
  week: '?',
  year: '',
}

export type CronFields = typeof emptyExpression
export type CronField = keyof CronFields
export type CronFieldEmits = {
  update: [name: CronField, value: string, source: CronField]
}
export function numericValue(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

export interface CronFieldProps {
  cron: CronFields
  check: (value: number, min: number, max: number) => number
}
