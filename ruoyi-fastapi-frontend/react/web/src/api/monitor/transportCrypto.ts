import request from '@/utils/request'
import type { DataResponse } from '@/types/api/contracts'
import type { TransportCryptoMonitor } from '@/types/api/monitor/transportCrypto.types'

// 获取传输加密监控信息
export function getTransportCryptoMonitor() {
  return request<DataResponse<TransportCryptoMonitor>>({
    url: '/transport/crypto/monitor',
    method: 'get',
  })
}
