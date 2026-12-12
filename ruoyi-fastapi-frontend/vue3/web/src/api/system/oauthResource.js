/**
 * 模块说明：接口 / 系统管理 / OAuth资源。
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
 * 查询 OAuth 资源列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOAuthResources(query)
{
  return request({
    url: '/system/oauth/resource/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询 OAuth 资源详情
 * @param {String|Number} resourceId - 资源标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getOAuthResource(resourceId)
{
  return request({
    url: `/system/oauth/resource/${encodePathSegment(resourceId)}`,
    method: 'get',
  })
}
/**
 * 新增 OAuth 资源
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addOAuthResource(data)
{
  return request({
    url: '/system/oauth/resource',
    method: 'post',
    data,
  })
}
/**
 * 修改 OAuth 资源
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateOAuthResource(data)
{
  return request({
    url: '/system/oauth/resource',
    method: 'put',
    data,
  })
}
/**
 * 删除 OAuth 资源
 * @param {Array} resourceIds - 资源标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function deleteOAuthResources(resourceIds)
{
  return request({
    url: `/system/oauth/resource/${encodeBatchPath(resourceIds)}`,
    method: 'delete',
  })
}
/**
 * 修改 OAuth 资源状态
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function changeOAuthResourceStatus(data)
{
  return request({
    url: '/system/oauth/resource/changeStatus',
    method: 'put',
    data,
  })
}
// 查询 OAuth Scope 列表

// 查询 OAuth Scope 列表
/**
 * 查询 OAuth 范围 列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOAuthScopes(query)
{
  return request({
    url: '/system/oauth/scope/list',
    method: 'get',
    params: query,
  })
}
// 查询 OAuth Scope 详情

// 查询 OAuth Scope 详情
/**
 * 查询 OAuth 范围 详情
 * @param {String} scopeCode - 范围代码
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getOAuthScope(scopeCode)
{
  return request({
    url: `/system/oauth/scope/${encodePathSegment(scopeCode)}`,
    method: 'get',
  })
}
// 新增 OAuth Scope

// 新增 OAuth Scope
/**
 * 新增 OAuth 范围
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addOAuthScope(data)
{
  return request({
    url: '/system/oauth/scope',
    method: 'post',
    data,
  })
}
// 修改 OAuth Scope

// 修改 OAuth Scope
/**
 * 修改 OAuth 范围
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateOAuthScope(data)
{
  return request({
    url: '/system/oauth/scope',
    method: 'put',
    data,
  })
}
// 删除 OAuth Scope

// 删除 OAuth Scope
/**
 * 删除 OAuth 范围
 * @param {unknown} scopeCodes - 范围Codes
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function deleteOAuthScopes(scopeCodes)
{
  return request({
    url: `/system/oauth/scope/${encodeBatchPath(scopeCodes)}`,
    method: 'delete',
  })
}
// 修改 OAuth Scope 状态

// 修改 OAuth Scope 状态
/**
 * 修改 OAuth 范围 状态
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function changeOAuthScopeStatus(data)
{
  return request({
    url: '/system/oauth/scope/changeStatus',
    method: 'put',
    data,
  })
}
