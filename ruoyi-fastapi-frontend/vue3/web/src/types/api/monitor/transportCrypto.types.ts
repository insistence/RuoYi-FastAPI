import type { IsoTimestamp } from '../contracts'

export interface TransportCryptoMonitor {
  monitorScope?: string | null
  startedAt?: IsoTimestamp | null
  appEnv?: string | null
  transportCryptoEnabled?: boolean | null
  transportCryptoMode?: string | null
  currentKid?: string | null
  supportedKids?: string[] | null
  enabledPaths?: string[] | null
  requiredPaths?: string[] | null
  excludePaths?: string[] | null
  requestsTotal?: number | null
  plainRequestsTotal?: number | null
  encryptedRequestsTotal?: number | null
  requiredRejectedTotal?: number | null
  decryptSuccessTotal?: number | null
  decryptFailureTotal?: number | null
  plainResponsesTotal?: number | null
  encryptedResponsesTotal?: number | null
  encryptedErrorResponsesTotal?: number | null
  failureReasons?: Record<string, number> | null
  kidStats?: TransportCryptoKidStat[] | null
  recentFailures?: TransportCryptoFailureRecord[] | null
}

export interface TransportCryptoFailureRecord {
  time?: IsoTimestamp | null
  method?: string | null
  path?: string | null
  reason?: string | null
  kid?: string | null
}

export interface TransportCryptoKidStat {
  kid?: string | null
  encryptedRequests?: number | null
  decryptSuccess?: number | null
  decryptFailure?: number | null
  encryptedResponses?: number | null
}
