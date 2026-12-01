import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  PageResponse,
} from '@/types/api/contracts'
import type { Post, PostPageQuery } from '@/types/api/system/post.types'

// 查询岗位列表
export function listPost(query?: PostPageQuery) {
  return request<PageResponse<Post>>({
    url: '/system/post/list',
    method: 'get',
    params: query,
  })
}

// 查询岗位详细
export function getPost(postId: EntityId) {
  return request<DataResponse<Post>>({
    url: '/system/post/' + postId,
    method: 'get',
  })
}

// 新增岗位
export function addPost(data: Post) {
  return request<ApiResponse>({
    url: '/system/post',
    method: 'post',
    data: data,
  })
}

// 修改岗位
export function updatePost(data: Post) {
  return request<ApiResponse>({
    url: '/system/post',
    method: 'put',
    data: data,
  })
}

// 删除岗位
export function delPost(postId: IdBatch) {
  return request<ApiResponse>({
    url: '/system/post/' + postId,
    method: 'delete',
  })
}
