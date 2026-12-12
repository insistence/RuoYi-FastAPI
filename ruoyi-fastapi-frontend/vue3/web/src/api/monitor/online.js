/**
 * 模块说明：接口 / 监控管理 / 在线。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询在线用户列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function list(query)
{
  return request({
    url: '/monitor/online/list',
    method: 'get',
    params: query,
  })
}
/**
 * 强退用户
 * @param {String} tokenId - 凭据标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function forceLogout(tokenId)
{
  return request({
    url: `/monitor/online/${tokenId}`,
    method: 'delete',
  })
}
