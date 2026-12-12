/**
 * 模块说明：接口 / 系统管理 / 岗位。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询岗位列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listPost(query)
{
  return request({
    url: '/system/post/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询岗位详细
 * @param {String|Number} postId - 岗位标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getPost(postId)
{
  return request({
    url: `/system/post/${postId}`,
    method: 'get',
  })
}
/**
 * 新增岗位
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addPost(data)
{
  return request({
    url: '/system/post',
    method: 'post',
    data: data,
  })
}
/**
 * 修改岗位
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updatePost(data)
{
  return request({
    url: '/system/post',
    method: 'put',
    data: data,
  })
}
/**
 * 删除岗位
 * @param {String|Number} postId - 岗位标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delPost(postId)
{
  return request({
    url: `/system/post/${postId}`,
    method: 'delete',
  })
}
