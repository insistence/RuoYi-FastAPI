import type { DateRangeQuery, EntityId, IsoTimestamp, PageQuery } from '../contracts'
import type { Dept } from './dept.types'
import type { Post } from './post.types'
import type { Role } from './role.types'

export interface AddUser extends UserFields {
  roleIds?: number[] | null
  postIds?: number[] | null
  type?: string | null
}

export interface Avatar {
  imgUrl: string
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

export interface EditUser extends AddUser {
  role?: (Role | null)[] | null
}

export interface UpdateUserProfile {
  nickName?: string | null
  email?: string | null
  phonenumber?: string | null
  sex?: '0' | '1' | '2' | null
}

export interface UserDetail {
  data?: User | null
  postIds?: number[] | null
  posts: (Post | null)[]
  roleIds?: number[] | null
  roles: (Role | null)[]
}

export interface User extends UserRecord<number, string> {
  postIds?: string | null
  roleIds?: string | null
  dept?: Dept | null
  role?: (Role | null)[] | null
}

export type UserFields = Partial<UserRecord<number | null, string | null>>

export interface UserLocalePreference {
  locale: string
  revision: string
}

export type UserPageQuery = UserQuery & PageQuery

export interface UserProfile {
  data: User | null
  postGroup: string | null
  roleGroup: string | null
}

export type UserQuery = DateRangeQuery & UserFields

export type UserRolePageQuery = UserRoleQuery & PageQuery

export interface UserRoleQuery extends UserFields {
  roleId?: EntityId | null
  roleName?: string | null
  roleKey?: string | null
}

export interface UserRoleResponse {
  roles: (SelectedRole | null)[]
  user: User | null
}

export interface SelectedRole extends Role {
  flag?: boolean | null
}

export interface UserRow extends UserFields {
  dept?: Dept | null
}

export interface UserRecord<Id, Name> {
  userId: Id
  deptId?: number | null
  userName: Name
  nickName?: string | null
  userType?: string | null
  email?: string | null
  phonenumber?: string | null
  sex?: '0' | '1' | '2' | null
  avatar?: string | null
  locale?: string
  localeRevision?: string
  timeZone?: string
  password?: string | null
  status?: '0' | '1' | null
  delFlag?: '0' | '2' | null
  loginIp?: string | null
  loginDate?: IsoTimestamp | null
  pwdUpdateDate?: IsoTimestamp | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
  admin?: boolean | null
}
