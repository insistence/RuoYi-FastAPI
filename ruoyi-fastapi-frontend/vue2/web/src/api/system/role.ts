import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  FlatResponse,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type { AddRole, Role, RoleDeptQuery, RolePageQuery } from '@/types/api/system/role.types'
import type { User, UserRolePageQuery } from '@/types/api/system/user.types'

// 查询角色列表
export function listRole(query: RolePageQuery) {
  return request<PageResponse<Role>>({
    url: '/system/role/list',
    method: 'get',
    params: query,
  })
}

// 查询角色详细
export function getRole(roleId: EntityId) {
  return request<DataResponse<Role>>({
    url: '/system/role/' + roleId,
    method: 'get',
  })
}

// 新增角色
export function addRole(data: AddRole) {
  return request<ApiResponse>({
    url: '/system/role',
    method: 'post',
    data: data,
  })
}

// 修改角色
export function updateRole(data: AddRole) {
  return request<ApiResponse>({
    url: '/system/role',
    method: 'put',
    data: data,
  })
}

// 角色数据权限
export function dataScope(data: AddRole) {
  return request<ApiResponse>({
    url: '/system/role/dataScope',
    method: 'put',
    data: data,
  })
}

// 角色状态修改
export function changeRoleStatus(roleId: EntityId, status: '0' | '1') {
  const data = {
    roleId,
    status,
  }
  return request<ApiResponse>({
    url: '/system/role/changeStatus',
    method: 'put',
    data: data,
  })
}

// 删除角色
export function delRole(roleId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/role/' + roleId,
    method: 'delete',
  })
}

// 查询角色已授权用户列表
export function allocatedUserList(query: UserRolePageQuery) {
  return request<PageResponse<User>>({
    url: '/system/role/authUser/allocatedList',
    method: 'get',
    params: query,
  })
}

// 查询角色未授权用户列表
export function unallocatedUserList(query: UserRolePageQuery) {
  return request<PageResponse<User>>({
    url: '/system/role/authUser/unallocatedList',
    method: 'get',
    params: query,
  })
}

// 取消用户授权角色
export function authUserCancel(data: { userId: EntityId; roleId: EntityId }) {
  return request<ApiResponse>({
    url: '/system/role/authUser/cancel',
    method: 'put',
    data: data,
  })
}

// 批量取消用户授权角色
export function authUserCancelAll(data: { userIds: string; roleId: EntityId }) {
  return request<ApiResponse>({
    url: '/system/role/authUser/cancelAll',
    method: 'put',
    params: data,
  })
}

// 授权用户选择
export function authUserSelectAll(data: { userIds: string; roleId: EntityId }) {
  return request<ApiResponse>({
    url: '/system/role/authUser/selectAll',
    method: 'put',
    params: data,
  })
}

// 根据角色ID查询部门树结构
export function deptTreeSelect(roleId: EntityId) {
  return request<FlatResponse<RoleDeptQuery>>({
    url: '/system/role/deptTree/' + roleId,
    method: 'get',
  })
}
