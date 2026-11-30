import type { DateRangeQuery, IsoTimestamp } from '../contracts'

export type MenuType = 'M' | 'C' | 'F'

export interface MenuDraft {
  menuName?: string | null
  menuNameI18n?: Record<string, string | null>
  parentId?: number | null
  orderNum?: number | null
  path?: string | null
  component?: string | null
  query?: string | null
  routeName?: string | null
  isFrame?: 0 | 1 | null
  isCache?: 0 | 1 | null
  menuType?: MenuType | null
  visible?: '0' | '1' | null
  status?: '0' | '1' | null
  perms?: string | null
  icon?: string | null
  remark?: string | null
}

export interface Menu extends MenuDraft {
  menuId?: number | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
}

export interface CreateMenu extends MenuDraft {
  menuName: string
  orderNum: number
  menuType: MenuType
}

export interface UpdateMenu extends CreateMenu {
  menuId: number
}

export type MenuBase = Omit<Menu, 'menuNameI18n'>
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
