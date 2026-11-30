import type { ClientCreate, ClientView } from '../../../../types/api/system/oauthClient.types.ts'
import { applyFormDefaults } from '../formDefaults.ts'
import { t } from '../../../../i18n/index.ts'
import { splitRegisteredUris } from '../../../../utils/oauthUri.ts'
export const defaults: Required<ClientCreate> = {
  clientName: '',
  clientType: 'confidential',
  tokenEndpointAuthMethod: 'client_secret_basic',
  grantTypes: ['authorization_code', 'refresh_token'],
  responseTypes: ['code'],
  requirePkce: true,
  requireConsent: true,
  trustedClient: false,
  scopeCodes: ['openid'],
  allowedRoleKeys: [],
  preAuthorizedScopeCodes: [],
  resourceIds: [],
  redirectUris: [],
  postLogoutRedirectUris: [],
  backchannelLogoutUris: [],
  corsOrigins: [],
  accessTokenTtlSeconds: null,
  refreshTokenIdleSeconds: null,
  refreshTokenAbsoluteSeconds: null,
  logoUri: null,
  policyUri: null,
  tosUri: null,
  remark: '',
}
export const uriFields = () =>
  [
    ['redirectUris', t('oauth:client.signInReturnUrls'), 'redirect'],
    ['postLogoutRedirectUris', t('oauth:client.signOutReturnUrls'), 'post_logout'],
    [
      'backchannelLogoutUris',
      t('oauth:client.backChannelSignOutNotifications'),
      'backchannel_logout',
    ],
    ['corsOrigins', t('oauth:client.allowedWebOrigins'), 'cors_origin'],
  ] as const

export function toEditor(detail: Partial<ClientView> = {}) {
  const values = structuredClone({ ...defaults, ...detail })
  for (const [name] of uriFields())
    values[name] = splitRegisteredUris(
      Array.isArray(values[name]) ? values[name].join('\n') : values[name]
    )
  return values
}
export function clientPayload(values: Partial<ClientCreate>, clientId?: string) {
  const data = applyFormDefaults(defaults, values)
  data.responseTypes = (data.grantTypes ?? []).includes('authorization_code') ? ['code'] : []
  for (const [name] of uriFields())
    data[name] = splitRegisteredUris(Array.isArray(data[name]) ? data[name].join('\n') : data[name])
  return clientId ? { ...data, clientId } : data
}
