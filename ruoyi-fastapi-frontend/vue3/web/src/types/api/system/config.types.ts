import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

export interface Config {
  configId?: number | null
  configName?: string | null
  configKey?: string | null
  configValue?: string | null
  configType?: 'Y' | 'N' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export type ConfigPageQuery = ConfigQuery & PageQuery

export type ConfigQuery = DateRangeQuery & Config
