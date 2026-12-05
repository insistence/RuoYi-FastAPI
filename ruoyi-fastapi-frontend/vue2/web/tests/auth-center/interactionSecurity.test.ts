import { createRequire } from 'node:module'
import { expect, test } from 'vitest'
const require = createRequire(import.meta.url)
const { loadModule } = require('../support/load-module.cts')

const { interactionRouteLocation, readInteractionCsrf, trustedCompletionUrl } = loadModule(
  require('node:path').resolve(
    import.meta.dirname,
    '../../src/views/auth-center/interactionSecurity.ts'
  )
)

test('validates interaction route and trusted completion URL', () => {
  expect(readInteractionCsrf('#csrf=token%2Bvalue&ignored=1')).toBe('token+value')
  expect(readInteractionCsrf('#ignored=1')).toBe('')
  expect(readInteractionCsrf(null)).toBe('')
  expect(interactionRouteLocation('/auth-center/login', 'id/with space')).toBe(
    '/auth-center/login?interaction=id%2Fwith%20space'
  )

  const origin = 'https://auth.example.com'
  const interactionId = 'interaction-1'
  expect(
    trustedCompletionUrl('/auth/interaction/interaction-1/complete', origin, interactionId)?.origin
  ).toBe(origin)
  expect(trustedCompletionUrl('https://evil.example/complete', origin, interactionId)).toBe(null)
  expect(trustedCompletionUrl('/auth/interaction/other/complete', origin, interactionId)).toBe(null)
  expect(
    trustedCompletionUrl('/auth/interaction/interaction-1/complete.evil', origin, interactionId)
  ).toBe(null)
})
