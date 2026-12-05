import { expect, test } from 'vitest'

import {
  splitRegisteredUris,
  validateRegisteredUri,
  validateRegisteredUriList,
} from '../../src/utils/oauthUri.ts'

test('validates and splits registered OAuth redirect URIs', () => {
  expect(splitRegisteredUris('https://one.example/cb,\nhttps://two.example/cb')).toStrictEqual([
    'https://one.example/cb',
    'https://two.example/cb',
  ])
  expect(validateRegisteredUri('https://portal.example/callback?tenant=one', 'redirect')).toBe(
    'https://portal.example/callback?tenant=one'
  )
  expect(validateRegisteredUri('http://localhost:8080/callback', 'redirect')).toBe(
    'http://localhost:8080/callback'
  )
  expect(validateRegisteredUri('https://portal.example', 'cors_origin')).toBe(
    'https://portal.example'
  )
  expect(validateRegisteredUri('https://portal.example:443', 'cors_origin')).toBe(
    'https://portal.example:443'
  )
  expect(() => validateRegisteredUri('http://portal.example/callback', 'redirect')).toThrow(
    /本地开发/
  )
  expect(() => validateRegisteredUri('https://user@portal.example/callback', 'redirect')).toThrow(
    /用户信息/
  )
  expect(() =>
    validateRegisteredUri('https://portal.example/callback#fragment', 'redirect')
  ).toThrow(/Fragment/)
  expect(() =>
    validateRegisteredUri('https://portal.example/logout?token=1', 'backchannel_logout')
  ).toThrow(/查询参数/)
  expect(() => validateRegisteredUri('https://portal.example/', 'cors_origin')).toThrow(
    /协议、主机和端口/
  )
  expect(() => validateRegisteredUriList('', 'redirect', true)).toThrow(/至少填写/)
})
