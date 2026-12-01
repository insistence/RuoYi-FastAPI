import upload from '@/utils/upload'
import request from '@/utils/request'
import type { ApiResponse, DataResponse, FlatResponse } from '@/types/api/contracts'
import type {
  Avatar,
  AvatarUpload,
  UpdateUserProfile,
  UserLocalePreference,
  UserProfile,
} from '@/types/api/system/user.types'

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

// 用户头像上传
export function uploadAvatar(data: AvatarUpload) {
  return upload<FlatResponse<Avatar>>({
    url: '/system/user/profile/avatar',
    name: data.name,
    filePath: data.filePath,
  })
}
