import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

export interface Notice {
  noticeId?: number | null
  noticeTitle?: string | null
  noticeType?: '1' | '2' | null
  noticeContent?: string | null
  status?: '0' | '1' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export type NoticePageQuery = NoticeQuery & PageQuery

export type NoticeQuery = DateRangeQuery & Notice

export interface NoticeReadUser {
  userId: number
  userName: string
  nickName: string
  deptName?: string | null
  phonenumber?: string | null
  readTime: IsoTimestamp
}

export interface NoticeReadUserPageQuery extends PageQuery {
  noticeId: number
  searchValue?: string | null
}

export interface NoticeTopResponse {
  data: NoticeTop[]
  unreadCount: number
}

export interface NoticeTop {
  noticeId: number
  noticeTitle: string
  noticeType: '1' | '2'
  status: '0' | '1'
  createBy?: string | null
  createTime?: IsoTimestamp | null
  isRead?: boolean
}
