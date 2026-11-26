import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  RowsResponse,
} from '@/types/api/contracts'
import type {
  ResourceCreate,
  ResourcePageQuery,
  ResourceStatus,
  ResourceUpdate,
  ResourceView,
  Scope,
  ScopePageQuery,
  ScopeStatus,
} from '@/types/api/system/oauthResource.types'

// 编码单个路径标识
const encodePathSegment = (value: EntityId) => encodeURIComponent(String(value))
// 分别编码批量操作中的路径标识
const encodeBatchPath = (value: IdBatch<string>) =>
  String(value).split(',').map(encodePathSegment).join(',')

// 查询 OAuth 资源列表
export function listOAuthResources(query: ResourcePageQuery) {
  return request<RowsResponse<ResourceView>>({
    url: '/system/oauth/resource/list',
    method: 'get',
    params: query,
  })
}

// 查询 OAuth 资源详情
export function getOAuthResource(resourceId: string) {
  return request<DataResponse<ResourceView>>({
    url: `/system/oauth/resource/${encodePathSegment(resourceId)}`,
    method: 'get',
  })
}

// 新增 OAuth 资源
export function addOAuthResource(data: ResourceCreate) {
  return request<DataResponse<ResourceView>>({
    url: '/system/oauth/resource',
    method: 'post',
    data,
  })
}

// 修改 OAuth 资源
export function updateOAuthResource(data: ResourceUpdate) {
  return request<DataResponse<ResourceView>>({
    url: '/system/oauth/resource',
    method: 'put',
    data,
  })
}

// 删除 OAuth 资源
export function deleteOAuthResources(resourceIds: IdBatch<string>) {
  return request<ApiResponse>({
    url: `/system/oauth/resource/${encodeBatchPath(resourceIds)}`,
    method: 'delete',
  })
}

// 修改 OAuth 资源状态
export function changeOAuthResourceStatus(data: ResourceStatus) {
  return request<DataResponse<ResourceView>>({
    url: '/system/oauth/resource/changeStatus',
    method: 'put',
    data,
  })
}

// 查询 OAuth Scope 列表
export function listOAuthScopes(query: ScopePageQuery) {
  return request<RowsResponse<Scope>>({
    url: '/system/oauth/scope/list',
    method: 'get',
    params: query,
  })
}

// 查询 OAuth Scope 详情
export function getOAuthScope(scopeCode: string) {
  return request<DataResponse<Scope>>({
    url: `/system/oauth/scope/${encodePathSegment(scopeCode)}`,
    method: 'get',
  })
}

// 新增 OAuth Scope
export function addOAuthScope(data: Scope) {
  return request<DataResponse<Scope>>({
    url: '/system/oauth/scope',
    method: 'post',
    data,
  })
}

// 修改 OAuth Scope
export function updateOAuthScope(data: Scope) {
  return request<DataResponse<Scope>>({
    url: '/system/oauth/scope',
    method: 'put',
    data,
  })
}

// 删除 OAuth Scope
export function deleteOAuthScopes(scopeCodes: string) {
  return request<ApiResponse>({
    url: `/system/oauth/scope/${encodeBatchPath(scopeCodes)}`,
    method: 'delete',
  })
}

// 修改 OAuth Scope 状态
export function changeOAuthScopeStatus(data: ScopeStatus) {
  return request<DataResponse<Scope>>({
    url: '/system/oauth/scope/changeStatus',
    method: 'put',
    data,
  })
}
