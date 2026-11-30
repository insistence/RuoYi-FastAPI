import type { CronPartProps } from './field'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import CronField from './field'
export default function Field(props: CronPartProps) {
  useI18n()

  return (
    <CronField
      {...props}
      name="hour"
      label={t('components:cron.hours')}
      min={0}
      max={23}
    />
  )
}
