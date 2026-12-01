import request from '@/utils/request'
import type { RowsResponse } from '@/types/api/contracts'
import type { OAuthAudit, OAuthAuditQuery } from '@/types/api/system/oauthSession.types'

// 查询认证审计列表
export function listOAuthAudit(query: OAuthAuditQuery) {
  return request<RowsResponse<OAuthAudit>>({
    url: '/monitor/oauth/audit/list',
    method: 'get',
    params: query,
  })
}
