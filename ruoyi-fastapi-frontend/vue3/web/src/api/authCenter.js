/**
 * 模块说明：接口 / 认证Center。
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
 * 构造认证交互请求头
 * @param {unknown} csrfToken - CSRF凭据凭据
 * @returns {Object} 处理后得到的对象
 */
const interactionHeaders = (csrfToken) => ({
  isToken: false,
  repeatSubmit: false,
  ...(csrfToken
    ? {
        'X-CSRF-Token': csrfToken,
      }
    : {}),
})
/**
 * 使用认证中心根路径发送协议交互请求
 * @param {Object} config - 配置
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
const issuerRequest = (config) =>
  request({
    baseURL: '',
    ...config,
  })
/**
 * 通过常规 API 前缀读取公开功能状态，不需要交互或管理后台凭据。
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getAuthCenterStatus()
{
  return request({
    url: '/auth/status',
    method: 'get',
    headers: interactionHeaders(),
    timeout: 5000,
    skipErrorMessage: true,
  })
}
/**
 * 查询认证交互状态
 * @param {String|Number} interactionId - 认证交互标识
 * @param {unknown} csrfToken - CSRF凭据凭据
 * @returns {unknown} 当前处理结果
 */
export function getInteraction(interactionId, csrfToken)
{
  return issuerRequest({
    url: `/auth/interaction/${encodePathSegment(interactionId)}`,
    method: 'get',
    headers: interactionHeaders(csrfToken),
  })
}
/**
 * 查询认证验证码
 * @param {String|Number} interactionId - 认证交互标识
 * @returns {unknown} 当前处理结果
 */
export function getInteractionCaptcha(interactionId)
{
  return issuerRequest({
    url: `/auth/interaction/${encodePathSegment(interactionId)}/captcha`,
    method: 'get',
    headers: interactionHeaders(),
  })
}
/**
 * 提交认证登录
 * @param {String|Number} interactionId - 认证交互标识
 * @param {unknown} csrfToken - CSRF凭据凭据
 * @param {unknown} data - 数据
 * @returns {unknown} 当前处理结果
 */
export function submitInteractionLogin(interactionId, csrfToken, data)
{
  return issuerRequest({
    url: `/auth/interaction/${encodePathSegment(interactionId)}/login`,
    method: 'post',
    headers: interactionHeaders(csrfToken),
    data,
  })
}
/**
 * 提交密码更新
 * @param {String|Number} interactionId - 认证交互标识
 * @param {unknown} csrfToken - CSRF凭据凭据
 * @param {unknown} data - 数据
 * @returns {unknown} 当前处理结果
 */
export function submitInteractionPasswordChange(interactionId, csrfToken, data)
{
  return issuerRequest({
    url: `/auth/interaction/${encodePathSegment(interactionId)}/change-password`,
    method: 'post',
    headers: interactionHeaders(csrfToken),
    data,
  })
}
/**
 * 提交授权确认
 * @param {String|Number} interactionId - 认证交互标识
 * @param {unknown} csrfToken - CSRF凭据凭据
 * @param {unknown} data - 数据
 * @returns {unknown} 当前处理结果
 */
export function submitInteractionConsent(interactionId, csrfToken, data)
{
  return issuerRequest({
    url: `/auth/interaction/${encodePathSegment(interactionId)}/consent`,
    method: 'post',
    headers: interactionHeaders(csrfToken),
    data,
  })
}
/**
 * 取消认证交互
 * @param {String|Number} interactionId - 认证交互标识
 * @param {unknown} csrfToken - CSRF凭据凭据
 * @returns {unknown} 当前处理结果
 */
export function cancelInteraction(interactionId, csrfToken)
{
  return issuerRequest({
    url: `/auth/interaction/${encodePathSegment(interactionId)}/cancel`,
    method: 'post',
    headers: interactionHeaders(csrfToken),
  })
}
/**
 * 完成交互并取得已经绑定的外部跳转地址
 * @param {String|Number} interactionId - 认证交互标识
 * @param {unknown} csrfToken - CSRF凭据凭据
 * @returns {unknown} 当前处理结果
 */
export function completeInteraction(interactionId, csrfToken)
{
  return issuerRequest({
    url: `/auth/interaction/${encodePathSegment(interactionId)}/complete`,
    method: 'post',
    headers: interactionHeaders(csrfToken),
  })
}
