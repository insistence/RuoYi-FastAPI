import type { test as registerTest } from 'vitest'
import fixtures from './fixtures.json'

type Form = Record<string, unknown>
interface TimeContract {
  setBusinessTimezone(zone: string): void
  getBusinessTimezone(): string
  setUserTimezone(zone: string): void
  getUserTimezone(): string
  getDisplayTimezone(): string
  getDeviceTimezone(): string | null
  refreshDeviceTimezone(): void
  getSupportedTimezones(zones: string[]): string[]
  formatDisplayTime(value: unknown, locale: string): string | null
  formatBusinessTime(value: unknown): string | null
  formatEpochSeconds(value: number): string | null
  formatEpochMilliseconds(value: number): string | null
  normalizeRangeBoundary(value: string): string | null | undefined
  toRfc3339(value: string, options?: { offset: string }): string | null | undefined
  getWallTimeCandidates(value: string, zone?: string): { offset: string }[]
  getTimeFieldsTimezone(record: Form): string
  prepareTimeFields(record: Form, fields: string[]): Form
  serializeTimeFields(record: Form, fields: string[]): Form
  resolveTimeFields(record: Form, fields: string[], choose: () => Promise<string>): Promise<Form>
}

/**
 * 为 Web、App 及 Intl 兼容实现注册相同的时间契约测试。
 * 使用固定时间边界样例，不依赖本机配置、业务数据或预先生成的产物。
 *
 * @param {Object} time 待验证的时间工具模块
 * @param {Function} test 当前工程的 Vitest 用例注册函数
 * @returns {void}
 */
