import type { DateRangeQuery, IsoTimestamp, JsonObject, PageQuery } from '../contracts'
import type { DeptTree } from './dept.types'
import type { MenuTree } from './menu.types'

export interface AddRole extends Role {
  deptIds?: number[]
  menuIds?: number[]
  type?: string | null
}

export interface RoleDeptQuery {
  depts?: DeptTree[]
  checkedKeys?: number[]
}

export interface RoleMenuQuery {
  menus?: MenuTree[]
  checkedKeys?: number[]
}

export interface Role {
  roleId?: number | null
  roleName?: string | null
  roleKey?: string | null
  roleSort?: number | null
  dataScope?: '1' | '2' | '3' | '4' | '5' | null
  menuCheckStrictly?: number | boolean | null
  deptCheckStrictly?: number | boolean | null
  status?: '0' | '1' | null
  delFlag?: '0' | '2' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
  admin?: boolean | null
}

export type RolePageQuery = RoleQuery & PageQuery

export type RoleQuery = DateRangeQuery & Role
