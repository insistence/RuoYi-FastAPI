import { expect, test } from 'vitest'

import {
  interactionRouteLocation,
  readInteractionCsrf,
  trustedCompletionUrl,
} from '../../src/views/auth-center/interactionSecurity.ts'

test('validates the completion URL and preserves CSRF state during navigation', () => {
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
