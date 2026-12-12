/**
 * 模块说明：接口 / 监控管理 / Operlog。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询操作日志列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function list(query)
{
  return request({
    url: '/monitor/operlog/list',
    method: 'get',
    params: query,
  })
}
/**
 * 删除操作日志
 * @param {String|Number} operId - 操作标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delOperlog(operId)
{
  return request({
    url: `/monitor/operlog/${operId}`,
    method: 'delete',
  })
}
/**
 * 清空操作日志
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function cleanOperlog()
{
  return request({
    url: '/monitor/operlog/clean',
    method: 'delete',
  })
}
