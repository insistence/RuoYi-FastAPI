import { expect, it, vi } from 'vitest'
import { getRequestErrorDetails, getResponseStatus } from '@/utils/response'

vi.mock('@/i18n', () => ({ t: (key: string) => key }))

it('uses the HTTP failure and extracts validation details from the response body', () => {
  const body = { code: 200, detail: [{ msg: 'Missing email' }, null, { msg: 'Invalid name' }] }
  expect(getResponseStatus({ statusCode: 422 }, body)).toEqual({
    code: 422,
    msg: 'Missing email；Invalid name',
  })
})

it('translates a business error with no message after a successful HTTP request', () => {
  expect(getResponseStatus({ status: 200 }, { code: 403 })).toEqual({
    code: 403,
    msg: 'common:network.forbidden',
  })
})

it('retains both platform and business error information for failed uploads', () => {
  const response = { statusCode: 429, data: { code: 'quota', msg: 'Try again later' } }
  expect(getRequestErrorDetails({ message: 'Upload failed', response })).toEqual({
    message: 'Upload failed',
    responseStatus: 429,
    responseCode: 'quota',
    responseMsg: 'Try again later',
  })
})
