/**
 * 模块说明：接口 / 系统管理 / OAuth客户端。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 编码单个路径标识
 * @param {unknown} value - 值
 * @returns {unknown} 当前处理结果
 */
const encodePathSegment = (value) => encodeURIComponent(String(value))
/**
 * 分别编码批量操作中的路径标识
 * @param {unknown} value - 值
 * @returns {String} 处理后得到的文本
 */
const encodeBatchPath = (value) => String(value).split(',').map(encodePathSegment).join(',')
/**
 * 查询 OAuth 客户端列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOAuthClients(query)
{
  return request({
    url: '/system/oauth/client/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询 OAuth 客户端详情
 * @param {String} clientId - 客户端标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getOAuthClient(clientId)
{
  return request({
    url: `/system/oauth/client/${encodePathSegment(clientId)}`,
    method: 'get',
  })
}
/**
 * 新增 OAuth 客户端
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addOAuthClient(data)
{
  return request({
    url: '/system/oauth/client',
    method: 'post',
    data,
  })
}
/**
 * 修改 OAuth 客户端
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateOAuthClient(data)
{
  return request({
    url: '/system/oauth/client',
    method: 'put',
    data,
  })
}
/**
 * 删除 OAuth 客户端
 * @param {Array} clientIds - 客户端标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function deleteOAuthClients(clientIds)
{
  return request({
    url: `/system/oauth/client/${encodeBatchPath(clientIds)}`,
    method: 'delete',
  })
}
/**
 * 修改 OAuth 客户端状态
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function changeOAuthClientStatus(data)
{
  return request({
    url: '/system/oauth/client/changeStatus',
    method: 'put',
    data,
  })
}
/**
 * 轮换 OAuth 客户端密钥
 * @param {String} clientId - 客户端标识
 * @param {Object} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function rotateOAuthClientSecret(clientId, data = {})
{
  return request({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/secret`,
    method: 'post',
    data,
  })
}
/**
 * 删除 OAuth 客户端密钥
 * @param {String} clientId - 客户端标识
 * @param {String|Number} secretId - 密钥标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function revokeOAuthClientSecret(clientId, secretId)
{
  return request({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/secret/${encodePathSegment(secretId)}`,
    method: 'delete',
  })
}
/**
 * 新增 OAuth 客户端回调地址
 * @param {String} clientId - 客户端标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addOAuthClientUri(clientId, data)
{
  return request({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/uri`,
    method: 'post',
    data,
  })
}
/**
 * 删除 OAuth 客户端回调地址
 * @param {String} clientId - 客户端标识
 * @param {String|Number} uriId - 地址标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function deleteOAuthClientUri(clientId, uriId)
{
  return request({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/uri/${encodePathSegment(uriId)}`,
    method: 'delete',
  })
}
