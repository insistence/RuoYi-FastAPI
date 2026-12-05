import type { LoginAnalyticsGroup } from '@/types/api/monitor/log.types'

export function labelGroups(groups: LoginAnalyticsGroup[], unknown: string, other: string) {
  return groups.map(({ name, value, other: isOther }) => ({
    name: isOther ? other : (name ?? unknown),
    value,
  }))
}
