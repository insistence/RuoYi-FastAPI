export type IsoTimestamp = string
export type EntityId = string | number
export type IdBatch<T extends EntityId = EntityId> = T | readonly T[]

export type JsonValue = string | number | boolean | null | JsonObject | JsonValue[]
export interface JsonObject {
  [key: string]: JsonValue
}

/** ResponseBaseModel and ResponseUtil in the FastAPI application. */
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

/** Some list endpoints only supply rows and total. */
export interface RowsResponse<T> extends ApiResponse {
  rows: T[]
  total: number
}

export interface PageResponse<T> extends RowsResponse<T> {
  pageNum: number
  pageSize: number
  hasNext: boolean
}

/** FastAPI DynamicResponseModel merges the payload into the response envelope. */
export type FlatResponse<T extends object> = ApiResponse & T

export type UploadResponse = FlatResponse<{
  fileName: string | null
  newFileName: string | null
  originalFilename: string | null
  url: string | null
  fileId: string | null
  accessType: 'public' | 'private' | null
  downloadUrl: string | null
}>

export interface PageQuery {
  pageNum?: number
  pageSize?: number
}

export interface DateRangeQuery {
  beginTime?: string | null
  endTime?: string | null
  params?: { beginTime?: string | null; endTime?: string | null } | null
}
