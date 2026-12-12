/**
 * 模块说明：接口 / 监控管理 / 缓存。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询缓存详细
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getCache()
{
  return request({
    url: '/monitor/cache',
    method: 'get',
  })
}
/**
 * 查询缓存名称列表
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listCacheName()
{
  return request({
    url: '/monitor/cache/getNames',
    method: 'get',
  })
}
/**
 * 查询缓存键名列表
 * @param {unknown} cacheName - 缓存名称
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listCacheKey(cacheName)
{
  return request({
    url: `/monitor/cache/getKeys/${cacheName}`,
    method: 'get',
  })
}
/**
 * 查询缓存内容
 * @param {unknown} cacheName - 缓存名称
 * @param {unknown} cacheKey - 缓存键
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getCacheValue(cacheName, cacheKey)
{
  return request({
    url: `/monitor/cache/getValue/${cacheName}/${cacheKey}`,
    method: 'get',
  })
}
/**
 * 清理指定名称缓存
 * @param {unknown} cacheName - 缓存名称
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function clearCacheName(cacheName)
{
  return request({
    url: `/monitor/cache/clearCacheName/${cacheName}`,
    method: 'delete',
  })
}
/**
 * 清理指定键名缓存
 * @param {unknown} cacheKey - 缓存键
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function clearCacheKey(cacheKey)
{
  return request({
    url: `/monitor/cache/clearCacheKey/${cacheKey}`,
    method: 'delete',
  })
}
/**
 * 清理全部缓存
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function clearCacheAll()
{
  return request({
    url: '/monitor/cache/clearCacheAll',
    method: 'delete',
  })
}
