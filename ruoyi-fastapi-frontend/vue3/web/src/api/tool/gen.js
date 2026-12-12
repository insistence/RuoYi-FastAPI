/**
 * 模块说明：接口 / 开发工具 / 代码生成。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询代码生成数据源选项
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listDataSources()
{
  return request({
    url: '/tool/gen/dataSources',
    method: 'get',
  })
}
/**
 * 查询生成表数据
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listTable(query)
{
  return request({
    url: '/tool/gen/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询db数据库列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listDbTable(query)
{
  return request({
    url: '/tool/gen/db/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询表详细信息
 * @param {String|Number} tableId - 表格标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getGenTable(tableId)
{
  return request({
    url: `/tool/gen/${tableId}`,
    method: 'get',
  })
}
/**
 * 修改代码生成信息
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateGenTable(data)
{
  return request({
    url: '/tool/gen',
    method: 'put',
    data: data,
  })
}
/**
 * 导入表
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function importTable(data)
{
  return request({
    url: '/tool/gen/importTable',
    method: 'post',
    params: data,
  })
}
/**
 * 创建表
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function createTable(data)
{
  return request({
    url: '/tool/gen/createTable',
    method: 'post',
    params: data,
  })
}
/**
 * 预览生成代码
 * @param {String|Number} tableId - 表格标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function previewTable(tableId)
{
  return request({
    url: `/tool/gen/preview/${tableId}`,
    method: 'get',
  })
}
/**
 * 删除表数据
 * @param {String|Number} tableId - 表格标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delTable(tableId)
{
  return request({
    url: `/tool/gen/${tableId}`,
    method: 'delete',
  })
}
/**
 * 生成代码（自定义路径）
 * @param {unknown} tableName - 表格名称
 * @param {unknown} dataSourceName - 数据来源名称
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function genCode(tableName, dataSourceName)
{
  return request({
    url: `/tool/gen/genCode/${tableName}`,
    method: 'get',
    params: {
      dataSourceName,
    },
  })
}
/**
 * 同步数据库
 * @param {unknown} tableName - 表格名称
 * @param {unknown} dataSourceName - 数据来源名称
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function synchDb(tableName, dataSourceName)
{
  return request({
    url: `/tool/gen/synchDb/${tableName}`,
    method: 'get',
    params: {
      dataSourceName,
    },
  })
}
