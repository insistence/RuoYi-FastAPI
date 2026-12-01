export function getErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') return ''
  if ('message' in error && typeof error.message === 'string' && error.message) return error.message
  if ('errMsg' in error && typeof error.errMsg === 'string') return error.errMsg
  return ''
}
