import request from '@/utils/request'
import type { DataResponse } from '@/types/api/contracts'
import type { BackendRoute } from '@/types/api/menu.types'

export type { BackendRoute, BackendRouteMeta } from '@/types/api/menu.types'

// 获取路由
export const getRouters = () => {
  return request<DataResponse<BackendRoute[]>>({
    url: '/getRouters',
    method: 'get',
  })
}
