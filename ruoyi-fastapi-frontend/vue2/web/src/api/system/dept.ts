import request from '@/utils/request'
import type { ApiResponse, DataResponse, EntityId, IdBatch } from '@/types/api/contracts'
import type { Dept, DeptQuery, DeptSort } from '@/types/api/system/dept.types'

// 查询部门列表
export function listDept(query?: DeptQuery) {
  return request<DataResponse<Dept[]>>({
    url: '/system/dept/list',
    method: 'get',
    params: query,
  })
}

// 查询部门列表（排除节点）
export function listDeptExcludeChild(deptId: EntityId) {
  return request<DataResponse<Dept[]>>({
    url: '/system/dept/list/exclude/' + deptId,
    method: 'get',
  })
}

// 查询部门详细
export function getDept(deptId: EntityId) {
  return request<DataResponse<Dept>>({
    url: '/system/dept/' + deptId,
    method: 'get',
  })
}

// 新增部门
export function addDept(data: Dept) {
  return request<ApiResponse>({
    url: '/system/dept',
    method: 'post',
    data: data,
  })
}

// 修改部门
export function updateDept(data: Dept) {
  return request<ApiResponse>({
    url: '/system/dept',
    method: 'put',
    data: data,
  })
}

// 保存部门排序
export function updateDeptSort(data: DeptSort) {
  return request<ApiResponse>({
    url: '/system/dept/updateSort',
    method: 'put',
    data: data,
  })
}

// 删除部门
export function delDept(deptId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/dept/' + deptId,
    method: 'delete',
  })
}
