import { expect, it } from 'vitest'
import { resolveWebviewUrl } from '@/utils/webview'

it('preserves an encoded query value in both raw and route-encoded URLs', () => {
  const url = 'https://example.org/detail?next=%2Fhome%3Fitem%3D2'
  expect(resolveWebviewUrl(url)).toBe(url)
  expect(resolveWebviewUrl(encodeURIComponent(url))).toBe(url)
})

it.each(['ftp://example.org/', '//example.org/', 'https%3A%2F%2F%ZZ'])(
  'rejects an unsupported or malformed webview URL %s',
  (url) => {
    expect(resolveWebviewUrl(url)).toBe('')
  }
)
