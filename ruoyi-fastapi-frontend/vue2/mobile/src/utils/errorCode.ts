import { t } from '@/i18n'

const errorCode: { readonly [status: number]: string | undefined; readonly default: string } = {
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
