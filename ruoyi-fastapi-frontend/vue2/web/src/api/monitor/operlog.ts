import request from '@/utils/request'
import type { ApiResponse, IdBatch, PageResponse } from '@/types/api/contracts'
import type { OperLog, OperLogPageQuery } from '@/types/api/monitor/log.types'

// 查询操作日志列表
export function list(query: OperLogPageQuery) {
  return request<PageResponse<OperLog>>({
    url: '/monitor/operlog/list',
    method: 'get',
    params: query,
  })
}

// 删除操作日志
export function delOperlog(operId: IdBatch) {
  return request<ApiResponse>({
    url: '/monitor/operlog/' + operId,
    method: 'delete',
  })
}

// 清空操作日志
export function cleanOperlog() {
  return request<ApiResponse>({
    url: '/monitor/operlog/clean',
    method: 'delete',
  })
}
