import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { compileFunction } from 'node:vm'
import { componentSetup } from '../fixtures/componentSetup'
import { splitRegisteredUris } from '../../src/utils/oauthUri.ts'

test('preserves redirect URIs and response types across OAuth grant changes', () => {
  // 执行真实组件的表单转换，覆盖从后台详情重新打开后切换授权方式的场景。
  const source = readFileSync(
    new URL('../../src/views/system/oauth/client/index.vue', import.meta.url),
    'utf8'
  )
  const { statements, sourceOf } = componentSetup(source, 'client-form-regression')
  const functions = statements
    .filter(
      (node) =>
        node.type === 'FunctionDeclaration' &&
        ['emptyForm', 'toEditor', 'payload'].includes(node.id?.name ?? '')
    )
    .map(sourceOf)
    .join('\n')
  const { form, toEditor, payload } = compileFunction(
    `${stripTypeScriptTypes(functions)}\nconst form = emptyForm(); return { form, toEditor, payload };`,
    ['splitRegisteredUris']
  )(splitRegisteredUris)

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
  expect(withLogin.responseTypes).toStrictEqual(['code'])
  expect(withLogin.grantTypes).toStrictEqual(['client_credentials', 'authorization_code'])
  expect(withLogin.redirectUris).toStrictEqual(['https://app.example/callback'])

  Object.assign(form, toEditor(withLogin))
  form.grantTypes = ['client_credentials']
  expect(payload().responseTypes).toStrictEqual([])
  form.grantTypes = ['authorization_code', 'refresh_token']
  expect(payload().responseTypes).toStrictEqual(['code'])
})
