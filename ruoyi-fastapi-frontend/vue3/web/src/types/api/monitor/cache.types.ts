import type { JsonObject } from '../contracts'

export interface CacheInfo {
  cacheKey?: string | null
  cacheName?: string | null
  cacheValue?: string | null
  remark?: string | null
}

export interface CacheMonitor {
  commandStats?: Record<string, string>[] | null
  dbSize?: number | null
  info?: JsonObject | null
}
