/**
 * 模块说明：接口 / Login。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 登录方法
 * @param {unknown} username - Username
 * @param {unknown} password - 密码
 * @param {unknown} code - 代码
 * @param {unknown} uuid - Uuid
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function login(username, password, code, uuid)
{
  const data = {
    username,
    password,
    code,
    uuid,
  }
  return request({
    url: '/login',
    headers: {
      isToken: false,
      repeatSubmit: false,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    method: 'post',
    data: data,
  })
}
/**
 * 注册方法
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function register(data)
{
  return request({
    url: '/register',
    headers: {
      isToken: false,
    },
    method: 'post',
    data: data,
  })
}
/**
 * 获取用户详细信息
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getInfo()
{
  return request({
    url: '/getInfo',
    method: 'get',
  })
}
/**
 * 解锁屏幕
 * @param {unknown} password - 密码
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function unlockScreen(password)
{
  return request({
    url: '/unlockscreen',
    method: 'post',
    data: {
      password,
    },
  })
}
/**
 * 退出方法
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function logout()
{
  return request({
    url: '/logout',
    method: 'post',
  })
}
/**
 * 获取验证码
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getCodeImg()
{
  return request({
    url: '/captchaImage',
    headers: {
      isToken: false,
    },
    method: 'get',
    timeout: 20000,
  })
}
