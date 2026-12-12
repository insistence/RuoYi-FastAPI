/**
 * 模块说明：接口 / 系统管理 / 通知。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询公告列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listNotice(query)
{
  return request({
    url: '/system/notice/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询公告详细
 * @param {String|Number} noticeId - 通知标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getNotice(noticeId)
{
  return request({
    url: `/system/notice/${noticeId}`,
    method: 'get',
  })
}
/**
 * 新增公告
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addNotice(data)
{
  return request({
    url: '/system/notice',
    method: 'post',
    data: data,
  })
}
/**
 * 修改公告
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateNotice(data)
{
  return request({
    url: '/system/notice',
    method: 'put',
    data: data,
  })
}
/**
 * 删除公告
 * @param {String|Number} noticeId - 通知标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delNotice(noticeId)
{
  return request({
    url: `/system/notice/${noticeId}`,
    method: 'delete',
  })
}
/**
 * 首页顶部公告列表（带已读状态）
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listNoticeTop()
{
  return request({
    url: '/system/notice/listTop',
    method: 'get',
  })
}
/**
 * 标记公告已读
 * @param {String|Number} noticeId - 通知标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function markNoticeRead(noticeId)
{
  return request({
    url: '/system/notice/markRead',
    method: 'post',
    params: {
      noticeId,
    },
  })
}
/**
 * 批量标记已读
 * @param {Array} ids - 标识集合
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function markNoticeReadAll(ids)
{
  return request({
    url: '/system/notice/markReadAll',
    method: 'post',
    params: {
      ids,
    },
  })
}
/**
 * 查询公告已读用户列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listNoticeReadUsers(query)
{
  return request({
    url: '/system/notice/readUsers/list',
    method: 'get',
    params: query,
  })
}
