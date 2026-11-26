import request from '@/utils/request'
import type { ApiResponse, DataResponse } from '@/types/api/contracts'
import type { CacheInfo, CacheMonitor } from '@/types/api/monitor/cache.types'

// 查询缓存详细
export function getCache() {
  return request<DataResponse<CacheMonitor>>({
    url: '/monitor/cache',
    method: 'get',
  })
}

// 查询缓存名称列表
export function listCacheName() {
  return request<DataResponse<CacheInfo[]>>({
    url: '/monitor/cache/getNames',
    method: 'get',
  })
}

// 查询缓存键名列表
export function listCacheKey(cacheName: string) {
  return request<DataResponse<string[]>>({
    url: '/monitor/cache/getKeys/' + cacheName,
    method: 'get',
  })
}

// 查询缓存内容
export function getCacheValue(cacheName: string, cacheKey: string) {
  return request<DataResponse<CacheInfo>>({
    url: '/monitor/cache/getValue/' + cacheName + '/' + cacheKey,
    method: 'get',
  })
}

// 清理指定名称缓存
export function clearCacheName(cacheName: string) {
  return request<ApiResponse>({
    url: '/monitor/cache/clearCacheName/' + cacheName,
    method: 'delete',
  })
}

// 清理指定键名缓存
export function clearCacheKey(cacheKey: string) {
  return request<ApiResponse>({
    url: '/monitor/cache/clearCacheKey/' + cacheKey,
    method: 'delete',
  })
}

// 清理全部缓存
export function clearCacheAll() {
  return request<ApiResponse>({
    url: '/monitor/cache/clearCacheAll',
    method: 'delete',
  })
}
