import request from '@/utils/request'
import type { DataResponse } from '@/types/api/contracts'
import type { ServerMonitor } from '@/types/api/monitor/server.types'

// 获取服务信息
export function getServer() {
  return request<DataResponse<ServerMonitor>>({
    url: '/monitor/server',
    method: 'get',
  })
}
