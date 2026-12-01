import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

export interface DictData extends DictDataBase {
  dictLabelI18n?: Record<string, string | null>
}

export interface DictDataBase {
  dictCode?: number | null
  dictSort?: number | null
  dictLabel?: string | null
  dictValue?: string | null
  dictType?: string | null
  cssClass?: string | null
  listClass?: string | null
  isDefault?: 'Y' | 'N' | null
  status?: '0' | '1' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export type DictDataPageQuery = DictDataQuery & PageQuery

export type DictDataQuery = DateRangeQuery & DictDataBase

export interface DictType extends DictTypeBase {
  dictNameI18n?: Record<string, string | null>
}

export interface DictTypeBase {
  dictId?: number | null
  dictName?: string | null
  dictType?: string | null
  status?: '0' | '1' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export type DictTypePageQuery = DictTypeQuery & PageQuery

export type DictTypeQuery = DateRangeQuery & DictTypeBase
