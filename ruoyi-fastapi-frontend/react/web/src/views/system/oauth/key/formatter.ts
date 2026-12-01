import type { OidcKeyView } from '@/types/api/system/oauthSession.types'
import type { Jwk } from '@/types/api/system/oauthTypes.types'
import { t } from '../../../../i18n/index.ts'
import { parseTime } from '@/utils/ruoyi'

export function statusText(value: OidcKeyView['status']) {
  const labels: Record<string, string> = {
    pending: t('oauth:key.awaitingActivation'),
    active: t('oauth:key.signing'),
    retiring: t('oauth:key.verifyingOldCredentials'),
    retired: t('oauth:key.retired'),
    compromised: t('oauth:key.possiblyCompromised'),
  }
  return labels[value ?? ''] || value
}

export function statusType(value: OidcKeyView['status']) {
  const labels: Record<string, string> = {
    pending: 'primary',
    active: 'success',
    retiring: 'warning',
    retired: 'info',
    compromised: 'danger',
  }
  return labels[value ?? ''] || 'info'
}

export function roleText(value: OidcKeyView['status']) {
  const labels: Record<string, string> = {
    pending: t('oauth:key.publicKeyPublishedNotYetIssuingNewCredentials'),
    active: t('oauth:key.usedToIssueNewIdentityAndAccessCredentials'),
    retiring: t('oauth:key.noLongerIssuingNewCredentialsOnlyVerifyingUnexpiredOld'),
    retired: t('oauth:key.removedFromThePublicKeyList'),
    compromised: t('oauth:key.markedAsUntrustedCompleteEmergencyRotationAsSoonAs'),
  }
  return labels[value ?? ''] || t('oauth:key.unknownStatusInformation')
}

export function publicFingerprint(jwk?: Jwk | null) {
  if (!jwk?.n) {
    return t('oauth:key.publicFingerprintUnavailable')
  }
  return t('oauth:key.publicFingerprintRsaValue', { arg0: jwk.n.slice(0, 18) })
}

export function nextActionText(row: OidcKeyView) {
  const labels: Record<string, string> = {
    pending: t('oauth:key.waitingToStart'),
    active: t('oauth:key.stopSigningWhenTheNextKeyTakesOver'),
    retiring: t('oauth:key.waitingForAllOldCredentialsToExpire'),
    retired: t('oauth:key.metadataCanBeRemoved'),
    compromised: t('oauth:key.scheduleEmergencyRotationNow'),
  }
  return labels[row.status ?? ''] || t('oauth:key.noPlan')
}

export function nextActionTime(row: OidcKeyView) {
  if (row.status === 'pending') {
    return parseTime(row.signingStartAt) || t('oauth:key.manualActivationRequired')
  }
  if (['retiring', 'retired'].includes(row.status)) {
    return row.removeFromJwksAt
      ? t('oauth:key.earliestCleanupValue', { arg0: parseTime(row.removeFromJwksAt) })
      : t('oauth:key.waitingForTheSafeVerificationWindowToEnd')
  }
  if (row.status === 'active') {
    return t('oauth:key.noAutomaticStopTimeIsSet')
  }
  return t('oauth:key.checkTheSecurityLogs')
}

export function activationDisabledReason(row: OidcKeyView) {
  const publishAt = new Date(row.publishAt).getTime()
  if (!Number.isFinite(publishAt)) {
    return t('oauth:key.invalidPublicKeyPublicationTimeRefreshTheListAnd')
  }
  if (publishAt > Date.now()) {
    return t('oauth:key.thePublicKeyWillBePublishedAtValueIt', { arg0: parseTime(row.publishAt) })
  }
  return ''
}
