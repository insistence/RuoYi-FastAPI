/**
 * 模块说明：接口 / 系统管理 / 用户。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
import { parseStrEmpty } from '@/utils/ruoyi'
/**
 * 查询用户列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listUser(query)
{
  return request({
    url: '/system/user/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询用户详细
 * @param {String|Number} userId - 用户标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getUser(userId)
{
  return request({
    url: `/system/user/${parseStrEmpty(userId)}`,
    method: 'get',
  })
}
/**
 * 新增用户
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addUser(data)
{
  return request({
    url: '/system/user',
    method: 'post',
    data: data,
  })
}
/**
 * 修改用户
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateUser(data)
{
  return request({
    url: '/system/user',
    method: 'put',
    data: data,
  })
}
/**
 * 删除用户
 * @param {String|Number} userId - 用户标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delUser(userId)
{
  return request({
    url: `/system/user/${userId}`,
    method: 'delete',
  })
}
/**
 * 用户密码重置
 * @param {String|Number} userId - 用户标识
 * @param {unknown} password - 密码
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function resetUserPwd(userId, password)
{
  const data = {
    userId,
    password,
  }
  return request({
    url: '/system/user/resetPwd',
    method: 'put',
    data: data,
  })
}
/**
 * 用户状态修改
 * @param {String|Number} userId - 用户标识
 * @param {unknown} status - 状态
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function changeUserStatus(userId, status)
{
  const data = {
    userId,
    status,
  }
  return request({
    url: '/system/user/changeStatus',
    method: 'put',
    data: data,
  })
}
/**
 * 查询用户个人信息
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getUserProfile()
{
  return request({
    url: '/system/user/profile',
    method: 'get',
  })
}
/**
 * 查询服务端支持的显示时区
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getTimezoneOptions()
{
  return request({
    url: '/system/user/profile/timezones',
    method: 'get',
  })
}
/**
 * 修改当前账号的显示时区
 * @param {unknown} timeZone - 时间时区
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateUserTimezone(timeZone)
{
  return request({
    url: '/system/user/profile/timezone',
    method: 'put',
    data: {
      timeZone,
    },
  })
}
/**
 * 修改用户个人信息
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateUserProfile(data)
{
  return request({
    url: '/system/user/profile',
    method: 'put',
    data: data,
  })
}
/**
 * 用户密码重置
 * @param {unknown} oldPassword - 原密码
 * @param {unknown} newPassword - 新密码
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateUserPwd(oldPassword, newPassword)
{
  const data = {
    oldPassword,
    newPassword,
  }
  return request({
    url: '/system/user/profile/updatePwd',
    method: 'put',
    data: data,
  })
}
/**
 * 用户头像上传
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function uploadAvatar(data)
{
  return request({
    url: '/system/user/profile/avatar',
    method: 'post',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    data: data,
  })
}
/**
 * 查询授权角色
 * @param {String|Number} userId - 用户标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getAuthRole(userId)
{
  return request({
    url: `/system/user/authRole/${userId}`,
    method: 'get',
  })
}
/**
 * 保存授权角色
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateAuthRole(data)
{
  return request({
    url: '/system/user/authRole',
    method: 'put',
    params: data,
  })
}
/**
 * 查询部门下拉树结构
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function deptTreeSelect()
{
  return request({
    url: '/system/user/deptTree',
    method: 'get',
  })
}
