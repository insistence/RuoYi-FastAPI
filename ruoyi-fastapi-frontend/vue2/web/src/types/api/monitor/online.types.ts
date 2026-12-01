import type { DateRangeQuery, IsoTimestamp } from '../contracts'

export interface Online {
  tokenId?: string | null
  userName?: string | null
  deptName?: string | null
  ipaddr?: string | null
  loginLocation?: string | null
  browser?: string | null
  os?: string | null
  loginTime?: IsoTimestamp | null
}

export type OnlineQuery = DateRangeQuery & Online