export function testTimeContract(time: TimeContract, test: typeof registerTest) {
  test('display dates follow the interface language and the selected timezone', ({ expect }) => {
    const instant = '2026-01-01T00:30:00Z'
    for (const zone of ['America/New_York', 'Asia/Shanghai']) {
      time.setUserTimezone(zone)
      for (const locale of ['en-US', 'zh-CN']) {
        const expected = new Intl.DateTimeFormat(locale, {
          dateStyle: 'medium',
          timeStyle: 'medium',
          timeZone: zone,
        }).format(new Date(instant))
        expect(time.formatDisplayTime(instant, locale)).toBe(expected)
      }
    }
    expect(time.formatDisplayTime('2026-01-01', 'en-US')).toBe(null)
  })

  test('RFC 3339, invalid values, dates and explicit epoch units share one contract', ({
    expect,
  }) => {
    for (const { value, zone, display } of fixtures.instants) {
      time.setUserTimezone(zone)
      expect(time.formatBusinessTime(value)).toBe(display)
    }
    for (const value of fixtures.invalid) {
      expect(time.formatBusinessTime(value), String(value)).toBe(null)
    }
    for (const value of fixtures.epochs) {
      expect(time.formatEpochSeconds(value)).toBe(time.formatEpochMilliseconds(value * 1000))
    }
    expect(time.formatEpochSeconds(999999999)).not.toBe(time.formatEpochMilliseconds(999999999))
    expect(time.normalizeRangeBoundary('2026-08-28')).toBe('2026-08-28')
    expect(() => time.normalizeRangeBoundary('2026-02-30')).toThrow()
    expect(() => time.setUserTimezone('Mars/Olympus')).toThrow()
    time.setUserTimezone(' Asia/Shanghai ')
    expect(time.toRfc3339('2026-08-28 10:30:00')).toBe('2026-08-28T10:30:00.000+08:00')
    expect(time.toRfc3339('2026-08-28T10:30:00.123456+08:00')).toBe('2026-08-28T10:30:00.123+08:00')
  })

  test('gap is rejected and both fold occurrences require an explicit choice', async ({
    expect,
  }) => {
    time.setUserTimezone('America/New_York')
    expect(() => time.toRfc3339('2026-03-08 02:30:00')).toThrow(
      expect.objectContaining({ code: 'DST_GAP' })
    )
    expect(() => time.toRfc3339('2026-11-01 01:30:00')).toThrow(
      expect.objectContaining({ code: 'DST_FOLD' })
    )
    expect(
      time.getWallTimeCandidates('2026-11-01 01:30:00').map((item) => item.offset)
    ).toStrictEqual(['-04:00', '-05:00'])
    expect(time.toRfc3339('2026-11-01 01:30:00', { offset: '-05:00' })).toBe(
      '2026-11-01T01:30:00.000-05:00'
    )
    const input = { scheduledAt: '2026-11-01 01:30:00' }
    const result = await time.resolveTimeFields(input, ['scheduledAt'], async () => '-04:00')
    expect(result.scheduledAt).toBe('2026-11-01T01:30:00.000-04:00')
    expect(input.scheduledAt).toBe('2026-11-01 01:30:00')
    expect(time.getWallTimeCandidates('2026-04-05 01:45:00', 'Australia/Lord_Howe').length).toBe(2)
  })

  test('unchanged form and subrows preserve milliseconds, original fold, null and omission', ({
    expect,
  }) => {
    time.setUserTimezone('America/New_York')
    const original = {
      id: 7,
      birthday: '2000-02-29',
      at: '2026-11-01T01:30:00.456-05:00',
      blank: null,
    }
    const form = time.prepareTimeFields(original, ['at', 'blank', 'missing'])
    expect(form.at).toBe('2026-11-01 01:30:00')
    time.setUserTimezone('Asia/Shanghai') // 已打开的表单保留原时区，重新打开时再使用新时区。
    expect(time.getTimeFieldsTimezone(form)).toBe('America/New_York')
    expect(time.serializeTimeFields(form, ['at', 'blank', 'missing'])).toStrictEqual(original)
    form.at = '2026-11-02 01:30:00'
    expect(time.serializeTimeFields(form, ['at']).at).toBe('2026-11-02T01:30:00.000-05:00')
    form.at = ''
    expect(time.serializeTimeFields(form, ['at']).at).toBe(null)
    const rows = [original, { id: 8, at: null }, { id: 9 }].map((row) =>
      time.prepareTimeFields(row, ['at'])
    )
    expect(rows.map((row) => time.serializeTimeFields(row, ['at']))).toStrictEqual([
      original,
      { id: 8, at: null },
      { id: 9 },
    ])
  })

  test('account timezone follows device changes, supports manual override and preserves business timezone', ({
    expect,
  }) => {
    const DateTimeFormat = Intl.DateTimeFormat
    let deviceZone = 'America/New_York'
    let polyfilled = false
    try {
      Intl.DateTimeFormat = new Proxy(DateTimeFormat, {
        apply(target, receiver, [locale, options]) {
          return Reflect.apply(target, receiver, [locale, options || { timeZone: deviceZone }])
        },
        construct(target, [locale, options]) {
          return new target(locale, options || { timeZone: deviceZone })
        },
        has(target, key) {
          return key === 'polyfilled' || Reflect.has(target, key)
        },
        get(target, key) {
          return key === 'polyfilled' ? polyfilled : Reflect.get(target, key)
        },
      })
      time.setBusinessTimezone('Asia/Shanghai')
      time.setUserTimezone('auto')
      expect(time.getUserTimezone()).toBe('auto')
      expect(time.getDisplayTimezone()).toBe('America/New_York')
      const instant = '2026-08-28T02:30:00.000Z'
      expect(time.formatBusinessTime(instant)).toBe('2026-08-27 22:30:00')
      deviceZone = 'Asia/Kathmandu'
      time.refreshDeviceTimezone()
      expect(time.getDisplayTimezone()).toBe(
        new DateTimeFormat('en', { timeZone: 'Asia/Kathmandu' }).resolvedOptions().timeZone
      )
      expect(time.formatBusinessTime(instant)).toBe('2026-08-28 08:15:00')
      expect(time.toRfc3339('2026-08-28 08:15:00')).toBe('2026-08-28T08:15:00.000+05:45')
      expect(time.normalizeRangeBoundary('2000-02-29')).toBe('2000-02-29')
      time.setUserTimezone('UTC')
      deviceZone = 'America/New_York'
      time.refreshDeviceTimezone()
      expect(time.getDisplayTimezone()).toBe('UTC')
      expect(time.getBusinessTimezone()).toBe('Asia/Shanghai')
      expect(time.formatBusinessTime(instant)).toBe('2026-08-28 02:30:00')
      expect(time.getSupportedTimezones(['UTC', 'Mars/Olympus']).includes('Mars/Olympus')).toBe(
        false
      )
      expect(() => time.setUserTimezone('Mars/Olympus')).toThrow()
      expect(time.getUserTimezone()).toBe('UTC')
      // 兼容库的默认UTC不是设备时区；识别不可用时明确回退到系统配置。
      polyfilled = true
      time.setUserTimezone('auto')
      expect(time.getDeviceTimezone()).toBe(null)
      expect(time.getDisplayTimezone()).toBe('Asia/Shanghai')
      time.setUserTimezone('America/New_York')
      expect(time.getDisplayTimezone()).toBe('America/New_York')
    } finally {
      Intl.DateTimeFormat = DateTimeFormat
      time.setUserTimezone('auto')
    }
  })
}
