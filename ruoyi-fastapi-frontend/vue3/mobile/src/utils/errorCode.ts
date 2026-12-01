import { t } from '@/i18n'

const errorCode: { readonly [status: number]: string | undefined; readonly default: string } = {
  get 401() {
    return t('mobile:errors.unauthorized')
  },
  get 403() {
    return t('mobile:errors.forbidden')
  },
  get 404() {
    return t('mobile:errors.notFound')
  },
  get default() {
    return t('mobile:errors.unknown')
  },
}

export default errorCode
