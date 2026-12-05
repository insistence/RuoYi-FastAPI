import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

export type LoginLogPageQuery = LoginLogQuery & PageQuery

export interface LoginLogQuery extends DateRangeQuery, Logininfor {
  orderByColumn?: string | null
  isAsc?: 'ascending' | 'descending' | null
}

export interface Logininfor {
  infoId?: number | null
  userName?: string | null
  ipaddr?: string | null
  loginLocation?: string | null
  browser?: string | null
  os?: string | null
  status?: '0' | '1' | null
  msg?: string | null
  loginTime?: IsoTimestamp | null
}

export type LoginAnalyticsDays = 7 | 14

export interface LoginAnalyticsGroup {
  name: string | null
  value: number
  other: boolean
}

export interface LoginAnalytics {
  allTimeTotal: number
  total: number
  success: number
  failed: number
  activeAccounts: number
  daily: { date: string; total: number; success: number }[]
  browsers: LoginAnalyticsGroup[]
  systems: LoginAnalyticsGroup[]
  recent: { userName: string | null; loginTime: IsoTimestamp; status: string | null }[]
}

export interface OperLog {
  operId?: number | null
  title?: string | null
  businessType?:
    | 0
    | 1
    | 2
    | 3
    | 4
    | 5
    | 6
    | 7
    | 8
    | 9
    | '0'
    | '1'
    | '2'
    | '3'
    | '4'
    | '5'
    | '6'
    | '7'
    | '8'
    | '9'
    | null
  method?: string | null
  requestMethod?: string | null
  operatorType?: 0 | 1 | 2 | null
  operName?: string | null
  deptName?: string | null
  operUrl?: string | null
  operIp?: string | null
  operLocation?: string | null
  operParam?: string | null
  jsonResult?: string | null
  status?: 0 | 1 | '0' | '1' | null
  errorMsg?: string | null
  operTime?: IsoTimestamp | null
  costTime?: number | null
}

export type OperLogPageQuery = OperLogQuery & PageQuery

export interface OperLogQuery extends DateRangeQuery, OperLog {
  orderByColumn?: string | null
  isAsc?: 'ascending' | 'descending' | null
}
