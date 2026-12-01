import type { Dayjs } from 'dayjs'
import type { DatePickerProps } from 'antd'
import { DatePicker, TimePicker } from 'antd'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

type PickerProps = Pick<
  DatePickerProps,
  'style' | 'allowClear' | 'disabled' | 'size' | 'picker' | 'mode' | 'inputReadOnly'
> & {
  showTime?: boolean
  separator?: React.ReactNode
  value?: string | string[] | null
  range?: boolean
  kind?: string
  format?: string
  valueFormat?: string
  selectableRange?: string | string[]
  placeholder?: string | [string, string]
  onChange?: (value: string | (string | undefined)[] | null) => void
}

dayjs.extend(customParseFormat)
export default function DateStringPicker({
  value,
  onChange,
  kind = 'date',
  range = false,
  format,
  valueFormat,
  selectableRange,
  ...props
}: PickerProps) {
  const pattern = format || (kind === 'time' ? 'HH:mm:ss' : 'YYYY-MM-DD')
  const storedPattern = valueFormat || pattern
  const parse = (value?: string | null) => (value ? dayjs(value, storedPattern) : null)
  const ranges = (Array.isArray(selectableRange) ? selectableRange : [selectableRange])
    .filter((text): text is string => !!text)
    .map((text) => text.split(/\s+-\s+/).map((value) => dayjs(value, 'HH:mm:ss')))
    .filter((pair) => pair.length === 2 && pair.every((value) => value.isValid()))
  const seconds = (date: Dayjs) => date.hour() * 3600 + date.minute() * 60 + date.second()
  const allowed = (start: number, end: number) =>
    !ranges.length || ranges.some(([from, to]) => start <= seconds(to) && end >= seconds(from))
  const blocked = (count: number, test: (index: number) => boolean) =>
    Array.from({ length: count }, (_, i) => i).filter((i) => !test(i))
  const disabledTime = ranges.length
    ? () => ({
        disabledHours: () => blocked(24, (h) => allowed(h * 3600, h * 3600 + 3599)),
        disabledMinutes: (h: number) =>
          blocked(60, (m) => allowed(h * 3600 + m * 60, h * 3600 + m * 60 + 59)),
        disabledSeconds: (h: number, m: number) =>
          blocked(60, (s) => allowed(h * 3600 + m * 60 + s, h * 3600 + m * 60 + s)),
      })
    : undefined
  const { placeholder, mode, ...pickerProps } = props
  if (range) {
    const Picker = kind === 'time' ? TimePicker.RangePicker : DatePicker.RangePicker
    const selection = Array.isArray(value) ? value : []
    return (
      <Picker
        {...pickerProps}
        placeholder={Array.isArray(placeholder) ? placeholder : undefined}
        format={pattern}
        disabledTime={disabledTime}
        value={[parse(selection[0]), parse(selection[1])]}
        onChange={(date) => onChange?.(date?.map((item) => item?.format(storedPattern)) ?? null)}
      />
    )
  }
  const Picker = kind === 'time' ? TimePicker : DatePicker
  return (
    <Picker
      {...pickerProps}
      mode={mode}
      placeholder={typeof placeholder === 'string' ? placeholder : undefined}
      format={pattern}
      disabledTime={disabledTime}
      value={parse(typeof value === 'string' ? value : null)}
      onChange={(date) => onChange?.(date?.format(storedPattern) || null)}
    />
  )
}
