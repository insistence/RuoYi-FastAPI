import request from '@/utils/request'
import type {
  ApiResponse,
  DataResponse,
  EntityId,
  IdBatch,
  RowsResponse,
} from '@/types/api/contracts'
import type {
  ClientCreate,
  ClientPageQuery,
  ClientSecretResponse,
  ClientStatus,
  ClientUpdate,
  ClientUri,
  ClientView,
  SecretRotation,
} from '@/types/api/system/oauthClient.types'

// 编码单个路径标识
const encodePathSegment = (value: EntityId) => encodeURIComponent(String(value))
// 分别编码批量操作中的路径标识
const encodeBatchPath = (value: IdBatch<string>) =>
  String(value).split(',').map(encodePathSegment).join(',')

// 查询 OAuth 客户端列表
export function listOAuthClients(query: ClientPageQuery) {
  return request<RowsResponse<ClientView>>({
    url: '/system/oauth/client/list',
    method: 'get',
    params: query,
  })
}

// 查询 OAuth 客户端详情
export function getOAuthClient(clientId: string) {
  return request<DataResponse<ClientView>>({
    url: `/system/oauth/client/${encodePathSegment(clientId)}`,
    method: 'get',
  })
}

// 新增 OAuth 客户端
export function addOAuthClient(data: ClientCreate) {
  return request<DataResponse<ClientView>>({
    url: '/system/oauth/client',
    method: 'post',
    data,
  })
}

// 修改 OAuth 客户端
export function updateOAuthClient(data: ClientUpdate) {
  return request<DataResponse<ClientView>>({
    url: '/system/oauth/client',
    method: 'put',
    data,
  })
}

// 删除 OAuth 客户端
export function deleteOAuthClients(clientIds: IdBatch<string>) {
  return request<ApiResponse>({
    url: `/system/oauth/client/${encodeBatchPath(clientIds)}`,
    method: 'delete',
  })
}

// 修改 OAuth 客户端状态
export function changeOAuthClientStatus(data: ClientStatus) {
  return request<DataResponse<ClientView>>({
    url: '/system/oauth/client/changeStatus',
    method: 'put',
    data,
  })
}

// 轮换 OAuth 客户端密钥
export function rotateOAuthClientSecret(clientId: string, data: SecretRotation = {}) {
  return request<DataResponse<ClientSecretResponse>>({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/secret`,
    method: 'post',
    data,
  })
}

// 删除 OAuth 客户端密钥
export function revokeOAuthClientSecret(clientId: string, secretId: string) {
  return request<DataResponse<boolean>>({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/secret/${encodePathSegment(secretId)}`,
    method: 'delete',
  })
}

// 新增 OAuth 客户端回调地址
export function addOAuthClientUri(clientId: string, data: ClientUri) {
  return request<DataResponse<number>>({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/uri`,
    method: 'post',
    data,
  })
}

// 删除 OAuth 客户端回调地址
export function deleteOAuthClientUri(clientId: string, uriId: EntityId) {
  return request<DataResponse<boolean>>({
    url: `/system/oauth/client/${encodePathSegment(clientId)}/uri/${encodePathSegment(uriId)}`,
    method: 'delete',
  })
}
