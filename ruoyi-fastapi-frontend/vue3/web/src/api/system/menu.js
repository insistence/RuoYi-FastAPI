/**
 * 模块说明：接口 / 系统管理 / 菜单。
 * 修改记录：2026/12/12 郑朝军 统一编码格式并补充函数注释，保留业务行为。
 */
import request from '@/utils/request'
/**
 * 查询菜单列表
 * @param {Object} query - 查询
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function listMenu(query)
{
  return request({
    url: '/system/menu/list',
    method: 'get',
    params: query,
  })
}
/**
 * 查询菜单详细
 * @param {String|Number} menuId - 菜单标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function getMenu(menuId)
{
  return request({
    url: `/system/menu/${menuId}`,
    method: 'get',
  })
}
/**
 * 查询菜单下拉树结构
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function treeselect()
{
  return request({
    url: '/system/menu/treeselect',
    method: 'get',
  })
}
/**
 * 根据角色ID查询菜单下拉树结构
 * @param {String|Number} roleId - 角色标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function roleMenuTreeselect(roleId)
{
  return request({
    url: `/system/menu/roleMenuTreeselect/${roleId}`,
    method: 'get',
  })
}
/**
 * 新增菜单
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function addMenu(data)
{
  return request({
    url: '/system/menu',
    method: 'post',
    data: data,
  })
}
/**
 * 修改菜单
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateMenu(data)
{
  return request({
    url: '/system/menu',
    method: 'put',
    data: data,
  })
}
/**
 * 保存菜单排序
 * @param {unknown} data - 数据
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function updateMenuSort(data)
{
  return request({
    url: '/system/menu/updateSort',
    method: 'put',
    data: data,
  })
}
/**
 * 删除菜单
 * @param {String|Number} menuId - 菜单标识
 * @returns {Promise<Object>} 异步操作完成后的结果
 */
export function delMenu(menuId)
{
  return request({
    url: `/system/menu/${menuId}`,
    method: 'delete',
  })
}
