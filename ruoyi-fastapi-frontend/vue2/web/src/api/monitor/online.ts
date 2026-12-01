import request from '@/utils/request'
import type { ApiResponse, IdBatch, RowsResponse } from '@/types/api/contracts'
import type { Online, OnlineQuery } from '@/types/api/monitor/online.types'

// 查询在线用户列表
export function list(query: OnlineQuery) {
  return request<RowsResponse<Online>>({
    url: '/monitor/online/list',
    method: 'get',
    params: query,
  })
}

// 强退用户
export function forceLogout(tokenId: IdBatch<string>) {
  return request<ApiResponse>({
    url: '/monitor/online/' + tokenId,
    method: 'delete',
  })
}
