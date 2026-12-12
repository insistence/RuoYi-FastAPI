/**
 * 模块说明：接口 / 系统管理 / OAuth会话。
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
 * 查询 OAuth 会话列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOAuthSessions(query)
{
  return request({
    url: '/system/oauth/session/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询 OAuth 会话详情
 * @param {unknown} sid - Sid
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getOAuthSession(sid)
{
  return request({
    url: `/system/oauth/session/${encodePathSegment(sid)}`,
    method: 'get',
  })
}
/**
 * 撤销 OAuth 会话
 * @param {unknown} sids - Sids
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function revokeOAuthSessions(sids, data)
{
  return request({
    url: `/system/oauth/session/${encodeBatchPath(sids)}`,
    method: 'delete',
    data,
  })
}
/**
 * 按用户撤销 OAuth 会话
 * @param {String|Number} userId - 用户标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function revokeUserOAuthSessions(userId, data)
{
  return request({
    url: `/system/oauth/session/user/${encodePathSegment(userId)}`,
    method: 'delete',
    data,
  })
}
/**
 * 查询 OAuth 授权列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOAuthGrants(query)
{
  return request({
    url: '/system/oauth/grant/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询用户应用独立访问策略
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOAuthAccessPolicies(query)
{
  return request({
    url: '/system/oauth/grant/access/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询 OAuth 授权详情
 * @param {String|Number} grantId - 授权标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getOAuthGrant(grantId)
{
  return request({
    url: `/system/oauth/grant/${encodePathSegment(grantId)}`,
    method: 'get',
  })
}
/**
 * 撤销 OAuth 授权
 * @param {Array} grantIds - 授权标识集合
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function revokeOAuthGrants(grantIds, data)
{
  return request({
    url: `/system/oauth/grant/${encodeBatchPath(grantIds)}`,
    method: 'delete',
    data,
  })
}
/**
 * 禁止用户访问应用或解除禁止
 * @param {String|Number} userId - 用户标识
 * @param {String} clientId - 客户端标识
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function setOAuthClientAccess(userId, clientId, data)
{
  return request({
    url: `/system/oauth/grant/user/${encodePathSegment(userId)}/client/${encodePathSegment(clientId)}/access`,
    method: 'put',
    data,
  })
}
/**
 * 查询 OIDC 签名密钥列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listOidcKeys(query)
{
  return request({
    url: '/system/oauth/key/list',
    method: 'get',
    params: query,
  })
}
/**
 * 创建 OIDC 签名密钥轮换计划
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function rotateOidcKey(data)
{
  return request({
    url: '/system/oauth/key/rotate',
    method: 'post',
    data,
  })
}
/**
 * 激活 OIDC 签名密钥
 * @param {unknown} kid - 密钥标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function activateOidcKey(kid)
{
  return request({
    url: `/system/oauth/key/${encodePathSegment(kid)}/activate`,
    method: 'put',
  })
}
/**
 * 停止使用 OIDC 签名密钥
 * @param {unknown} kid - 密钥标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function retireOidcKey(kid)
{
  return request({
    url: `/system/oauth/key/${encodePathSegment(kid)}/retire`,
    method: 'put',
  })
}
/**
 * 删除 OIDC 签名密钥
 * @param {unknown} kid - 密钥标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function deleteOidcKey(kid)
{
  return request({
    url: `/system/oauth/key/${encodePathSegment(kid)}`,
    method: 'delete',
  })
}
