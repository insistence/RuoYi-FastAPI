import { t } from '@/i18n'
const errorCode: Record<string, string> = {
  get 401() {
    return t('common:network.unauthorized')
  },
  get 403() {
    return t('common:network.forbidden')
  },
  get 404() {
    return t('common:network.notFound')
  },
  get default() {
    return t('common:network.unknown')
  },
}

export default errorCode

export function getResponseMessage({ msg, code }: { msg?: unknown; code?: unknown }) {
  if (typeof msg === 'string' && msg.trim()) return msg
  return typeof code === 'number' && Object.prototype.hasOwnProperty.call(errorCode, code)
    ? errorCode[code]
    : errorCode.default
}
