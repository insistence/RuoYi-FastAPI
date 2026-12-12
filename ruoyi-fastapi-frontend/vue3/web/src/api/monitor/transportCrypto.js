/**
 * 模块说明：接口 / 监控管理 / TransportCrypto。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 获取传输加密监控信息
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getTransportCryptoMonitor()
{
  return request({
    url: '/transport/crypto/monitor',
    method: 'get',
  })
}
