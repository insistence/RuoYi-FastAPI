import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type { Config, ConfigPageQuery } from '@/types/api/system/config.types'

// 查询参数列表
export function listConfig(query: ConfigPageQuery) {
  return request<PageResponse<Config>>({
    url: '/system/config/list',
    method: 'get',
    params: query,
  })
}

// 查询参数详细
export function getConfig(configId: EntityId) {
  return request<DataResponse<Config>>({
    url: '/system/config/' + configId,
    method: 'get',
  })
}

// 根据参数键名查询参数值
export function getConfigKey(configKey: string) {
  return request<ApiResponse>({
    url: '/system/config/configKey/' + configKey,
    method: 'get',
  })
}

// 新增参数配置
export function addConfig(data: Config) {
  return request<ApiResponse>({
    url: '/system/config',
    method: 'post',
    data: data,
  })
}

// 修改参数配置
export function updateConfig(data: Config) {
  return request<ApiResponse>({
    url: '/system/config',
    method: 'put',
    data: data,
  })
}

// 删除参数配置
export function delConfig(configId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/config/' + configId,
    method: 'delete',
  })
}

// 刷新参数缓存
export function refreshCache() {
  return request<ApiResponse>({
    url: '/system/config/refreshCache',
    method: 'delete',
  })
}
