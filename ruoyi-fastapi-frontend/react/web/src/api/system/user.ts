import request from '@/utils/request'
import { parseStrEmpty } from '@/utils/ruoyi'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  FlatResponse,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type { DeptTree } from '@/types/api/system/dept.types'
import type {
  AddUser,
  Avatar,
  EditUser,
  UpdateUserProfile,
  UserDetail,
  UserLocalePreference,
  UserPageQuery,
  UserProfile,
  UserRoleResponse,
  UserRow,
} from '@/types/api/system/user.types'

export type { User, UserRow } from '@/types/api/system/user.types'

// 查询用户列表
export function listUser(query: UserPageQuery) {
  return request<PageResponse<UserRow>>({
    url: '/system/user/list',
    method: 'get',
    params: query,
  })
}

// 查询用户详细
export function getUser(userId?: EntityId | null) {
  return request<FlatResponse<UserDetail>>({
    url: '/system/user/' + parseStrEmpty(userId),
    method: 'get',
  })
}

// 新增用户
export function addUser(data: AddUser) {
  return request<ApiResponse>({
    url: '/system/user',
    method: 'post',
    data: data,
  })
}

// 修改用户
export function updateUser(data: EditUser) {
  return request<ApiResponse>({
    url: '/system/user',
    method: 'put',
    data: data,
  })
}

// 删除用户
export function delUser(userId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/user/' + userId,
    method: 'delete',
  })
}

// 用户密码重置
export function resetUserPwd(userId: EntityId, password: string) {
  const data = {
    userId,
    password,
  }
  return request<ApiResponse>({
    url: '/system/user/resetPwd',
    method: 'put',
    data: data,
  })
}

// 用户状态修改
export function changeUserStatus(userId: EntityId, status: '0' | '1') {
  const data = {
    userId,
    status,
  }
  return request<ApiResponse>({
    url: '/system/user/changeStatus',
    method: 'put',
    data: data,
  })
}

// 查询用户个人信息
export function getUserProfile() {
  return request<FlatResponse<UserProfile>>({
    url: '/system/user/profile',
    method: 'get',
  })
}

// 查询服务端支持的显示时区
export function getTimezoneOptions() {
  return request<DataResponse<string[]>>({ url: '/system/user/profile/timezones', method: 'get' })
}

// 修改当前账号的显示时区
export function updateUserTimezone(timeZone: string) {
  return request<ApiResponse>({
    url: '/system/user/profile/timezone',
    method: 'put',
    data: { timeZone },
  })
}

// 修改当前账号的界面语言
export function updateUserLocale(locale: string) {
  return request<DataResponse<UserLocalePreference>>({
    url: '/system/user/profile/locale',
    method: 'put',
    data: { locale },
  })
}

// 修改用户个人信息
export function updateUserProfile(data: UpdateUserProfile) {
  return request<ApiResponse>({
    url: '/system/user/profile',
    method: 'put',
    data: data,
  })
}

// 用户密码重置
export function updateUserPwd(oldPassword: string, newPassword: string) {
  const data = {
    oldPassword,
    newPassword,
  }
  return request<ApiResponse>({
    url: '/system/user/profile/updatePwd',
    method: 'put',
    data: data,
  })
}

// 用户头像上传
export function uploadAvatar(data: FormData) {
  return request<FlatResponse<Avatar>>({
    url: '/system/user/profile/avatar',
    method: 'post',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    data: data,
  })
}

// 查询授权角色
export function getAuthRole(userId: EntityId) {
  return request<FlatResponse<UserRoleResponse>>({
    url: '/system/user/authRole/' + userId,
    method: 'get',
  })
}

// 保存授权角色
export function updateAuthRole(data: { userId: EntityId; roleIds: string }) {
  return request<ApiResponse>({
    url: '/system/user/authRole',
    method: 'put',
    params: data,
  })
}

// 查询部门下拉树结构
export function deptTreeSelect() {
  return request<DataResponse<DeptTree[]>>({
    url: '/system/user/deptTree',
    method: 'get',
  })
}
