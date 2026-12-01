import { withLocalePatch } from '@/utils/localePayload'
import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type { DictData, DictDataPageQuery } from '@/types/api/system/dict.types'

export type { DictData } from '@/types/api/system/dict.types'

// 查询字典数据列表
export function listData(query: DictDataPageQuery) {
  return request<PageResponse<DictData>>({
    url: '/system/dict/data/list',
    method: 'get',
    params: query,
  })
}

// 查询字典数据详细
export function getData(dictCode: EntityId) {
  return request<DataResponse<DictData>>({
    url: '/system/dict/data/' + dictCode,
    method: 'get',
  })
}

// 根据字典类型查询字典数据信息
export function getDicts(dictType: string) {
  return request<DataResponse<DictData[]>>({
    url: '/system/dict/data/type/' + dictType,
    method: 'get',
  })
}

// 新增字典数据
export function addData(data: DictData) {
  return request<ApiResponse>({
    url: '/system/dict/data',
    method: 'post',
    data: withLocalePatch(data),
  })
}

// 修改字典数据
export function updateData(data: DictData) {
  return request<ApiResponse>({
    url: '/system/dict/data',
    method: 'put',
    data: withLocalePatch(data),
  })
}

// 删除字典数据
export function delData(dictCode: IdBatch) {
  return request<ApiResponse>({
    url: '/system/dict/data/' + dictCode,
    method: 'delete',
  })
}
