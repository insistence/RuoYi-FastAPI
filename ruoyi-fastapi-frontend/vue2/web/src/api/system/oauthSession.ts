import request from '@/utils/request'
import type {
  DataResponse,
  EntityId,
  IdBatch,
  PageQuery,
  RowsResponse,
} from '@/types/api/contracts'
import type {
  AccessPolicy,
  AccessPolicyPageQuery,
  Grant,
  GrantAccess,
  GrantPageQuery,
  OidcKeyRotate,
  OidcKeyView,
  OidcReadiness,
  SessionPageQuery,
  SessionRevoke,
  SsoSession,
} from '@/types/api/system/oauthSession.types'

// 编码单个路径标识
const encodePathSegment = (value: EntityId) => encodeURIComponent(String(value))
// 分别编码批量操作中的路径标识
const encodeBatchPath = (value: IdBatch<string>) =>
  String(value).split(',').map(encodePathSegment).join(',')

// 查询 OAuth 会话列表
export function listOAuthSessions(query: SessionPageQuery) {
  return request<RowsResponse<SsoSession>>({
    url: '/system/oauth/session/list',
    method: 'get',
    params: query,
  })
}

// 查询 OAuth 会话详情
export function getOAuthSession(sid: string) {
  return request<DataResponse<SsoSession>>({
    url: `/system/oauth/session/${encodePathSegment(sid)}`,
    method: 'get',
  })
}

// 撤销 OAuth 会话
export function revokeOAuthSessions(sids: IdBatch<string>, data: SessionRevoke) {
  return request<DataResponse<{ count: number }>>({
    url: `/system/oauth/session/${encodeBatchPath(sids)}`,
    method: 'delete',
    data,
  })
}

// 按用户撤销 OAuth 会话
export function revokeUserOAuthSessions(userId: EntityId, data: SessionRevoke) {
  return request<DataResponse<{ count: number }>>({
    url: `/system/oauth/session/user/${encodePathSegment(userId)}`,
    method: 'delete',
    data,
  })
}

// 查询 OAuth 授权列表
export function listOAuthGrants(query: GrantPageQuery) {
  return request<RowsResponse<Grant>>({
    url: '/system/oauth/grant/list',
    method: 'get',
    params: query,
  })
}

// 查询用户应用独立访问策略
export function listOAuthAccessPolicies(query: AccessPolicyPageQuery) {
  return request<RowsResponse<AccessPolicy>>({
    url: '/system/oauth/grant/access/list',
    method: 'get',
    params: query,
  })
}

// 查询 OAuth 授权详情
export function getOAuthGrant(grantId: string) {
  return request<DataResponse<Grant>>({
    url: `/system/oauth/grant/${encodePathSegment(grantId)}`,
    method: 'get',
  })
}

// 撤销 OAuth 授权
export function revokeOAuthGrants(grantIds: IdBatch<string>, data: SessionRevoke) {
  return request<DataResponse<{ count: number }>>({
    url: `/system/oauth/grant/${encodeBatchPath(grantIds)}`,
    method: 'delete',
    data,
  })
}

// 禁止用户访问应用或解除禁止
export function setOAuthClientAccess(userId: EntityId, clientId: string, data: GrantAccess) {
  return request<DataResponse<{ count: number; accessStatus: 'blocked' | 'allowed' }>>({
    url: `/system/oauth/grant/user/${encodePathSegment(userId)}/client/${encodePathSegment(clientId)}/access`,
    method: 'put',
    data,
  })
}

// 查询 OIDC 签名密钥列表
export function listOidcKeys(query: PageQuery & { status?: '' | OidcKeyView['status'] }) {
  return request<RowsResponse<OidcKeyView> & OidcReadiness>({
    url: '/system/oauth/key/list',
    method: 'get',
    params: query,
  })
}

// 创建 OIDC 签名密钥轮换计划
export function rotateOidcKey(data: OidcKeyRotate) {
  return request<DataResponse<OidcKeyView>>({
    url: '/system/oauth/key/rotate',
    method: 'post',
    data,
  })
}

// 激活 OIDC 签名密钥
export function activateOidcKey(kid: string) {
  return request<DataResponse<{ changed: boolean }>>({
    url: `/system/oauth/key/${encodePathSegment(kid)}/activate`,
    method: 'put',
  })
}

// 停止使用 OIDC 签名密钥
export function retireOidcKey(kid: string) {
  return request<DataResponse<{ changed: boolean }>>({
    url: `/system/oauth/key/${encodePathSegment(kid)}/retire`,
    method: 'put',
  })
}

// 删除 OIDC 签名密钥
export function deleteOidcKey(kid: string) {
  return request<DataResponse<{ changed: boolean }>>({
    url: `/system/oauth/key/${encodePathSegment(kid)}`,
    method: 'delete',
  })
}
