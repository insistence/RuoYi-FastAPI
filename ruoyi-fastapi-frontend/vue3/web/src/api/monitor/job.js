/**
 * 模块说明：接口 / 监控管理 / Job。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 预览定时任务执行时刻
 * @param {unknown} data - 数据
 * @param {unknown} signal - 取消信号
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function previewJob(data, signal)
{
  return request({
    url: '/monitor/job/preview',
    method: 'post',
    data,
    signal,
    skipErrorMessage: true,
    headers: {
      repeatSubmit: false,
    },
  })
}
/**
 * 查询定时任务调度列表
 * @param {Object} query - 查询
 * @param {Object} options - 选项
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listJob(query, options = {})
{
  return request({
    url: '/monitor/job/list',
    method: 'get',
    params: query,
    ...options,
  })
}
/**
 * 查询定时任务调度详细
 * @param {String|Number} jobId - 任务标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getJob(jobId)
{
  return request({
    url: `/monitor/job/${jobId}`,
    method: 'get',
  })
}
/**
 * 新增定时任务调度
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addJob(data)
{
  return request({
    url: '/monitor/job',
    method: 'post',
    data: data,
  })
}
/**
 * 修改定时任务调度
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateJob(data)
{
  return request({
    url: '/monitor/job',
    method: 'put',
    data: data,
  })
}
/**
 * 删除定时任务调度
 * @param {String|Number} jobId - 任务标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delJob(jobId)
{
  return request({
    url: `/monitor/job/${jobId}`,
    method: 'delete',
  })
}
/**
 * 任务状态修改
 * @param {String|Number} jobId - 任务标识
 * @param {unknown} status - 状态
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function changeJobStatus(jobId, status)
{
  const data = {
    jobId,
    status,
  }
  return request({
    url: '/monitor/job/changeStatus',
    method: 'put',
    data: data,
  })
}
/**
 * 定时任务立即执行一次
 * @param {String|Number} jobId - 任务标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function runJob(jobId)
{
  const data = {
    jobId,
  }
  return request({
    url: '/monitor/job/run',
    method: 'put',
    data: data,
  })
}
/**
 * 查询独立执行请求和执行结果
 * @param {Object} query - 查询
 * @param {Object} options - 选项
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listJobExecutions(query, options = {})
{
  return request({
    url: '/monitor/job/execution/list',
    method: 'get',
    params: query,
    ...options,
  })
}
/**
 * 查询定时任务执行结果
 * @param {String|Number} executionId - 执行标识
 * @param {Object} options - 选项
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getJobExecution(executionId, options = {})
{
  return request({
    url: `/monitor/job/execution/${executionId}`,
    method: 'get',
    ...options,
  })
}
/**
 * 查询同步状态，包括已删除任务的同步记录
 * @param {Object} query - 查询
 * @param {Object} options - 选项
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listJobSync(query, options = {})
{
  return request({
    url: '/monitor/job/sync/list',
    method: 'get',
    params: query,
    ...options,
  })
}
/**
 * 重试定时任务调度同步
 * @param {String|Number} jobId - 任务标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function retryJobSync(jobId)
{
  return request({
    url: `/monitor/job/sync/${jobId}`,
    method: 'post',
  })
}
