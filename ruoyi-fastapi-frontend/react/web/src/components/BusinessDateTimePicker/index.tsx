import type { DatePickerProps } from 'antd'
import type { RangePickerProps } from 'antd/es/date-picker'
import { useI18n } from '@/i18n/adapter'
import { t } from '@/i18n'
import './style.css'
import { DatePicker, TimePicker } from 'antd'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'
import { formatBusinessTime, getDisplayTimezone, getWallTimeCandidates } from '@/utils/time'
dayjs.extend(utc)
const format = 'YYYY-MM-DD HH:mm:ss'
// UTC is only the calendar model: preserve wall-clock strings for the business-time
// serializer, which validates DST gaps and asks about repeated local times.
const calendarValue = (value?: string | null) => (value ? dayjs.utc(value.replace(' ', 'T')) : null)
function wallTimeError(value: string | null | undefined, zone: string) {
  if (!value) return ''
  try {
    return getWallTimeCandidates(value, zone).length
      ? ''
      : t('components:dateTime.thisTimeDoesNotExistInTheSelectedTime')
  } catch {
    return t('components:dateTime.selectACompleteValidDateAndTime')
  }
}
export default function BusinessDateTimePicker({
  value,
  onChange,
  label = t('components:dateTime.dateAndTime'),
  timezone,
  style,
  ...props
}: Omit<DatePickerProps<dayjs.Dayjs, false>, 'value' | 'onChange' | 'showTime' | 'multiple'> & {
  value?: string | null
  onChange?: (value: string | null) => void
  label?: string
  timezone?: string
}) {
  useI18n()

  const zone = timezone || getDisplayTimezone()
  const error = wallTimeError(value, zone)
  const date = value?.slice(0, 10) || '',
    time = value?.slice(11, 19) || ''
  return (
    <div
      className="business-datetime-input"
      style={style}
    >
      <div className="business-datetime-input__fields">
        <DatePicker<dayjs.Dayjs>
          {...props}
          aria-label={t('components:dateTime.valueDate', { label })}
          format="YYYY-MM-DD"
          value={calendarValue(value)}
          showNow={false}
          status={error ? 'error' : props.status}
          onChange={(selected) =>
            onChange?.(selected ? `${selected.format('YYYY-MM-DD')} ${time || '00:00:00'}` : null)
          }
        />
        <TimePicker
          onBlur={props.onBlur}
          disabled={props.disabled}
          size={props.size}
          aria-label={t('components:dateTime.valueTime', { label })}
          format="HH:mm:ss"
          value={calendarValue(value)}
          showNow={false}
          status={error ? 'error' : props.status}
          onChange={(selected) =>
            onChange?.(
              selected
                ? `${date || formatBusinessTime(new Date(), 'YYYY-MM-DD', zone)} ${selected.format('HH:mm:ss')}`
                : null
            )
          }
        />
      </div>
      <div className="business-datetime-input__zone">{zone}</div>
      {error && (
        <div
          role="alert"
          className="business-datetime-input__error"
        >
          {error}
        </div>
      )}
    </div>
  )
}
export function BusinessDateTimeRangePicker({
  value,
  onChange,
  label = t('components:dateTime.dateAndTimeRange'),
  timezone,
  style,
  separator = t('common:to'),
  ...props
}: Omit<RangePickerProps, 'value' | 'onChange' | 'showTime'> & {
  value?: string[] | null
  onChange?: (value: [string, string] | []) => void
  timezone?: string
  label?: string
}) {
  useI18n()

  const error = (value || [])
    .map((item) => wallTimeError(item, timezone || getDisplayTimezone()))
    .find(Boolean)
  return (
    <div
      className="business-datetime-input"
      style={style}
    >
      <DatePicker.RangePicker
        {...props}
        value={value?.length ? [calendarValue(value[0]), calendarValue(value[1])] : null}
        onChange={(_, text) => onChange?.(text?.every(Boolean) ? text : [])}
        format={format}
        showTime
        aria-label={label}
        separator={separator}
        placeholder={[t('common:startTime'), t('common:endTime')]}
        status={error ? 'error' : undefined}
        style={{ width: '100%' }}
      />
      {error && (
        <div
          role="alert"
          className="business-datetime-input__error"
        >
          {error}
        </div>
      )}
    </div>
  )
}
