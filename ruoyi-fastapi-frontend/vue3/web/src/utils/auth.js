/**
 * 模块说明：工具 / 认证。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import Cookies from 'js-cookie'
const tokenKey = 'Admin-Token'
/**
 * 获取凭据
 * @returns {unknown} 当前处理结果
 */
export function getToken()
{
  return Cookies.get(tokenKey)
}
/**
 * 设置凭据
 * @param {String} token - 凭据
 * @returns {unknown} 当前处理结果
 */
export function setToken(token)
{
  return Cookies.set(tokenKey, token)
}
/**
 * 移除凭据
 * @returns {unknown} 当前处理结果
 */
export function removeToken()
{
  return Cookies.remove(tokenKey)
}
