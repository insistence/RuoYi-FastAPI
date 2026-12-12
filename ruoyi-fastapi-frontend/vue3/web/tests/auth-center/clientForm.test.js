import assert from 'node:assert/strict'
import { readComponentOptions } from '../component-options.js'
import { splitRegisteredUris } from '../../src/utils/oauthUri.js'

// 执行真实组件的表单转换，覆盖从后台详情重新打开后切换授权方式的场景。
const options = readComponentOptions(
  new URL('../../src/views/system/oauth/client/index.vue', import.meta.url),
  { splitRegisteredUris }
)
const component = {}
for (const name of ['emptyForm', 'toEditor', 'payload']) {
  component[name] = options.methods[name].bind(component)
}
component.form = component.emptyForm()
const { form, toEditor, payload } = component

Object.assign(
  form,
  toEditor({
    clientId: 'machine-client',
    clientName: '服务应用',
    clientType: 'confidential',
    tokenEndpointAuthMethod: 'client_secret_basic',
    grantTypes: ['client_credentials'],
    responseTypes: [],
    scopeCodes: ['openid'],
  })
)
form.grantTypes.push('authorization_code')
form.redirectUris = ['https://app.example/callback']
const withLogin = payload()
assert.deepEqual(withLogin.responseTypes, ['code'])
assert.deepEqual(withLogin.grantTypes, ['client_credentials', 'authorization_code'])
assert.deepEqual(withLogin.redirectUris, ['https://app.example/callback'])

Object.assign(form, toEditor(withLogin))
form.grantTypes = ['client_credentials']
assert.deepEqual(payload().responseTypes, [])
form.grantTypes = ['authorization_code', 'refresh_token']
assert.deepEqual(payload().responseTypes, ['code'])
