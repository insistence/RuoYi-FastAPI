import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  FlatResponse,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type {
  Notice,
  NoticePageQuery,
  NoticeReadUser,
  NoticeReadUserPageQuery,
  NoticeTopResponse,
} from '@/types/api/system/notice.types'

// 查询公告列表
export function listNotice(query: NoticePageQuery) {
  return request<PageResponse<Notice>>({
    url: '/system/notice/list',
    method: 'get',
    params: query,
  })
}

// 查询公告详细
export function getNotice(noticeId: EntityId) {
  return request<DataResponse<Notice>>({
    url: '/system/notice/' + noticeId,
    method: 'get',
  })
}

// 新增公告
export function addNotice(data: Notice) {
  return request<ApiResponse>({
    url: '/system/notice',
    method: 'post',
    data: data,
  })
}

// 修改公告
export function updateNotice(data: Notice) {
  return request<ApiResponse>({
    url: '/system/notice',
    method: 'put',
    data: data,
  })
}

// 删除公告
export function delNotice(noticeId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/notice/' + noticeId,
    method: 'delete',
  })
}

// 首页顶部公告列表（带已读状态）
export function listNoticeTop() {
  return request<FlatResponse<NoticeTopResponse>>({
    url: '/system/notice/listTop',
    method: 'get',
  })
}

// 标记公告已读
export function markNoticeRead(noticeId: EntityId) {
  return request<ApiResponse>({
    url: '/system/notice/markRead',
    method: 'post',
    params: { noticeId },
  })
}

// 批量标记已读
export function markNoticeReadAll(ids: string) {
  return request<ApiResponse>({
    url: '/system/notice/markReadAll',
    method: 'post',
    params: { ids },
  })
}

// 查询公告已读用户列表
export function listNoticeReadUsers(query: NoticeReadUserPageQuery) {
  return request<PageResponse<NoticeReadUser>>({
    url: '/system/notice/readUsers/list',
    method: 'get',
    params: query,
  })
}
