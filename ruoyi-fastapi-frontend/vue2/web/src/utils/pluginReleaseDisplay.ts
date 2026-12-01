import type { Plugin } from '@/types/api/system/plugin.types'
import { t } from '@/i18n/adapter'
import { getPluginReleaseView as getOriginalView } from './pluginReleaseFormatter'

const releaseLabels: Record<string, () => string> = {
  active: () => t('pluginAdmin:release.active'),
  disabled: () => t('pluginAdmin:release.disabled'),
  partial: () => t('pluginAdmin:release.partial'),
  pending_restart: () => t('pluginAdmin:release.pending_restart'),
  failed: () => t('pluginAdmin:release.failed'),
  no_target: () => t('pluginAdmin:release.no_target'),
  unknown: () => t('pluginAdmin:release.unknown'),
  verificationFailed: () => t('pluginAdmin:release.verificationFailed'),
}
const preparationLabels: Record<string, () => string> = {
  idle: () => t('pluginAdmin:preparation.idle'),
  preparing: () => t('pluginAdmin:preparation.preparing'),
  prepared: () => t('pluginAdmin:preparation.prepared'),
  failed: () => t('pluginAdmin:preparation.failed'),
  unknown: () => t('pluginAdmin:preparation.unknown'),
}

export function getPluginReleaseView(plugin: Pick<Plugin, 'enabled' | 'release'> = {}) {
  const view = getOriginalView(plugin)
  const release = plugin.release || {}
  const count = (value: unknown) =>
    typeof value === 'number' && Number.isInteger(value) && value >= 0
      ? String(value)
      : t('common:unknown')
  const counts = Object.fromEntries(
    (['healthy', 'disabled', 'mismatch', 'stale', 'missing', 'failed'] as const).map((key) => [
      key,
      count(release[`${key}Workers`]),
    ])
  )
  return {
    ...view,
    label: release.verificationError
      ? releaseLabels.verificationFailed()
      : (releaseLabels[release.status || 'unknown'] || releaseLabels.unknown)(),
    preparationLabel: (
      preparationLabels[release.prepareStatus || 'unknown'] || preparationLabels.unknown
    )(),
    counts,
    workerSummary: t('pluginAdmin:release.workerSummary', {
      status: plugin.enabled === '1' ? releaseLabels.disabled() : t('pluginAdmin:release.ready'),
      workers: count(plugin.enabled === '1' ? release.disabledWorkers : release.healthyWorkers),
      live: count(release.liveWorkers),
      expected: count(release.expectedWorkers),
    }),
  }
}
