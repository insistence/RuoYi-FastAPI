/**
 * 模块说明：接口 / 系统管理 / 字典 / 类型。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询字典类型列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listType(query)
{
  return request({
    url: '/system/dict/type/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询字典类型详细
 * @param {String|Number} dictId - 字典标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getType(dictId)
{
  return request({
    url: `/system/dict/type/${dictId}`,
    method: 'get',
  })
}
/**
 * 新增字典类型
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addType(data)
{
  return request({
    url: '/system/dict/type',
    method: 'post',
    data: data,
  })
}
/**
 * 修改字典类型
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateType(data)
{
  return request({
    url: '/system/dict/type',
    method: 'put',
    data: data,
  })
}
/**
 * 删除字典类型
 * @param {String|Number} dictId - 字典标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delType(dictId)
{
  return request({
    url: `/system/dict/type/${dictId}`,
    method: 'delete',
  })
}
/**
 * 刷新字典缓存
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function refreshCache()
{
  return request({
    url: '/system/dict/type/refreshCache',
    method: 'delete',
  })
}
/**
 * 获取字典选择框列表
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function optionselect()
{
  return request({
    url: '/system/dict/type/optionselect',
    method: 'get',
  })
}
