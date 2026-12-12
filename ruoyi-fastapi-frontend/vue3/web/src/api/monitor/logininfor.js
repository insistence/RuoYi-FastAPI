/**
 * 模块说明：接口 / 监控管理 / Logininfor。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询登录日志列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function list(query)
{
  return request({
    url: '/monitor/logininfor/list',
    method: 'get',
    params: query,
  })
}
/**
 * 删除登录日志
 * @param {String|Number} infoId - 信息标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delLogininfor(infoId)
{
  return request({
    url: `/monitor/logininfor/${infoId}`,
    method: 'delete',
  })
}
/**
 * 解锁用户登录状态
 * @param {unknown} userName - 用户名称
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function unlockLogininfor(userName)
{
  return request({
    url: `/monitor/logininfor/unlock/${userName}`,
    method: 'get',
  })
}
/**
 * 清空登录日志
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function cleanLogininfor()
{
  return request({
    url: '/monitor/logininfor/clean',
    method: 'delete',
  })
}
