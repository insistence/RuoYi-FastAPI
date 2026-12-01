import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

interface DictionaryFields {
  dictType?: string | null
  status?: '0' | '1' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export interface DictDataBase extends DictionaryFields {
  dictCode?: number | null
  dictSort?: number | null
  dictLabel?: string | null
  dictValue?: string | null
  listClass?: string | null
  cssClass?: string | null
  isDefault?: 'Y' | 'N' | null
}

export interface DictData extends DictDataBase {
  dictLabelI18n?: Record<string, string | null>
}

export type DictDataPageQuery = DateRangeQuery & DictDataBase & PageQuery

export interface DictTypeBase extends DictionaryFields {
  dictId?: number | null
  dictName?: string | null
}

export interface DictType extends DictTypeBase {
  dictNameI18n?: Record<string, string | null>
}

export type DictTypePageQuery = DateRangeQuery & DictTypeBase & PageQuery
