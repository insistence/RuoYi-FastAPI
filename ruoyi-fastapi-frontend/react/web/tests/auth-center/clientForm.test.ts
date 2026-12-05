import { expect, test } from 'vitest'
import { toEditor, clientPayload } from '../../src/views/system/oauth/client/form.ts'
test('重新打开服务应用后切换用户登录，响应类型随授权方式更新', () => {
  const values = toEditor({
    clientId: 'machine',
    grantTypes: ['client_credentials'],
    responseTypes: [],
  })
  values.grantTypes.push('authorization_code')
  values.redirectUris = ['https://app.example/callback']
  const login = clientPayload(values, 'machine')
  expect(login.responseTypes).toStrictEqual(['code'])
  expect(login.redirectUris).toStrictEqual(['https://app.example/callback'])
  const reopened = toEditor(login)
  reopened.grantTypes = ['client_credentials']
  expect(clientPayload(reopened).responseTypes).toStrictEqual([])
  reopened.grantTypes = ['authorization_code', 'refresh_token']
  expect(clientPayload(reopened).responseTypes).toStrictEqual(['code'])
  expect(
    Reflect.apply(toEditor, undefined, [
      { redirectUris: 'https://a.example/cb, https://b.example/cb' },
    ]).redirectUris
  ).toStrictEqual(['https://a.example/cb', 'https://b.example/cb'])
  expect(toEditor().grantTypes).toStrictEqual(['authorization_code', 'refresh_token'])
})
