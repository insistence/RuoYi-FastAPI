import type { IsoTimestamp } from '../contracts'

export interface Avatar {
  imgUrl: string
}

export interface AvatarUpload {
  name: string
  filePath: string
}

export interface CurrentUser {
  permissions: string[]
  roles: string[]
  user: User
  appTimezone: string
  pwdChrtype: string
  isDefaultModifyPwd: boolean
  isPasswordExpired: boolean
}

export interface UpdateUserProfile {
  nickName?: string | null
  email?: string | null
  phonenumber?: string | null
  sex?: '0' | '1' | '2' | null
}

export interface User extends UpdateUserProfile {
  userId: number
  userName: string
  avatar?: string | null
  locale?: string
  localeRevision?: string
  timeZone?: string
  createTime?: IsoTimestamp | null
}

export interface UserLocalePreference {
  locale: string
  revision: string
}

export interface UserProfile {
  data: User | null
  postGroup: string | null
  roleGroup: string | null
}
