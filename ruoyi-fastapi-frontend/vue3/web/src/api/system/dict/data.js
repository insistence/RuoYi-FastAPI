/**
 * 模块说明：接口 / 系统管理 / 字典 / 数据。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询字典数据列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listData(query)
{
  return request({
    url: '/system/dict/data/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询字典数据详细
 * @param {unknown} dictCode - 字典代码
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getData(dictCode)
{
  return request({
    url: `/system/dict/data/${dictCode}`,
    method: 'get',
  })
}
/**
 * 根据字典类型查询字典数据信息
 * @param {unknown} dictType - 字典类型
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getDicts(dictType)
{
  return request({
    url: `/system/dict/data/type/${dictType}`,
    method: 'get',
  })
}
/**
 * 新增字典数据
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addData(data)
{
  return request({
    url: '/system/dict/data',
    method: 'post',
    data: data,
  })
}
/**
 * 修改字典数据
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateData(data)
{
  return request({
    url: '/system/dict/data',
    method: 'put',
    data: data,
  })
}
/**
 * 删除字典数据
 * @param {unknown} dictCode - 字典代码
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delData(dictCode)
{
  return request({
    url: `/system/dict/data/${dictCode}`,
    method: 'delete',
  })
}
