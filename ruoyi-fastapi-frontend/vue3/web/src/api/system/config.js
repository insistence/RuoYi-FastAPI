/**
 * 模块说明：接口 / 系统管理 / 配置。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询参数列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listConfig(query)
{
  return request({
    url: '/system/config/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询参数详细
 * @param {String|Number} configId - 配置标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getConfig(configId)
{
  return request({
    url: `/system/config/${configId}`,
    method: 'get',
  })
}
/**
 * 根据参数键名查询参数值
 * @param {unknown} configKey - 配置键
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getConfigKey(configKey)
{
  return request({
    url: `/system/config/configKey/${configKey}`,
    method: 'get',
  })
}
/**
 * 新增参数配置
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addConfig(data)
{
  return request({
    url: '/system/config',
    method: 'post',
    data: data,
  })
}
/**
 * 修改参数配置
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateConfig(data)
{
  return request({
    url: '/system/config',
    method: 'put',
    data: data,
  })
}
/**
 * 删除参数配置
 * @param {String|Number} configId - 配置标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delConfig(configId)
{
  return request({
    url: `/system/config/${configId}`,
    method: 'delete',
  })
}
/**
 * 刷新参数缓存
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function refreshCache()
{
  return request({
    url: '/system/config/refreshCache',
    method: 'delete',
  })
}
