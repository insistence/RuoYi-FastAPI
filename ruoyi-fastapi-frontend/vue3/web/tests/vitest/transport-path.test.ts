import { expect, it } from 'vitest'
import { normalizeTransportPath } from '@/utils/transportPath'

it.each([
  ['/api/users?page=2', '/users'],
  ['/api', '/'],
  ['/apiary/items', '/apiary/items'],
  ['https://example.org/deploy/apps/demo/items?limit=3', '/apps/demo/items'],
  ['/deploy/users', '/deploy/users'],
])('normalizes the transport path %s to %s', (url, expected) => {
  expect(normalizeTransportPath(url, '/api/', '/deploy/')).toBe(expected)
})
