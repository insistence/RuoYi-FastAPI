export type IsoTimestamp = string
export type EntityId = string | number
export type IdBatch<T extends EntityId = EntityId> = T | readonly T[]

export interface ApiResponse {
  code: number
  msg: string
  msgKey?: string | null
  msgParams?: Record<string, unknown> | null
  msgDomain?: string | null
  msgCount?: number | null
  msgPluralKey?: string | null
  success: boolean
  time: IsoTimestamp
}

export interface DataResponse<T> extends ApiResponse {
  data: T
}

export interface PageResponse<T> extends ApiResponse {
  rows: T[]
  total: number
  pageNum: number
  pageSize: number
  hasNext: boolean
}

export type FlatResponse<T extends object> = ApiResponse & T

export interface PageQuery {
  pageNum?: number
  pageSize?: number
}

export interface DateRangeQuery {
  beginTime?: string | null
  endTime?: string | null
}
