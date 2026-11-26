import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type { AiModel, AiModelPageQuery, AiModelWrite } from './types'

// 查询AI模型列表
export function listModel(query: AiModelPageQuery) {
  return request<PageResponse<AiModel>>({
    url: '/ai/model/list',
    method: 'get',
    params: query,
  })
}

// 查询所有AI模型列表
export function listModelAll() {
  return request<DataResponse<AiModel[]>>({
    url: '/ai/model/all',
    method: 'get',
  })
}

// 查询AI模型详细
export function getModel(modelId: EntityId) {
  return request<DataResponse<AiModel>>({
    url: '/ai/model/' + modelId,
    method: 'get',
  })
}

// 新增AI模型
export function addModel(data: AiModelWrite) {
  return request<ApiResponse>({
    url: '/ai/model',
    method: 'post',
    data: data,
  })
}

// 修改AI模型
export function updateModel(data: AiModelWrite) {
  return request<ApiResponse>({
    url: '/ai/model',
    method: 'put',
    data: data,
  })
}

// 删除AI模型
export function delModel(modelId: IdBatch) {
  return request<ApiResponse>({
    url: '/ai/model/' + modelId,
    method: 'delete',
  })
}
