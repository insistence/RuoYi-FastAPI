import type { PropType } from 'vue'

export type CronField = 'second' | 'min' | 'hour' | 'day' | 'month' | 'week' | 'year'
export const fieldProps = {
  check: {
    type: Function as PropType<(value: number, min: number, max: number) => number>,
    required: true,
  },
  cron: { type: Object as PropType<Record<CronField, string>>, required: true },
} as const
