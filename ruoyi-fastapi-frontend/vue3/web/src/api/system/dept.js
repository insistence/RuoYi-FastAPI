/**
 * 模块说明：接口 / 系统管理 / 部门。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询部门列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listDept(query)
{
  return request({
    url: '/system/dept/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询部门列表（排除节点）
 * @param {String|Number} deptId - 部门标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listDeptExcludeChild(deptId)
{
  return request({
    url: `/system/dept/list/exclude/${deptId}`,
    method: 'get',
  })
}
/**
 * 查询部门详细
 * @param {String|Number} deptId - 部门标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getDept(deptId)
{
  return request({
    url: `/system/dept/${deptId}`,
    method: 'get',
  })
}
/**
 * 新增部门
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addDept(data)
{
  return request({
    url: '/system/dept',
    method: 'post',
    data: data,
  })
}
/**
 * 修改部门
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateDept(data)
{
  return request({
    url: '/system/dept',
    method: 'put',
    data: data,
  })
}
/**
 * 保存部门排序
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateDeptSort(data)
{
  return request({
    url: '/system/dept/updateSort',
    method: 'put',
    data: data,
  })
}
/**
 * 删除部门
 * @param {String|Number} deptId - 部门标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delDept(deptId)
{
  return request({
    url: `/system/dept/${deptId}`,
    method: 'delete',
  })
}
