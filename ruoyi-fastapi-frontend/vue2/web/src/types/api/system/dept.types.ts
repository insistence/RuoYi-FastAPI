import type { DateRangeQuery, IsoTimestamp } from '../contracts'

export interface Dept {
  deptId?: number | null
  parentId?: number | null
  ancestors?: string | null
  deptName?: string | null
  orderNum?: number | null
  leader?: string | null
  phone?: string | null
  email?: string | null
  status?: '0' | '1' | null
  delFlag?: '0' | '2' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
}

export type DeptQuery = DateRangeQuery & Dept

export interface DeptSort {
  deptIds: string
  orderNums: string
}

export interface DeptTree {
  id: number
  label: string
  parentId: number
  children?: DeptTree[] | null
}
