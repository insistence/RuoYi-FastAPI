import type { DateRangeQuery, IsoTimestamp, PageQuery } from '../contracts'

export interface Post {
  postId?: number | null
  postCode?: string | null
  postName?: string | null
  postSort?: number | null
  status?: '0' | '1' | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
  remark?: string | null
}

export type PostPageQuery = PostQuery & PageQuery

export type PostQuery = DateRangeQuery & Post
