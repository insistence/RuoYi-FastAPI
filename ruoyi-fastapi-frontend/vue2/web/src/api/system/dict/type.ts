import { withLocalePatch } from '@/utils/localePayload'
import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type { DictType, DictTypePageQuery } from '@/types/api/system/dict.types'

// 查询字典类型列表
export function listType(query: DictTypePageQuery) {
  return request<PageResponse<DictType>>({
    url: '/system/dict/type/list',
    method: 'get',
    params: query,
  })
}

// 查询字典类型详细
export function getType(dictId: EntityId) {
  return request<DataResponse<DictType>>({
    url: '/system/dict/type/' + dictId,
    method: 'get',
  })
}

// 新增字典类型
export function addType(data: DictType) {
  return request<ApiResponse>({
    url: '/system/dict/type',
    method: 'post',
    data: withLocalePatch(data),
  })
}

// 修改字典类型
export function updateType(data: DictType) {
  return request<ApiResponse>({
    url: '/system/dict/type',
    method: 'put',
    data: withLocalePatch(data),
  })
}

// 删除字典类型
export function delType(dictId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/dict/type/' + dictId,
    method: 'delete',
  })
}

// 刷新字典缓存
export function refreshCache() {
  return request<ApiResponse>({
    url: '/system/dict/type/refreshCache',
    method: 'delete',
  })
}

// 获取字典选择框列表
export function optionselect() {
  return request<DataResponse<DictType[]>>({
    url: '/system/dict/type/optionselect',
    method: 'get',
  })
}
