import type { DateRangeQuery, IsoTimestamp } from '../contracts'

export interface Menu extends MenuBase {
  menuNameI18n?: Record<string, string | null>
}

export interface MenuBase {
  menuId?: number | null
  menuName?: string | null
  parentId?: number | null
  orderNum?: number | null
  path?: string | null
  component?: string | null
  query?: string | null
  routeName?: string | null
  isFrame?: 0 | 1 | null
  isCache?: 0 | 1 | null
  menuType?: 'M' | 'C' | 'F' | null
  visible?: '0' | '1' | null
  status?: '0' | '1' | null
  perms?: string | null
  icon?: string | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export type MenuQuery = DateRangeQuery & MenuBase

export interface MenuSort {
  menuIds: string
  orderNums: string
}

export interface MenuTree {
  id: number
  label: string
  labelI18n?: Record<string, string>
  parentId: number
  children?: MenuTree[] | null
}
