import { expect, test } from 'vitest'
import { decodeRouteParam } from '../src/utils/routeParams.ts'

test('navigation decodes Chinese, delimiters and embedded URLs once', () => {
  for (const value of [
    '如何退出登录？',
    '说明 & 100% + 空格',
    'https://example.com/help?q=%E4%B8%AD%E6%96%87&a=1#intro',
  ]) {
    expect(decodeRouteParam(encodeURIComponent(value))).toBe(value)
  }
})
test('missing and malformed query values do not crash the page', () => {
  expect(decodeRouteParam()).toBe('')
  expect(decodeRouteParam(null)).toBe('')
  expect(decodeRouteParam('说明 100%')).toBe('说明 100%')
  expect(decodeRouteParam('%E4%B8')).toBe('%E4%B8')
})

test('webview keeps nested query encoding and rejects non-HTTP protocols', async () => {
  const { resolveWebviewUrl } = await import('../src/utils/webview.ts')
  const url =
    'https://example.com/中文?q=100%25&next=https%3A%2F%2Fother.example%2F%3Fa%3D1%26b%3D2'
  expect(resolveWebviewUrl(url)).toBe(url)
  expect(resolveWebviewUrl(encodeURIComponent(url))).toBe(url)
  for (const invalid of [
    'javascript:alert(1)',
    'data:text/html,x',
    'file:///private',
    '//example.com',
    'https://',
    '%E4%B8',
  ]) {
    expect(resolveWebviewUrl(invalid)).toBe('')
  }
})
