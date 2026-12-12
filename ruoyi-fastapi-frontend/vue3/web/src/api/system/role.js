/**
 * 模块说明：接口 / 系统管理 / 角色。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询角色列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listRole(query)
{
  return request({
    url: '/system/role/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询角色详细
 * @param {String|Number} roleId - 角色标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getRole(roleId)
{
  return request({
    url: `/system/role/${roleId}`,
    method: 'get',
  })
}
/**
 * 新增角色
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addRole(data)
{
  return request({
    url: '/system/role',
    method: 'post',
    data: data,
  })
}
/**
 * 修改角色
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateRole(data)
{
  return request({
    url: '/system/role',
    method: 'put',
    data: data,
  })
}
/**
 * 角色数据权限
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function dataScope(data)
{
  return request({
    url: '/system/role/dataScope',
    method: 'put',
    data: data,
  })
}
/**
 * 角色状态修改
 * @param {String|Number} roleId - 角色标识
 * @param {unknown} status - 状态
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function changeRoleStatus(roleId, status)
{
  const data = {
    roleId,
    status,
  }
  return request({
    url: '/system/role/changeStatus',
    method: 'put',
    data: data,
  })
}
/**
 * 删除角色
 * @param {String|Number} roleId - 角色标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delRole(roleId)
{
  return request({
    url: `/system/role/${roleId}`,
    method: 'delete',
  })
}
/**
 * 查询角色已授权用户列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function allocatedUserList(query)
{
  return request({
    url: '/system/role/authUser/allocatedList',
    method: 'get',
    params: query,
  })
}
/**
 * 查询角色未授权用户列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function unallocatedUserList(query)
{
  return request({
    url: '/system/role/authUser/unallocatedList',
    method: 'get',
    params: query,
  })
}
/**
 * 取消用户授权角色
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function authUserCancel(data)
{
  return request({
    url: '/system/role/authUser/cancel',
    method: 'put',
    data: data,
  })
}
/**
 * 批量取消用户授权角色
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function authUserCancelAll(data)
{
  return request({
    url: '/system/role/authUser/cancelAll',
    method: 'put',
    params: data,
  })
}
/**
 * 授权用户选择
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function authUserSelectAll(data)
{
  return request({
    url: '/system/role/authUser/selectAll',
    method: 'put',
    params: data,
  })
}
/**
 * 根据角色ID查询部门树结构
 * @param {String|Number} roleId - 角色标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function deptTreeSelect(roleId)
{
  return request({
    url: `/system/role/deptTree/${roleId}`,
    method: 'get',
  })
}
