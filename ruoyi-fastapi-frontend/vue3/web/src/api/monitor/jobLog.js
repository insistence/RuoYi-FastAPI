/**
 * 模块说明：接口 / 监控管理 / Job日志。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询调度日志列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listJobLog(query)
{
  return request({
    url: '/monitor/jobLog/list',
    method: 'get',
    params: query,
  })
}
/**
 * 删除调度日志
 * @param {String|Number} jobLogId - 任务日志标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delJobLog(jobLogId)
{
  return request({
    url: `/monitor/jobLog/${jobLogId}`,
    method: 'delete',
  })
}
/**
 * 清空调度日志
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function cleanJobLog()
{
  return request({
    url: '/monitor/jobLog/clean',
    method: 'delete',
  })
}
